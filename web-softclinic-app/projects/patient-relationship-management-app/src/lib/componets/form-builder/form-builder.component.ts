import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { FeedbackFormModel } from '../../models/feedback-form.model';
import { Filter, ResourceTranslationService, TableComponent, TableActionColumn } from 'pck-general-components';
import Swal from 'sweetalert2';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE } from '../../patient-relationship-management-route';

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.scss'],
})
export class FormBuilderComponent implements OnInit, AfterViewInit {
  @ViewChild('listTable', { static: false })
  private tableComponent!: TableComponent;

  formList: FeedbackFormModel[] = [];
  filteredList: FeedbackFormModel[] = [];
  searchText = '';
  showFormModal = false;
  pageMode: 'list' | 'create' | 'edit' = 'list';
  isEditMode = false;
  /** When true, modal is in Preview-only mode (read-only, with Share buttons) */
  viewMode = false;
  editFormId: string = null;
  isSaving = false;
  isLoading = false;
  currentPage = 1;
  pageSize = 10;
  selectedStatus = '';
  modalFormGroup = new FormGroup({
    FormName: new FormControl(''),
    Status: new FormControl('ACTIVE'),
  });
  get isPageMode(): boolean {
    return this.pageMode !== 'list';
  }
  get totalPages(): number {
    const total = this.filteredList.length;
    return total <= 0 ? 1 : Math.ceil(total / this.pageSize);
  }

  // Modal fields
  formName = '';
  /** Language saved with the form (does NOT change UI language) */
  formLanguageCode = 'en';
  questions: any[] = [];
  validationErrorText = '';

  /** Local (scoped) translation bundle for the builder UI only */
  private fbLocaleCache = new Map<string, any>();
  private fbLocale: any = null;
  /** Current editing language for question/option content */
  private activeEditLangCode = 'en';
  /** Monotonic counter to prevent stale async locale loads overriding latest language. */
  private localeLoadSeq = 0;
  private readonly i18nHelpTextPrefix = '__i18n__';

  // Inline validation state — set to true on first Save attempt
  submitted = false;

  private uidCounter = 0;

  actionColumns: TableActionColumn[] = [
    {
      icon: 'info',
      title: 'Preview',
      click: (row: any) => this.navigateToPreview(this.getFormRecordId(row)),
      checkActionEnabled: false,
      enabled: () => true,
    },
    {
      icon: 'edit',
      title: 'Edit',
      click: (row: any) => this.navigateToEdit(this.getFormRecordId(row)),
      checkActionEnabled: false,
      enabled: () => true,
    }

  ];

  controlTypes = [
    { label: 'Checkbox', type: 'Checkbox', icon: 'fa fa-check-square', hasOptions: true },
    { label: 'Date', type: 'Date', icon: 'fa fa-calendar-alt', hasOptions: false },
    { label: 'Dropdown', type: 'Dropdown', icon: 'fa fa-caret-square-down', hasOptions: true },
    { label: 'Multiple Choice', type: 'Multiple Choice', icon: 'fa fa-list-ul', hasOptions: true },
    { label: 'Radio', type: 'Radio', icon: 'fa fa-dot-circle', hasOptions: true },
    { label: 'Rating', type: 'Rating', icon: 'fa fa-star', hasOptions: false },
    { label: 'Textarea', type: 'Textarea', icon: 'fa fa-align-left', hasOptions: false },
    { label: 'Yes/No', type: 'Yes/No', icon: 'fa fa-toggle-on', hasOptions: false },
  ];

  /**
   * Some locale bundles (e.g. `locale-hn.json`) are missing the `FeedbackForm.ControlType` section.
   * When that happens, `getControlLabel()` falls back to the English labels in `controlTypes`.
   * We inject these page-local fallbacks so question type names always match the selected language.
   */
  private readonly feedbackFormControlTypeFallback: Record<string, Record<string, string>> = {
    en: {
      Checkbox: 'Checkbox',
      Date: 'Date',
      Dropdown: 'Dropdown',
      MultipleChoice: 'Multiple Choice',
      Radio: 'Radio',
      Rating: 'Rating',
      Textarea: 'Textarea',
      'Yes/No': 'Yes/No',
      YesNo: 'Yes/No'
    },
    // Hindi (file suffix: hn)
    hn: {
      Checkbox: 'चेकबॉक्स',
      Date: 'तारीख',
      Dropdown: 'ड्रॉपडाउन',
      MultipleChoice: 'एकाधिक विकल्प',
      Radio: 'रेडियो',
      Rating: 'रेटिंग',
      Textarea: 'टेक्स्टएरिया',
      'Yes/No': 'हाँ/नहीं',
      YesNo: 'हाँ/नहीं'
    },
    // Gujarati (file suffix: gj)
    gj: {
      Checkbox: 'ચેકબોક્સ',
      Date: 'તારીખ',
      Dropdown: 'ડ્રોપડાઉન',
      MultipleChoice: 'બહુવિધ પસંદગી',
      Radio: 'રેડિયો',
      Rating: 'રેટિંગ',
      Textarea: 'ટેક્સ્ટએરિયા',
      'Yes/No': 'હા/ના',
      YesNo: 'હા/ના'
    },
    // Marathi (file suffix: mr)
    mr: {
      Checkbox: 'चेकबॉक्स',
      Date: 'तारीख',
      Dropdown: 'ड्रॉपडाउन',
      MultipleChoice: 'अनेक निवडी',
      Radio: 'रेडिओ',
      Rating: 'रेटिंग',
      Textarea: 'टेक्स्टएरिया',
      'Yes/No': 'होय/नाही',
      YesNo: 'होय/नाही'
    },
    // Tamil (file suffix: tm)
    tm: {
      Checkbox: 'செக்பாக்ஸ்',
      Date: 'தேதி',
      Dropdown: 'டிராப்டவுன்',
      MultipleChoice: 'பல தேர்வு',
      Radio: 'ரேடியோ',
      Rating: 'மதிப்பீடு',
      Textarea: 'உரை பகுதி',
      'Yes/No': 'ஆம்/இல்லை',
      YesNo: 'ஆம்/இல்லை'
    }
  };

  /**
   * Page-local i18n fallback for the Form Builder Add/Edit modal.
   * Some locale JSON files in this project are missing `FeedbackForm.*` keys,
   * so we guarantee correct language switching on this page without touching global i18n.
   */
  private readonly formBuilderFallbackLocale: Record<string, any> = {
    en: {
      SubMenu: { FormBuilder: 'Form Builder' },
      Common: {
        Language: 'Preferred Language',
        Cancel: 'Cancel',
        Save: 'Save',
        Saving: 'Saving…',
        Close: 'Close',
        Preview: 'Preview',
        Edit: 'Edit',
        Copy: 'Copy',
        SMS: 'SMS',
        Email: 'Email',
        WhatsApp: 'WhatsApp'
      },
      FeedbackForm: {
        ModalTitle: '',

        SelectLanguage: 'Select language',
        EnterFormName: 'Enter form name *',
        FormNameRequired: 'Form name is required.',
        QuestionTypes: 'Question Types',
        EmptyHint: 'Click a question type on the left to start building your form',
        EnterQuestionText: 'Enter question text *',
        QuestionTextRequired: 'Question text is required.',
        EnterOptionText: 'Enter option text *',
        OptionTextRequired: 'Option text is required.',
        DefaultLabel: 'Default',
        RequiredLabel: 'Required',
        LoadingForms: 'Loading forms…',
        PreviewDesc: 'View how the form will appear to patients before distributing.',
        ShareTitle: 'Share form link',
        ShareDesc: 'Distribute this link via SMS, Email, or WhatsApp. The link is auto-populated for the selected channel.',
        MinOneQuestionRequired: 'Add at least one question before saving.',
        ClosePreview: 'Close'
      }
    },
    hi: {
      SubMenu: { FormBuilder: 'फॉर्म बिल्डर' },
      Common: {
        Language: 'पसंदीदा भाषा',
        Cancel: 'रद्द करें',
        Save: 'सेव',
        Saving: 'सेव हो रहा है…',
        Close: 'बंद करें',
        Preview: 'पूर्वावलोकन',
        Edit: 'संपादित करें',
        Copy: 'कॉपी',
        SMS: 'एसएमएस',
        Email: 'ईमेल',
        WhatsApp: 'व्हाट्सएप'
      },
      FeedbackForm: {
        ModalTitle: 'फीडबैक फॉर्म',
        AddButton: 'फीडबैक फॉर्म जोड़ें',
        SelectLanguage: 'भाषा चुनें',
        EnterFormName: 'फॉर्म का नाम दर्ज करें *',
        FormNameRequired: 'फॉर्म का नाम आवश्यक है।',
        QuestionTypes: 'प्रश्न प्रकार',
        EmptyHint: 'शुरू करने के लिए बाईं तरफ किसी प्रश्न प्रकार पर क्लिक करें',
        EnterQuestionText: 'प्रश्न का टेक्स्ट दर्ज करें *',
        QuestionTextRequired: 'प्रश्न का टेक्स्ट आवश्यक है।',
        EnterOptionText: 'विकल्प का टेक्स्ट दर्ज करें *',
        OptionTextRequired: 'विकल्प का टेक्स्ट आवश्यक है।',
        DefaultLabel: 'डिफ़ॉल्ट',
        RequiredLabel: 'आवश्यक',
        LoadingForms: 'फॉर्म लोड हो रहे हैं…',
        PreviewDesc: 'रोगियों को देने से पहले फॉर्म कैसा दिखेगा, यह देखें।',
        ShareTitle: 'फॉर्म लिंक साझा करें',
        ShareDesc: 'इस लिंक को SMS, Email या WhatsApp के माध्यम से साझा करें। लिंक चयनित चैनल के लिए स्वतः सेट होता है।',
        MinOneQuestionRequired: 'सेव करने से पहले कम से कम 1 प्रश्न जोड़ें।',
        ClosePreview: 'बंद करें'
      }
    },
    gu: {
      SubMenu: { FormBuilder: 'ફોર્મ બિલ્ડર' },
      Common: {
        Language: 'પસંદગીની ભાષા',
        Cancel: 'રદ કરો',
        Save: 'સેવ કરો',
        Saving: 'સેવ થઈ રહ્યું છે…',
        Close: 'બંધ કરો',
        Preview: 'પૂર્વદર્શન',
        Edit: 'ફેરફાર કરો',
        Copy: 'કોપી',
        SMS: 'એસએમએસ',
        Email: 'ઇમેઇલ',
        WhatsApp: 'વોટ્સએપ'
      },
      FeedbackForm: {
        ModalTitle: 'ફીડબેક ફોર્મ',
        AddButton: 'ફીડબેક ફોર્મ ઉમેરો',
        SelectLanguage: 'ભાષા પસંદ કરો',
        EnterFormName: 'ફોર્મનું નામ દાખલ કરો *',
        FormNameRequired: 'ફોર્મનું નામ જરૂરી છે।',
        QuestionTypes: 'પ્રશ્ન પ્રકારો',
        EmptyHint: 'શરૂ કરવા માટે ડાબી બાજુના પ્રશ્ન પ્રકાર પર ક્લિક કરો',
        EnterQuestionText: 'પ્રશ્નનું લખાણ દાખલ કરો *',
        QuestionTextRequired: 'પ્રશ્નનું લખાણ જરૂરી છે।',
        EnterOptionText: 'વિકલ્પનું લખાણ દાખલ કરો *',
        OptionTextRequired: 'વિકલ્પનું લખાણ જરૂરી છે।',
        DefaultLabel: 'ડિફોલ્ટ',
        RequiredLabel: 'જરૂરી',
        LoadingForms: 'ફોર્મ લોડ થઈ રહ્યા છે…',
        PreviewDesc: 'વિતરણ પહેલા ફોર્મ દર્દીઓને કેવી રીતે દેખાશે તે જુઓ.',
        ShareTitle: 'ફોર્મ લિંક શેર કરો',
        ShareDesc: 'આ લિંકને SMS, Email અથવા WhatsApp દ્વારા શેર કરો. પસંદ કરેલા ચેનલ માટે લિંક આપમેળે ભરાય છે.',
        MinOneQuestionRequired: 'સેવ કરતાં પહેલાં ઓછામાં ઓછો 1 પ્રશ્ન ઉમેરો।',
        ClosePreview: 'બંધ કરો'
      }
    },
    mr: {
      SubMenu: { FormBuilder: 'फॉर्म बिल्डर' },
      Common: {
        Language: 'प्राधान्य भाषा',
        Cancel: 'रद्द करा',
        Save: 'सेव्ह करा',
        Saving: 'सेव्ह होत आहे…',
        Close: 'बंद करा',
        Preview: 'पूर्वावलोकन',
        Edit: 'संपादित करा',
        Copy: 'कॉपी',
        SMS: 'एसएमएस',
        Email: 'ईमेल',
        WhatsApp: 'व्हॉट्सॲप'
      },
      FeedbackForm: {
        ModalTitle: 'फीडबॅक फॉर्म',
        AddButton: 'फीडबॅक फॉर्म जोडा',
        SelectLanguage: 'भाषा निवडा',
        EnterFormName: 'फॉर्मचे नाव प्रविष्ट करा *',
        FormNameRequired: 'फॉर्मचे नाव आवश्यक आहे.',
        QuestionTypes: 'प्रश्न प्रकार',
        EmptyHint: 'सुरू करण्यासाठी डाव्या बाजूला प्रश्न प्रकारावर क्लिक करा',
        EnterQuestionText: 'प्रश्न मजकूर प्रविष्ट करा *',
        QuestionTextRequired: 'प्रश्न मजकूर आवश्यक आहे.',
        EnterOptionText: 'पर्याय मजकूर प्रविष्ट करा *',
        OptionTextRequired: 'पर्याय मजकूर आवश्यक आहे.',
        DefaultLabel: 'डीफॉल्ट',
        RequiredLabel: 'अनिवार्य',
        LoadingForms: 'फॉर्म लोड होत आहेत…',
        PreviewDesc: 'वाटप करण्यापूर्वी फॉर्म रुग्णांना कसा दिसेल ते पाहा.',
        ShareTitle: 'फॉर्म लिंक शेअर करा',
        ShareDesc: 'ही लिंक SMS, Email किंवा WhatsApp द्वारे शेअर करा. निवडलेल्या चॅनेलसाठी लिंक आपोआप सेट होते.',
        MinOneQuestionRequired: 'सेव्ह करण्यापूर्वी किमान 1 प्रश्न जोडा.',
        ClosePreview: 'बंद करा'
      }
    },
    ta: {
      SubMenu: { FormBuilder: 'ஃபார்ம் பில்டர்' },
      Common: {
        Language: 'விருப்ப மொழி',
        Cancel: 'ரத்து செய்',
        Save: 'சேமிக்கவும்',
        Saving: 'சேமிக்கப்படுகிறது…',
        Close: 'மூடு',
        Preview: 'முன்னோட்டம்',
        Edit: 'திருத்து',
        Copy: 'நகலெடு',
        SMS: 'எஸ்எம்எஸ்',
        Email: 'மின்னஞ்சல்',
        WhatsApp: 'வாட்ஸ்அப்'
      },
      FeedbackForm: {
        ModalTitle: 'கருத்து படிவம்',
        AddButton: 'கருத்து படிவத்தை சேர்',
        SelectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
        EnterFormName: 'படிவத்தின் பெயரை உள்ளிடவும் *',
        FormNameRequired: 'படிவத்தின் பெயர் தேவை.',
        QuestionTypes: 'கேள்வி வகைகள்',
        EmptyHint: 'தொடங்க இடது பக்கத்தில் உள்ள கேள்வி வகையை கிளிக் செய்யுங்கள்',
        EnterQuestionText: 'கேள்வி உரையை உள்ளிடவும் *',
        QuestionTextRequired: 'கேள்வி உரை அவசியம்.',
        EnterOptionText: 'விருப்ப உரையை உள்ளிடவும் *',
        OptionTextRequired: 'விருப்ப உரை அவசியம்.',
        DefaultLabel: 'இயல்புநிலை',
        RequiredLabel: 'தேவை',
        LoadingForms: 'படிவங்கள் ஏற்றப்படுகிறது…',
        PreviewDesc: 'பகிர்வதற்கு முன் நோயாளிகளுக்கு படிவம் எப்படி தோன்றும் என்பதை பார்க்கவும்.',
        ShareTitle: 'படிவ இணைப்பை பகிர்க',
        ShareDesc: 'இந்த இணைப்பை SMS, Email அல்லது WhatsApp மூலம் பகிருங்கள். தேர்ந்தெடுத்த சேனலுக்கு இணைப்பு தானாக நிரம்பும்.',
        MinOneQuestionRequired: 'சேமிப்பதற்கு முன் குறைந்தது 1 கேள்வியைச் சேர்க்கவும்.',
        ClosePreview: 'மூடு'
      }
    }
  };

  private normalizeFormBuilderFallbackLang(code: string): string {
    const c = (code || 'en').toLowerCase().trim();
    // locale file suffix aliases used in this project
    if (c === 'english') return 'en';
    if (c === 'hn') return 'hi';
    if (c === 'gj') return 'gu';
    if (c === 'tm') return 'ta';
    return c;
  }

  /** Languages from the same source as header language selector (ResourceTranslationService.languages) */
  get projectLanguages(): { code: string; englishName: string; baseLanguage?: string }[] {
    const list = (this.translationService as any)?.languages ?? [];
    if (!Array.isArray(list)) return [];
    return list.map((l: any) => ({
      code: String(l.code ?? l.languageCode ?? '').trim(),
      englishName: l.englishName ?? l.name ?? l.code ?? '',
      baseLanguage: l.baseLanguage ?? ''
    })).filter((l: any) => l.englishName || l.code);
  }

  get selectedFormLanguageDisplay(): string {
    const code = (this.formLanguageCode || '').toLowerCase();
    const found = this.projectLanguages.find(l => (l.code || '').toLowerCase() === code);
    if (!found) return '';
    const base = (found.baseLanguage || '').trim();
    return base ? `${found.englishName} ${base}` : (found.englishName || found.code);
  }

  constructor(
    private feedbackFormService: FeedbackFormService,
    private translationService: ResourceTranslationService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    // Important: Angular may reuse this component instance between routes.
    // React to both `data.mode` and `paramMap` — `data` alone may not re-emit when only :formId changes.
    combineLatest([this.route.data, this.route.paramMap]).subscribe(([data, params]) => {
      const mode = (data?.['mode'] || 'list') as 'list' | 'create' | 'edit';
      this.pageMode = mode;

      if (mode === 'list') {
        this.showFormModal = false;
        this.viewMode = false;
        this.isEditMode = false;
        this.editFormId = null;
        this.loadForms();
        return;
      }

      // In create/edit routes: billing-style behavior (no left grid).
      if (mode === 'create') {
        this.openAddModal();
        return;
      }

      const formId = (params.get('formId') || '').trim();
      if (formId) {
        this.openEditModal({ id: formId } as FeedbackFormModel);
      } else {
        this.pageMode = 'list';
        this.showFormModal = false;
        this.loadForms();
      }
    });
  }

  ngAfterViewInit(): void {
    // Only needed for list mode (table exists only when pageMode === 'list').
    if (this.pageMode !== 'list') return;
    try {
      this.tableComponent.bind((filter) => this.fetchTableRows(filter));
      this.tableComponent.refresh();
    } catch { }
  }

  navigateToList() {
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'form-builder']);
  }

  navigateToCreate() {
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'form-builder', 'create']);
  }

  navigateToEdit(formId: string | null) {
    const id = (formId || '').trim();
    if (!id) return;
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'form-builder', 'edit', id]);
  }

  navigateToPreview(formId: string | null) {
    const id = (formId || '').trim();
    if (!id) return;
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'form-builder', 'preview', id]);
  }

  /** API rows may use camelCase `id` or PascalCase `Id` (Newtonsoft defaults vary). */
  private getFormRecordId(row: any): string | null {
    if (!row || typeof row !== 'object') return null;
    const raw =
      row.id ??
      row.Id ??
      row.formId ??
      row.FormId ??
      row.feedbackFormId ??
      row.FeedbackFormId;
    if (raw == null || raw === undefined) return null;
    const s = String(raw).trim();
    return s.length ? s : null;
  }

  private getAppLanguageCode(): string {
    const cur = (this.translationService as any)?.currentLanguage;
    return (cur ? String(cur) : 'en') || 'en';
  }

  // ==================== Listing ====================

  loadForms() {
    this.isLoading = true;
    const filter = new Filter(1, 100);
    this.feedbackFormService.getFeedbackForms(filter).then(
      (res) => {
        const raw = res.body || [];
        this.formList = raw.map((item: any) => {
          const rid = this.getFormRecordId(item);
          return rid ? { ...item, id: rid } : item;
        });
        this.applySearch();
        this.isLoading = false;
        try { this.tableComponent?.refresh(); } catch { }
      },
      () => {
        this.formList = [];
        this.filteredList = [];
        this.isLoading = false;
        try { this.tableComponent?.refresh(); } catch { }
      }
    );
  }

  applySearch() {
    const term = (this.searchText || '').trim().toLowerCase();
    if (!term) {
      this.filteredList = this.formList;
    } else {
      this.filteredList = this.formList.filter(f =>
        (f.formName || f.name || f.displayName || '').toLowerCase().includes(term)
      );
    }

    try { this.tableComponent?.refresh(); } catch { }
  }

  private fetchTableRows(filter: Filter): Promise<any> {
    // gc-mat-table passes filter.page and filter.perPage.
    const page = filter?.page ?? 1;
    const perPage = filter?.perPage ?? this.pageSize;

    const listByStatus = (this.filteredList || []).filter((item) => {
      if (!this.selectedStatus) return true;
      return this.getStatusDisplay(item).toLowerCase() === this.selectedStatus.toLowerCase();
    });

    const start = (page - 1) * perPage;
    const pageItems = listByStatus.slice(start, start + perPage).map((item) => {
      const resolvedId = this.getFormRecordId(item);
      return {
        ...item,
        // Table trackBy and action handlers rely on `id`; normalize from PascalCase API shapes.
        id: resolvedId || (item as any).id,
        formNameDisplay: this.getFormDisplayName(item),
        createdDateDisplay: this.getCreatedDateDisplay(item),
        statusDisplay: this.getStatusDisplay(item),
        status: this.getStatusDisplay(item),
      };
    });

    return Promise.resolve({
      body: pageItems,
      headers: new HttpHeaders({ TotalCount: String(listByStatus.length || 0) }),
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event?.selected;
    const column = (event?.columnName || '').toString();
    if (column !== 'statusDisplay' && column !== 'status') return;
    const selected = String(selectedColumn?.name ?? selectedColumn?.displayName ?? selectedColumn?.id ?? '').trim();
    this.selectedStatus = selected.toLowerCase() === 'inactive' ? 'Inactive' : (selected ? 'Active' : '');
    try { this.tableComponent?.refresh(); } catch { }
  }

  /** Normalize created date from API (may return createdAt, CreatedAt, created_at, or createdDate) */
  getCreatedDate(item: any): string | Date | null {
    const d = item?.createdDate ?? item?.createdAt ?? item?.CreatedAt ?? item?.created_at ?? null;
    return d || null;
  }

  /** Formatted created date for display, or '—' if missing */
  getCreatedDateDisplay(item: any): string {
    const d = this.getCreatedDate(item);
    if (!d) return '—';
    const date = typeof d === 'string' ? new Date(d) : d;
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  /** Form display name for table (single source for form name display) */
  getFormDisplayName(item: any): string {
    return (item?.formName || item?.name || item?.displayName || '').trim() || '—';
  }

  getStatusDisplay(item: any): string {
    const s = String(item?.status ?? item?.Status ?? '').trim();
    if (s) return s.toLowerCase() === 'inactive' ? 'Inactive' : 'Active';
    return item?.isActive === false || item?.IsActive === false ? 'Inactive' : 'Active';
  }



  // ==================== Modal Open/Close ====================

  openAddModal() {
    this.isEditMode = false;
    this.viewMode = false;
    this.editFormId = null;
    this.formName = '';
    this.modalFormGroup.controls['FormName'].setValue('');
    // Always default to English for every new form
    this.formLanguageCode = 'en';
    this.activeEditLangCode = 'en';
    this.modalFormGroup.controls['Status'].setValue('ACTIVE');
    this.loadFormBuilderLocale('en');
    this.questions = [];
    this.isSaving = false;
    this.submitted = false;
    this.validationErrorText = '';
    this.showFormModal = true;
  }

  /** Default language: current app language name, or first from project languages, or 'English' */
  private getDefaultLanguageCodeForModal(): string {
    const list = this.projectLanguages;
    if (list.length === 0) return 'en';
    const currentCode = (this.translationService as any)?.currentLanguage;
    if (currentCode) {
      const found = list.find((l: any) => (l.code || '').toLowerCase() === String(currentCode).toLowerCase());
      if (found?.code) return found.code;
    }
    return list[0].code || 'en';
  }

  openEditModal(item: FeedbackFormModel) {
    const recordId = (this.getFormRecordId(item) || String((item as any)?.id ?? '').trim()) || '';
    if (!recordId) {
      this.showFormModal = false;
      this.isEditMode = false;
      this.navigateToList();
      return;
    }

    this.isEditMode = true;
    this.viewMode = false;
    this.editFormId = recordId;
    this.isSaving = false;
    this.submitted = false;
    this.validationErrorText = '';
    // Show immediately while we fetch the form.
    this.showFormModal = true;

    this.feedbackFormService.getFeedbackForm(recordId).then(
      (data) => {
        this.patchModalFromResponse(data);
      },
      () => {
        this.patchModalFromResponse(item);
      }
    );
  }

  private patchModalFromResponse(data: any) {
    this.formName = data.formName || data.name || '';
    this.modalFormGroup.controls['FormName'].setValue(this.formName || '');
    this.formLanguageCode = this.ensureLanguageCode(
      this.mapStoredLanguageToCode(data.language) || this.getDefaultLanguageCodeForModal(),
      this.getDefaultLanguageCodeForModal()
    );
    this.modalFormGroup.controls['Status'].setValue(
      this.getStatusDisplay(data).toLowerCase() === 'inactive' ? 'INACTIVE' : 'ACTIVE'
    );
    this.activeEditLangCode = this.formLanguageCode;
    // Load modal locale based on stored/preferred language
    this.loadFormBuilderLocale(this.formLanguageCode);


    // Backend returns questions under 'fields' key (FeedbackFormFieldDto[])
    let raw = data.fields || data.questions || [];
    if (typeof raw === 'string') {
      try { raw = JSON.parse(raw); } catch (e) { raw = []; }
    }
    if (!Array.isArray(raw)) { raw = []; }

    this.questions = raw.map((q: any) => {
      const type = this.normalizeType(q.fieldType || q.type || '');

      let opts = q.options || [];
      if (typeof opts === 'string') {
        try { opts = JSON.parse(opts); } catch (e) { opts = []; }
      }
      if (!Array.isArray(opts)) { opts = []; }

      const built: any = {
        _fieldId: (q.id && q.id !== '00000000-0000-0000-0000-000000000000') ? q.id : null,
        type,
        question: q.fieldLabel || q.question || '',
        required: q.isRequired === true || q.required === true,
        sequenceNo: q.sequenceNo || 0,
        options: opts.map((o: any) => ({
          _optionId: (o.id && o.id !== '00000000-0000-0000-0000-000000000000') ? o.id : null,
          text: o.optionText || o.text || '',
          isDefault: o.isDefault === true,
          sequenceNo: o.sequenceNo || 0,
        })),
      };
      this.applyI18nFromHelpText(built, q.helpText || q.HelpText || '');
      // Ensure maps exist for current language
      this.ensureQuestionLanguageSlots(built, this.activeEditLangCode);
      // Render current language into visible fields
      this.renderLanguageIntoQuestion(built, this.activeEditLangCode);
      return built;
    });

    this.assignUids(this.questions);
    this.showFormModal = true;
  }

  /** Map stored language value (name or code) to language code */
  private mapStoredLanguageToCode(stored: any): string | null {
    const value = (stored ?? '').toString().trim();
    if (!value) return null;
    const list = this.projectLanguages;
    const byCode = list.find(l => (l.code || '').toLowerCase() === value.toLowerCase());
    if (byCode?.code) return byCode.code;
    const byName = list.find(l => (l.englishName || '').toLowerCase() === value.toLowerCase());
    if (byName?.code) return byName.code;
    if (value.toLowerCase() === 'english') return 'en';
    return null;
  }

  private normalizeType(backendType: string): string {
    if (!backendType) return 'Textarea';
    const lower = backendType.toLowerCase().replace(/[\s_-]/g, '');
    const map: { [key: string]: string } = {
      'checkbox': 'Checkbox',
      'date': 'Date',
      'dropdown': 'Dropdown',
      'select': 'Dropdown',
      'multiplechoice': 'Multiple Choice',
      'multi_choice': 'Multiple Choice',
      'multichoice': 'Multiple Choice',
      'radio': 'Radio',
      'radiobutton': 'Radio',
      'rating': 'Rating',
      'textarea': 'Textarea',
      'textbox': 'Textarea',
      'text': 'Textarea',
      'yesno': 'Yes/No',
      'yes/no': 'Yes/No',
      'boolean': 'Yes/No',
    };
    return map[lower] || backendType;
  }

  /** Shareable form link (auto-populated for SMS/Email/WhatsApp) — uses current origin and form id */
  getFormShareLink(): string {
    if (!this.editFormId) return '';
    if (typeof window === 'undefined') return '';
    const base = window.location.href.split('#')[0];
    return `${base}#/${PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE}/feedback-form/${this.editFormId}`;
  }

  copyFormLink() {
    const link = this.getFormShareLink();
    if (!link) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        Swal.fire({ icon: 'success', title: 'Copied', text: 'Form link copied to clipboard.', timer: 1500, showConfirmButton: false });
      });
    }
  }

  shareViaSMS() {
    const link = this.getFormShareLink();
    const text = encodeURIComponent(`Please share your feedback: ${link}`);
    window.open(`sms:?body=${text}`, '_blank');
  }

  shareViaEmail() {
    const link = this.getFormShareLink();
    const subject = encodeURIComponent('Feedback form');
    const body = encodeURIComponent(`Please share your feedback using this link:\n\n${link}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  }

  shareViaWhatsApp() {
    const link = this.getFormShareLink();
    const text = encodeURIComponent(`Please share your feedback: ${link}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  }

  closeModal() {
    this.submitted = false;
    this.validationErrorText = '';

    if (this.isPageMode) {
      this.showFormModal = false;
      this.pageMode = 'list';
      this.loadForms();
      this.navigateToList();
      return;
    }

    this.showFormModal = false;
  }

  /** Read nested value from locale JSON using dot path (e.g. "Common.Cancel") */
  private getLocaleValue(bundle: any, key: string): any {
    if (!bundle || !key) return undefined;
    const parts = key.split('.');
    let cur: any = bundle;
    for (const p of parts) {
      if (cur == null) return undefined;
      cur = cur[p];
    }
    return cur;
  }

  /** Page/global translator (uses current app language) */
  tp(key: string, fallback: string): string {
    try {
      const v = (this.translationService as any)?.translate?.(key);
      if (typeof v === 'string' && v.trim() && v.trim() !== key.trim()) return v;
    } catch { }
    return fallback;
  }

  /** Modal/local translator (uses preferred language bundle; does NOT change global app language) */
  tm(key: string, fallback: string): string {
    const local = this.getLocaleValue(this.fbLocale, key);
    if (typeof local === 'string' && local.trim()) return local;
    // IMPORTANT: keep this translation fully page-local.
    // Do NOT fallback to global application translation language here.
    const active = this.normalizeFormBuilderFallbackLang(this.activeEditLangCode || this.formLanguageCode || 'en');

    // Control-type labels may be missing from some locale bundles.
    // Guarantee them from the dedicated fallback map.
    const controlTypePrefix = 'FeedbackForm.ControlType.';
    if (key?.startsWith(controlTypePrefix)) {
      const leaf = key.slice(controlTypePrefix.length); // e.g. Checkbox, MultipleChoice, Yes/No
      const fileLang =
        active === 'hi' ? 'hn' :
          active === 'gu' ? 'gj' :
            active === 'ta' ? 'tm' :
              active;
      const map = this.feedbackFormControlTypeFallback[fileLang];
      const v = (map as any)?.[leaf] ?? (leaf === 'YesNo' ? (map as any)?.['Yes/No'] : undefined);
      if (typeof v === 'string' && v.trim()) return v;
    }

    const fb = this.formBuilderFallbackLocale[active];
    const pageLocal = this.getLocaleValue(fb, key);
    if (typeof pageLocal === 'string' && pageLocal.trim()) return pageLocal;
    return fallback;
  }

  /** Convenience: translate key with modal scope, fallback to key */
  t(key: string): string {
    return this.tm(key, key);
  }



  /** Map selected dropdown value to the correct locale code from `projectLanguages`. */
  private resolveSelectedLanguageCode(value: any): string {
    const raw = (value ?? '').toString().trim();
    const list = this.projectLanguages;
    const v = raw.toLowerCase();
    if (!list || list.length === 0) {
      // Still normalize common dropdown display aliases even if languages aren't loaded yet.
      if (v === 'english' || v === 'en') return 'en';
      if (v === 'hindi' || v === 'hi') return 'hi';
      if (v === 'gujarati' || v === 'gu') return 'gu';
      if (v === 'marathi' || v === 'mr') return 'mr';
      if (v === 'tamil' || v === 'ta') return 'ta';
      return raw || 'en';
    }

    const pickCode = (target: string): string | undefined => {
      const found = list.find(
        l => String(l.code || '').trim().toLowerCase() === String(target || '').trim().toLowerCase()
      );
      return found?.code;
    };

    // reuse v

    const codeExists = (c: string) =>
      list.some(l => String(l.code || '').trim().toLowerCase() === String(c || '').trim().toLowerCase());

    // IMPORTANT: Always hard-map common dropdown aliases.
    // Even if `projectLanguages` doesn't include an explicit `en` code,
    // switching back to "English/en" must still load the `en` locale.
    if (v === 'english' || v === 'en') return 'en';
    if (v === 'hindi' || v === 'hi') return 'hi';
    if (v === 'gujarati' || v === 'gu') return 'gu';
    if (v === 'marathi' || v === 'mr') return 'mr';
    if (v === 'tamil' || v === 'ta') return 'ta';

    // 1) Exact match by code (dropdown option value)
    const byCode = list.find(l => String(l.code || '').trim().toLowerCase() === v);
    if (byCode?.code) return byCode.code;

    // 2) Match by display name (englishName)
    const byName = list.find(l => String(l.englishName || l.code || '').trim().toLowerCase() === v);
    if (byName?.code) return byName.code;

    // 3) Alias normalization already handled above; keep legacy fallback behavior below for edge cases.

    // 4) Fallback: keep raw only if it matches an existing locale code; otherwise first language
    return (raw && codeExists(raw)) ? (pickCode(raw) || raw) : (list[0]?.code || 'en');
  }

  /** Ensure selected language exists in dropdown options */
  private ensureLanguageCode(code: any, fallback?: string): string {
    const original = (code ?? '').toString().trim();
    const desired = original.toLowerCase();
    const list = this.projectLanguages;
    // If languages are not available yet, keep desired (prevents snapping back to English)
    if (list.length === 0) return original || (fallback ?? 'en').toString().trim() || 'en';
    const found = list.find(l => String(l.code || '').trim().toLowerCase() === desired);
    if (found?.code) return found.code;
    const fb = (fallback ?? '').toString().trim().toLowerCase();
    const foundFallback = fb ? list.find(l => String(l.code || '').trim().toLowerCase() === fb) : null;
    // Important: do NOT force English if the user selected a valid code that
    // isn’t present in `projectLanguages` yet. Keep the selection so UI switching works.
    // `loadFormBuilderLocale()` will still fallback to English if locale file is missing.
    return foundFallback?.code || original || list[0]?.code || 'en';
  }

  // ==================== Multi-language content (questions/options) ====================

  private parseI18nHelpText(helpText: string): any | null {
    if (!helpText || typeof helpText !== 'string') return null;
    const raw = helpText.trim();
    if (!raw.startsWith(this.i18nHelpTextPrefix)) return null;
    const json = raw.slice(this.i18nHelpTextPrefix.length);
    try {
      const obj = JSON.parse(json);
      return obj && typeof obj === 'object' ? obj : null;
    } catch {
      return null;
    }
  }

  private applyI18nFromHelpText(q: any, helpText: string) {
    const obj = this.parseI18nHelpText(helpText);
    if (!obj) return;
    // normalize: language keys to lowercase, option keys to strings
    const normalized: any = { labels: {}, options: {} };
    const labels = obj.labels && typeof obj.labels === 'object' ? obj.labels : {};
    Object.keys(labels).forEach(k => {
      normalized.labels[String(k).trim().toLowerCase()] = labels[k];
    });
    const options = obj.options && typeof obj.options === 'object' ? obj.options : {};
    Object.keys(options).forEach(optKey => {
      const ok = String(optKey).trim();
      const bucket = options[optKey] && typeof options[optKey] === 'object' ? options[optKey] : {};
      normalized.options[ok] = {};
      Object.keys(bucket).forEach(langKey => {
        normalized.options[ok][String(langKey).trim().toLowerCase()] = bucket[langKey];
      });
    });
    q._i18n = normalized;
  }

  private ensureQuestionLanguageSlots(q: any, lang: string) {
    if (!q._i18n || typeof q._i18n !== 'object') q._i18n = {};
    if (!q._i18n.labels || typeof q._i18n.labels !== 'object') q._i18n.labels = {};
    if (!q._i18n.options || typeof q._i18n.options !== 'object') q._i18n.options = {};
    const code = (lang || 'en').toLowerCase();
    if (q._i18n.labels[code] == null && q.question) q._i18n.labels[code] = q.question;
    // options keyed by sequenceNo for stability
    (q.options || []).forEach((o: any, oi: number) => {
      const key = String((o.sequenceNo && o.sequenceNo > 0) ? o.sequenceNo : (oi + 1));
      if (!q._i18n.options[key] || typeof q._i18n.options[key] !== 'object') q._i18n.options[key] = {};
      if (q._i18n.options[key][code] == null && o.text) q._i18n.options[key][code] = o.text;
    });
  }

  private saveVisibleIntoLanguage(q: any, lang: string) {
    this.ensureQuestionLanguageSlots(q, lang);
    const code = (lang || 'en').toLowerCase();
    q._i18n.labels[code] = (q.question ?? '').toString();
    (q.options || []).forEach((o: any, oi: number) => {
      const key = String((o.sequenceNo && o.sequenceNo > 0) ? o.sequenceNo : (oi + 1));
      if (!q._i18n.options[key] || typeof q._i18n.options[key] !== 'object') q._i18n.options[key] = {};
      q._i18n.options[key][code] = (o.text ?? '').toString();
    });
  }

  private renderLanguageIntoQuestion(q: any, lang: string) {
    this.ensureQuestionLanguageSlots(q, lang);
    const code = (lang || 'en').toLowerCase();
    const label = q._i18n?.labels?.[code];
    q.question = (label != null ? String(label) : '');
    (q.options || []).forEach((o: any, oi: number) => {
      const key = String((o.sequenceNo && o.sequenceNo > 0) ? o.sequenceNo : (oi + 1));
      const txt = q._i18n?.options?.[key]?.[code];
      o.text = (txt != null ? String(txt) : '');
    });
  }

  private switchEditingLanguage(prevLang: string, nextLang: string) {
    if (!this.questions || this.questions.length === 0) return;
    if (!prevLang) prevLang = nextLang;
    this.questions.forEach(q => {
      this.saveVisibleIntoLanguage(q, prevLang);
      this.renderLanguageIntoQuestion(q, nextLang);
    });
  }

  onFormLanguageSelected(value: any) {
    const next = this.ensureLanguageCode(this.resolveSelectedLanguageCode(value), this.formLanguageCode || 'en');
    const prev = this.activeEditLangCode || this.formLanguageCode || 'en';

    if (!next || (next === this.formLanguageCode && next === this.activeEditLangCode)) {
      return;
    }

    this.switchEditingLanguage(prev, next);
    this.formLanguageCode = next;
    this.activeEditLangCode = next;
    this.loadFormBuilderLocale(next);
  }

  private async loadFormBuilderLocale(code: string) {
    const requestedLang = (code || 'en').toLowerCase();
    // Map language code -> actual locale filename suffix used in this project.
    const fileLang =
      requestedLang === 'hi' ? 'hn' :
        requestedLang === 'gu' ? 'gj' :
          requestedLang === 'ta' ? 'tm' :
            requestedLang;

    // Increment sequence BEFORE any async work so stale responses are discarded.
    const seq = ++this.localeLoadSeq;

    // Serve from cache only when the cached bundle is non-empty.
    // English is always re-fetched if its cache entry is empty (first load or error).
    if (this.fbLocaleCache.has(fileLang)) {
      const cached = this.fbLocaleCache.get(fileLang);
      const hasContent = cached && typeof cached === 'object' && Object.keys(cached).length > 0;
      if (hasContent) {
        // Only apply if this request is still the latest one.
        if (seq !== this.localeLoadSeq) return;
        this.fbLocale = cached;
        try { this.cdr.detectChanges(); } catch { }
        return;
      }
      // Empty cache entry — fall through to re-fetch from file.
    }

    const url = `assets/locales/locale-${fileLang}.json`;
    try {
      const data = await (this.http.get<any>(url) as any).toPromise();
      // Discard if user already switched to another language while we were loading.
      if (seq !== this.localeLoadSeq) return;
      const bundle = data && typeof data === 'object' && Object.keys(data).length > 0 ? data : null;
      if (!bundle) throw new Error('empty bundle');
      // Merge ControlType fallback so question-type labels always work.
      const fallbackControlType = this.feedbackFormControlTypeFallback[fileLang];
      const merged = {
        ...bundle,
        FeedbackForm: {
          ...(bundle.FeedbackForm || {}),
          ControlType: {
            ...(fallbackControlType || {}),
            ...(bundle.FeedbackForm?.ControlType || {})
          }
        }
      };
      this.fbLocaleCache.set(fileLang, merged);
      this.fbLocale = merged;
      try { this.cdr.detectChanges(); } catch { }
    } catch {
      if (seq !== this.localeLoadSeq) return;
      if (fileLang !== 'en') {
        // Fallback: load English bundle instead.
        // Reset seq guard so the English load is treated as the latest request.
        this.localeLoadSeq = seq;
        await this.loadFormBuilderLocale('en');
      } else {
        // English file missing — use in-memory fallback only.
        const fallback = {
          ...this.formBuilderFallbackLocale['en'],
          FeedbackForm: {
            ...(this.formBuilderFallbackLocale['en']?.FeedbackForm || {}),
            ControlType: { ...(this.feedbackFormControlTypeFallback['en'] || {}) }
          }
        };
        this.fbLocaleCache.set('en', fallback);
        this.fbLocale = fallback;
        try { this.cdr.detectChanges(); } catch { }
      }
    }
  }

  /** Control type label (localized) */
  getControlLabel(type: string, fallback?: string): string {
    const key = `FeedbackForm.ControlType.${(type || '').toString().replace(/\s+/g, '')}`;
    const translated = (this.t(key) || '').toString();
    if (translated && translated.trim() && translated.trim() !== key.trim()) return translated;
    return fallback || type || '';
  }

  // ==================== Question Management ====================

  getControlIcon(type: string): string {
    const ctrl = this.controlTypes.find((c) => c.type === type);
    if (ctrl) return ctrl.icon;
    // Fallback: try case-insensitive match
    const normalized = this.normalizeType(type);
    const fallback = this.controlTypes.find((c) => c.type === normalized);
    return fallback ? fallback.icon : 'fa fa-question';
  }

  hasOptions(type: string): boolean {
    const ctrl = this.controlTypes.find((c) => c.type === type);
    if (ctrl) return ctrl.hasOptions;
    // Fallback: try case-insensitive match
    const normalized = this.normalizeType(type);
    const fallback = this.controlTypes.find((c) => c.type === normalized);
    return fallback ? fallback.hasOptions : false;
  }

  private nextUid(): number {
    return ++this.uidCounter;
  }

  private assignUids(questions: any[]) {
    questions.forEach(q => {
      q._uid = this.nextUid();
      (q.options || []).forEach(o => o._uid = this.nextUid());
    });
  }

  addQuestion(ctrl: any) {
    const q: any = {
      type: ctrl.type,
      question: '',
      required: false,
      options: ctrl.hasOptions ? [{ text: '', isDefault: false, _uid: this.nextUid() }] : [],
      _uid: this.nextUid(),
    };
    this.ensureQuestionLanguageSlots(q, this.activeEditLangCode);
    this.questions.push(q);
  }

  removeQuestion(index: number) {
    this.questions.splice(index, 1);
  }

  /** Drag-and-drop reorder: uses CDK moveItemInArray, does not change any other logic */
  onQuestionDrop(event: CdkDragDrop<any[]>) {
    if (this.viewMode || event.previousIndex === event.currentIndex) return;
    moveItemInArray(this.questions, event.previousIndex, event.currentIndex);
  }

  addOption(qIndex: number) {
    this.questions[qIndex].options.push({ text: '', isDefault: false, _uid: this.nextUid() });
    // ensure translation slot for new option in current language
    const q = this.questions[qIndex];
    this.ensureQuestionLanguageSlots(q, this.activeEditLangCode);
  }

  removeOption(qIndex: number, oIndex: number) {
    if (this.questions[qIndex].options.length > 1) {
      this.questions[qIndex].options.splice(oIndex, 1);
      // keep maps consistent
      const q = this.questions[qIndex];
      this.ensureQuestionLanguageSlots(q, this.activeEditLangCode);
    }
  }

  // ==================== Save ====================

  saveForm() {
    this.formName = String(this.modalFormGroup.controls['FormName'].value || '').trim();
    // Mark as submitted so inline error messages become visible
    this.submitted = true;
    this.validationErrorText = '';

    // Run validation — errors are shown inline in the template, not as pop-ups
    if (!this.isFormValid()) {
      return;
    }

    if (this.isSaving) return;
    this.isSaving = true;

    const payload: any = {
      name: this.formName,
      code: this.formName,
      language: this.formLanguageCode,
      status: (this.modalFormGroup.controls['Status'].value || 'ACTIVE').toString().toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
      isActive: (this.modalFormGroup.controls['Status'].value || 'ACTIVE').toString().toUpperCase() !== 'INACTIVE',
      fields: this.questions.map((q, qi) => {
        // persist current visible texts into selected language map before saving
        this.saveVisibleIntoLanguage(q, this.activeEditLangCode);
        const field: any = {
          fieldLabel: q.question,
          fieldType: q.type,
          isRequired: q.required === true,
          sequenceNo: qi + 1,
          status: 'ACTIVE',
          helpText: this.buildI18nHelpText(q),
          options: (q.options || []).map((o, oi) => {
            const opt: any = {
              optionText: o.text,
              isDefault: o.isDefault === true,
              sequenceNo: oi + 1,
              status: 'ACTIVE',
            };
            // Do not send option id on update.
            // Backend sync treats options as replace-set and this avoids stale-id
            // DbUpdateConcurrencyException for nested option rows.
            return opt;
          }),
        };
        if (q._fieldId) { field.id = q._fieldId; }
        return field;
      }),
    };

    if (this.isEditMode && this.editFormId) {
      payload.id = this.editFormId;
      this.feedbackFormService.update(payload).then(
        () => {
          this.isSaving = false;
          Swal.fire({ icon: 'success', title: 'Updated', text: 'Feedback form updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
          if (!this.isPageMode) {
            this.loadForms();
          }
        },
        (err) => {
          this.isSaving = false;
          const msg = (err && err.error && (err.error.message || err.error.title || JSON.stringify(err.error))) || 'Failed to update feedback form.';
          Swal.fire({ icon: 'error', title: 'Error', text: msg });
        }
      );
    } else {
      this.feedbackFormService.create(payload).then(
        () => {
          this.isSaving = false;
          Swal.fire({ icon: 'success', title: 'Created', text: 'Feedback form created successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
          if (!this.isPageMode) {
            this.loadForms();
          }
        },
        (err) => {
          this.isSaving = false;
          Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to create feedback form.' });
        }
      );
    }
  }

  // ==================== Validation helpers ====================

  /** Returns true only when every required field is filled. */
  isFormValid(): boolean {
    const formNameValue = String(this.modalFormGroup.controls['FormName'].value || '').trim();
    if (!formNameValue) return false;
    if (!this.questions || this.questions.length === 0) {
      this.validationErrorText = this.tm('FeedbackForm.MinOneQuestionRequired', 'Add at least one question before saving.');
      return false;
    }
    for (const q of this.questions) {
      if (!q.question || !q.question.trim()) return false;
      if (this.hasOptions(q.type)) {
        for (const o of (q.options || [])) {
          if (!o.text || !o.text.trim()) return false;
        }
      }
    }
    return true;
  }

  isFormNameInvalid(): boolean {
    const formNameValue = String(this.modalFormGroup.controls['FormName'].value || '').trim();
    return this.submitted && !formNameValue;
  }

  isQuestionInvalid(q: any): boolean {
    return this.submitted && (!q.question || !q.question.trim());
  }

  isOptionInvalid(o: any): boolean {
    return this.submitted && (!o.text || !o.text.trim());
  }

  trackByUid(_index: number, item: any) { return item._uid; }

  private buildI18nHelpText(q: any): string {
    const obj = q?._i18n;
    if (!obj || typeof obj !== 'object') return '';
    try {
      return this.i18nHelpTextPrefix + JSON.stringify(obj);
    } catch {
      return '';
    }
  }

  onStatusChange(status: any) {
    const normalized = String(status || '').toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.modalFormGroup.controls['Status'].setValue(normalized, { emitEvent: false });
  }
}
