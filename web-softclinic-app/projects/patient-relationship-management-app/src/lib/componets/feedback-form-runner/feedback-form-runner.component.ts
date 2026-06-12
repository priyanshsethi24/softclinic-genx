import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { FeedbackFormModel } from '../../models/feedback-form.model';
import { CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { PrmSharedService } from '../../services/prm-shared.service';
import { PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE } from '../../patient-relationship-management-route';
import jwt_decode from 'jwt-decode';

type AnswerMap = { [fieldId: string]: any };

/** UI labels by language for Back, Next, Submit, Thank you, etc. */
const UI_LABELS: { [lang: string]: { back: string; next: string; submit: string; submitting: string; thankYou: string; thankYouMessage: string; thankYouExtra: string; language: string; loading: string; selectOption: string; yourAnswer: string; introTitle: string; introMessage: string; question: string; of: string; complete: string; instructionSelectAll: string; instructionSelectOne: string; instructionChooseOne: string; instructionChooseList: string; instructionPickDate: string; instructionRate: string; instructionTypeAnswer: string } } = {
  en: {
    back: 'Back',
    next: 'Next',
    submit: 'Submit',
    submitting: 'Submitting…',
    thankYou: 'Thank you!',
    thankYouMessage: 'Your feedback has been received.',
    thankYouExtra: 'Your response helps us improve our service for you and others.',
    language: 'Language',
    loading: 'Loading form…',
    selectOption: 'Select…',
    yourAnswer: 'Your answer…',
    introTitle: 'Hospital Feedback',
    introMessage: 'Please answer the questions below. It will take just a moment.',
    question: 'Question',
    of: 'of',
    complete: 'Complete',
    instructionSelectAll: 'Select all that apply.',
    instructionSelectOne: 'Select one option.',
    instructionChooseOne: 'Choose one.',
    instructionChooseList: 'Choose from the list.',
    instructionPickDate: 'Pick the date.',
    instructionRate: 'Select your rating.',
    instructionTypeAnswer: 'Type your answer.',
  },
  hi: {
    back: 'पीछे',
    next: 'आगे',
    submit: 'जमा करें',
    submitting: 'जमा हो रहा…',
    thankYou: 'धन्यवाद!',
    thankYouMessage: 'आपकी प्रतिक्रिया प्राप्त हो गई।',
    thankYouExtra: 'आपकी प्रतिक्रिया हमें अपनी सेवा बेहतर बनाने में मदद करेगी।',
    language: 'भाषा',
    loading: 'फॉर्म लोड हो रहा…',
    selectOption: 'चुनें…',
    yourAnswer: 'आपका जवाब…',
    introTitle: 'अस्पताल फीडबैक',
    introMessage: 'कृपया नीचे दिए गए प्रश्नों का उत्तर दें। इसमें बस कुछ ही समय लगेगा।',
    question: 'प्रश्न',
    of: 'का',
    complete: 'पूर्ण',
    instructionSelectAll: 'लागू होने वाले सभी विकल्प चुनें।',
    instructionSelectOne: 'एक विकल्प चुनें।',
    instructionChooseOne: 'एक चुनें।',
    instructionChooseList: 'सूची से चुनें।',
    instructionPickDate: 'तारीख चुनें।',
    instructionRate: 'अपनी रेटिंग चुनें।',
    instructionTypeAnswer: 'अपना जवाब लिखें।',
  },
  gu: {
    back: 'પાછળ',
    next: 'આગળ',
    submit: 'જમા કરો',
    submitting: 'જમા થઈ રહ્યું…',
    thankYou: 'આભાર!',
    thankYouMessage: 'તમારો પ્રતિસાદ મળી ગયો.',
    thankYouExtra: 'તમારો જવાબ અમારી સેવાને વધુ સારું બનાવવામાં મદદ કરશે.',
    language: 'ભાષા',
    loading: 'ફોર્મ લોડ થઈ રહ્યું…',
    selectOption: 'પસંદ કરો…',
    yourAnswer: 'તમારો જવાબ…',
    introTitle: 'હોસ્પિટલ ફીડબેક',
    introMessage: 'કૃપા કરીને નીચેના પ્રશ્નોના જવાબ આપો. તેમાં થોડો સમય જ લાગશે.',
    question: 'પ્રશ્ન',
    of: 'માંથી',
    complete: 'પૂર્ણ',
    instructionSelectAll: 'લાગુ પડે તે બધા વિકલ્પ પસંદ કરો.',
    instructionSelectOne: 'એક વિકલ્પ પસંદ કરો.',
    instructionChooseOne: 'એક પસંદ કરો.',
    instructionChooseList: 'યાદીમાંથી પસંદ કરો.',
    instructionPickDate: 'તારીખ પસંદ કરો.',
    instructionRate: 'તમારી રેટિંગ પસંદ કરો.',
    instructionTypeAnswer: 'તમારો જવાબ લખો.',
  },
};

@Component({
  selector: 'app-feedback-form-runner',
  templateUrl: './feedback-form-runner.component.html',
  styleUrls: ['./feedback-form-runner.component.scss'],
})
export class FeedbackFormRunnerComponent implements OnInit, OnDestroy {
  private readonly destroyed$ = new Subject<void>();
  formId = '';
  lang = 'English';
  private hasExplicitLangParam = false;
  availableLanguages: { code: string; englishName: string }[] = [];
  logoUrl = '';
  logoLoadFailed = false;
  fallbackLogoUrl = 'assets/images/logo.png';
  isPreviewRoute = false;
  brandingLoaded = false;

  /** Patient/visit context from query params (hospital name, date, department) */
  hospitalName = '';
  visitDate = '';
  department = '';

  /** Visit/doctor context from trigger link query params — included in submission payload */
  doctorId = '';
  doctorName = '';
  visitType = '';
  departmentId = '';

  form: FeedbackFormModel | null = null;
  fields: any[] = [];
  currentIndex = 0;
  answers: AnswerMap = {};
  isLoading = false;
  isSubmitting = false;
  submitted = false;
  errorText = '';

  /** From scheduled trigger link query param `sentId` — links submission to FeedbackSent for one-time behavior. */
  feedbackSentId: string | null = null;

  /** Hover preview for rating stars (Question 3) */
  hoverRating = 0;

  /** Normalized 1–5 rating for the current field (0 = none) */
  get ratingValue(): number {
    const id = this.currentFieldId;
    if (!id) return 0;
    const v = this.answers[id];
    if (v == null || v === '') return 0;
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.min(5, Math.max(0, Math.floor(n)));
  }

  /** Single numeric rating 1–5; re-click same value keeps selection */
  setRatingAnswer(n: number) {
    const v = Math.min(5, Math.max(1, Math.floor(Number(n))));
    this.setAnswer(this.currentFieldId, v);
  }

  /** Highlight stars 1..N while hovering (preview); otherwise show saved rating */
  isStarLit(n: number): boolean {
    const h = this.hoverRating;
    const r = this.ratingValue;
    const threshold = h > 0 ? h : r;
    return threshold >= n;
  }

  /** Native <select> (no NgModel): sync via (change) + [selected] on options — avoids NgModel sync bugs. */
  isDropdownPlaceholderSelected(): boolean {
    const id = this.currentFieldId;
    if (!id) return true;
    const v = this.answers[id];
    return v == null || v === '';
  }

  isDropdownOptionSelected(oId: string): boolean {
    const id = this.currentFieldId;
    if (!id) return false;
    const v = this.answers[id];
    if (v == null || v === '') return false;
    return this.optionIdsEqual(v, oId);
  }

  onDropdownNativeChange(event: Event) {
    const el = event.target as HTMLSelectElement | null;
    const raw = el?.value ?? '';
    const trimmed = String(raw).trim();
    this.setAnswer(this.currentFieldId, trimmed === '' ? null : trimmed);
    Promise.resolve().then(() => this.cdr.detectChanges());
  }

  onDateNativeChange(event: Event) {
    const el = event.target as HTMLInputElement | null;
    const raw = el?.value ?? '';
    this.setAnswer(this.currentFieldId, raw === '' ? '' : raw);
    Promise.resolve().then(() => this.cdr.detectChanges());
  }

  get ui(): { back: string; next: string; submit: string; submitting: string; thankYou: string; thankYouMessage: string; thankYouExtra: string; language: string; loading: string; selectOption: string; yourAnswer: string; introTitle: string; introMessage: string; question: string; of: string; complete: string; instructionSelectAll: string; instructionSelectOne: string; instructionChooseOne: string; instructionChooseList: string; instructionPickDate: string; instructionRate: string; instructionTypeAnswer: string } {
    const code = this.langCode;
    return UI_LABELS[code] || UI_LABELS['en'];
  }

  /**
   * Global translation helper for template usage.
   * Uses ResourceTranslationService for keys like "Common.FooterLeftTag".
   */
  tp(key: string, fallback: string): string {
    try {
      const v = (this.translationService as any)?.translate?.(key);
      if (typeof v === 'string' && v.trim() && v.trim() !== key.trim()) return v.trim();
    } catch { }
    return fallback;
  }

  get showIntro(): boolean {
    // Preview: show branded intro only on step 1 so later questions (radio, etc.) match patient flow layout.
    return (
      this.isPreviewRoute &&
      !this.submitted &&
      this.brandingLoaded &&
      this.currentIndex === 0
    );
  }

  get langCode(): string {
    const l = this.lang.toLowerCase();
    if (l.startsWith('hindi') || l === 'hi' || l === 'hn') return 'hi';
    if (l.startsWith('gujarati') || l === 'gu' || l === 'gj') return 'gu';
    return 'en';
  }

  get displayHospitalName(): string {
    if (this.hospitalName && this.hospitalName.trim()) return this.hospitalName.trim();
    const header = this.getStorageValue('pageHeader');
    if (header && header.trim()) return header.trim();
    return 'Hospital';
  }

  get displayFormTitle(): string {
    return (this.form?.formName || this.form?.name || 'Feedback Form').toString();
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    @Inject(FeedbackFormService) private feedbackFormService: FeedbackFormService,
    private translationService: ResourceTranslationService,
    private feedbackService: FeedbackService,
    private sharedService: PrmSharedService,
    private commonMethod: CommonMethod,
    private cdr: ChangeDetectorRef
  ) {}

  private isEmptyGuid(s: string): boolean {
    return /^0{8}-0{4}-0{4}-0{4}-0{12}$/i.test(String(s || '').trim());
  }

  private getFieldId(f: any): string {
    // Prefer real ids; skip empty GUID so we don't key every new field the same.
    const tryCandidate = (v: any): string | null => {
      if (v === null || v === undefined) return null;
      const s = String(v).trim();
      if (!s.length) return null;
      if (this.isValidGuidString(s) && this.isEmptyGuid(s)) return null;
      return s;
    };
    const ordered = [
      tryCandidate(f?.id),
      tryCandidate(f?.fieldId),
      tryCandidate(f?._fieldId),
      tryCandidate(f?.sequenceNo),
      tryCandidate(f?.fieldLabel),
      tryCandidate(f?.question),
    ].filter((x): x is string => x != null && x.length > 0);
    return ordered.length ? ordered[0] : '';
  }

  /** Aligns API/builder field type strings with template + validation branches. */
  normalizeFieldType(f: any): string {
    if (!f) return '';
    const raw = String(f.fieldType || f.type || '')
      .toLowerCase()
      .trim();
    // Strip spaces, slashes, underscores so "Yes/No" -> yesno, "Multiple Choice" -> multiplechoice
    const compact = raw.replace(/[^a-z0-9]/g, '');
    if (compact === 'multiplechoice' || compact === 'multichoice') {
      return 'multiple choice';
    }
    if (compact === 'yesno' || compact === 'boolean') return 'yes/no';
    if (compact === 'radiobutton' || compact === 'radio') return 'radio';
    if (compact === 'dropdown' || compact === 'select') return 'dropdown';
    if (compact === 'nps' || compact === 'netpromoterscore') return 'nps';
    return raw;
  }

  /**
   * Set answer using immutable update to ensure Angular refreshes bindings
   * (helps when option ids/values change across steps).
   */
  setAnswer(fieldId: string, value: any) {
    // Keep all string values normalized (trim + empty->null) to ensure
    // dropdown/checkbox bindings match the option ids exactly.
    const normalized =
      typeof value === 'string' ? (value.trim() === '' ? null : value.trim()) : value;
    this.answers = { ...this.answers, [fieldId]: normalized };
  }

  ngOnInit() {
    this.availableLanguages = ((this.translationService as any)?.languages || []).map((l: any) => ({
      code: l.code ?? l.languageCode ?? '',
      englishName: l.englishName ?? l.name ?? l.code ?? '',
    }));

    // More robust preview-route detection:
    // - Prefer routeConfig path (reliable)
    // - Fallback to router.url substring matching (handles edge prefixes)
    const routePath = (this.route.snapshot.routeConfig?.path || '').toLowerCase();
    const url = (this.router.url || '').toLowerCase();
    this.isPreviewRoute =
      routePath.includes('form-builder/preview') ||
      routePath.includes('preview') ||
      routePath.includes('feedback-form') ||
      url.includes('form-builder/preview') ||
      url.includes('form-builder-preview') ||
      url.includes('/feedback-form/') ||
      url.includes('preview/form-builder');
    const qp = this.route.snapshot.queryParamMap;
    const sentIdRaw = qp.get('sentId') || qp.get('sentid');
    this.feedbackSentId =
      sentIdRaw && this.isValidGuidString(sentIdRaw) && !this.isEmptyGuid(sentIdRaw) ? sentIdRaw.trim() : null;
    this.hospitalName = qp.get('hospital') || qp.get('hospitalName') || '';
    this.visitDate = qp.get('date') || qp.get('visitDate') || '';
    this.department = qp.get('department') || qp.get('dept') || '';
    this.doctorId = qp.get('doctorId') || qp.get('doctor_id') || '';
    this.doctorName = qp.get('doctorName') || qp.get('doctor') || '';
    this.visitType = qp.get('visitType') || qp.get('visit_type') || '';
    this.departmentId = qp.get('departmentId') || qp.get('department_id') || '';
    this.logoUrl = qp.get('logo') || qp.get('logoUrl') || this.getStorageValue('hospitalLogo') || this.getStorageValue('logo') || '';

    const langParam = qp.get('lang');
    if (langParam) {
      this.hasExplicitLangParam = true;
      const found = this.availableLanguages.find(
        (l) =>
          (l.code || '').toLowerCase() === langParam.toLowerCase() ||
          (l.englishName || '').toLowerCase() === langParam.toLowerCase()
      );
      if (found) this.lang = found.englishName || found.code;
      else this.setLangFromCode(langParam);
    } else {
      const current = (this.translationService as any)?.currentLanguage;
      if (current) this.lang = current;
      else this.setLangFromBrowser();
    }

    this.loadTenantFacilityBranding();

    // `snapshot` only reflects the first activation; subscribe so Preview/Edit navigation
    // between forms reloads the correct definition when this component instance is reused.
    this.route.paramMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe((pm) => {
        const next = String(pm.get('formId') || '').trim();
        this.formId = next;
        this.loadForm();
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private loadTenantFacilityBranding() {
    const facilityId = this.getFacilityIdForBranding();
    if (!facilityId) {
      // No branding call possible, allow intro to show with current fallback values.
      // Still try to set hospitalName from decoded token (if present).
      const decoded = this.tryDecodeAccessToken();
      const maybeName =
        decoded?.facilityName ||
        decoded?.FacilityName ||
        decoded?.facilityShortName ||
        decoded?.FacilityShortName ||
        '';
      if (typeof maybeName === 'string' && maybeName.trim()) this.hospitalName = maybeName.trim();

      setTimeout(() => (this.brandingLoaded = true));
      return;
    }

    // Always prefer facility API values over query/local storage fallbacks.
    this.sharedService
      .getfacilitylist(
        `id eq ${String(facilityId).trim()}`,
        'id,name,displayName,facilityShortName,facilityLogo,base64LogoString,logoName'
      )
      .then(
        (response: any) => {
          const row = response?.value?.[0];
          if (!row) return;
          this.hospitalName = row.displayName || row.name || row.facilityShortName || this.hospitalName;
          const fromApiLogo = row.facilityLogo || row.base64LogoString || row.logoName || '';
          const resolved = this.resolveLogoUrl(fromApiLogo);
          this.logoLoadFailed = false;
          // If facility logo is missing/invalid, use SoftClinic GenX default logo
          this.logoUrl = resolved ? resolved : this.fallbackLogoUrl;

          setTimeout(() => (this.brandingLoaded = true));
        },
        () => {
          // Keep existing fallback values if API call fails.
          if (!this.logoUrl) this.logoUrl = this.fallbackLogoUrl;
          setTimeout(() => (this.brandingLoaded = true));
        }
      );
  }

  private getFacilityIdForBranding(): string {
    const candidates = [
      this.commonMethod?.getTokenValue?.('FacilityId'),
      this.commonMethod?.getTokenValue?.('facilityId'),
      this.commonMethod?.getTokenValue?.('facility_id'),
    ].filter((x: any) => x !== null && x !== undefined && String(x).trim().length > 0);

    if (candidates.length) return String(candidates[0]).trim();

    const decoded = this.tryDecodeAccessToken();
    if (!decoded) return '';

    const decodedCandidates = [
      decoded?.facilityId,
      decoded?.FacilityId,
      decoded?.facilityID,
      decoded?.facility_id,
    ].filter((x: any) => x !== null && x !== undefined && String(x).trim().length > 0);

    return decodedCandidates.length ? String(decodedCandidates[0]).trim() : '';
  }

  private tryDecodeAccessToken(): any {
    try {
      const token = localStorage?.getItem?.('access_token');
      if (!token) return null;
      return jwt_decode(token);
    } catch {
      return null;
    }
  }

  onLogoError() {
    // If even the fallback/broker logo fails to load, show placeholder instead of hiding the area.
    this.logoLoadFailed = true;
    this.logoUrl = '';
  }

  private resolveLogoUrl(raw: any): string {
    const value = (raw || '').toString().trim();
    if (!value) return '';
    if (value.startsWith('data:image')) return value;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    if (value.startsWith('/')) return value;
    // Some environments return bare base64 content.
    const looksLikeBase64 = /^[A-Za-z0-9+/=\r\n]+$/.test(value) && value.length > 100;
    if (looksLikeBase64) return `data:image/png;base64,${value}`;
    return value;
  }

  private getStorageValue(key: string): string {
    try {
      if (typeof localStorage === 'undefined') return '';
      return localStorage.getItem(key) || '';
    } catch {
      return '';
    }
  }

  private setLangFromCode(code: string) {
    const c = (code || '').toLowerCase().slice(0, 2);
    if (c === 'hi' || c === 'hn') this.lang = 'Hindi';
    else if (c === 'gu' || c === 'gj') this.lang = 'Gujarati';
    else this.lang = 'English';
  }

  private setLangFromBrowser() {
    if (typeof navigator === 'undefined' || !navigator.language) return;
    const locale = (navigator.language || (navigator as any).userLanguage || '').toLowerCase();
    if (locale.startsWith('hi')) this.lang = 'Hindi';
    else if (locale.startsWith('gu')) this.lang = 'Gujarati';
    // else keep English
  }

  private loadForm() {
    if (!this.formId) return;
    this.isLoading = true;
    this.feedbackFormService.getFeedbackForm(this.formId).then(
      (data) => {
        this.form = data;
        // If URL doesn't force a language, preview should follow saved form language.
        if (!this.hasExplicitLangParam) {
          this.setLangFromCode((data as any)?.language || 'en');
        }
        const raw = (data as any)?.fields || (data as any)?.questions || [];
        this.fields = Array.isArray(raw) ? raw : [];
        const nextAnswers: AnswerMap = {};
        this.fields.forEach((f: any) => {
          const id = this.getFieldId(f);
          if (id) nextAnswers[id] = this.defaultValueForField(f);
        });
        this.answers = nextAnswers;
        this.isLoading = false;
      },
      () => {
        this.form = null;
        this.fields = [];
        this.isLoading = false;
      }
    );
  }

  get progressPercent(): number {
    if (!this.fields.length) return 0;
    return Math.round(((this.currentIndex + 1) / this.fields.length) * 100);
  }

  get currentField(): any {
    return this.fields[this.currentIndex] || null;
  }

  get currentFieldTypeNormalized(): string {
    return this.normalizeFieldType(this.currentField);
  }

  get currentFieldId(): string {
    const f = this.currentField;
    return f ? this.getFieldId(f) : '';
  }

  get currentLabel(): string {
    const f = this.currentField;
    if (!f) return '';
    // Prefer fieldLabel/question; fallback to type
    return (f.fieldLabel || f.question || f.type || '').toString();
  }

  get simplifiedCurrentLabel(): string {
    const label = this.currentLabel || '';
    const l = label.toLowerCase().trim();

    // SoftClinic GenX UX: simpler wording for common “Please select …” questions.
    if (l.startsWith('please select the department') && l.includes('visit')) {
      return 'Which department did you visit?';
    }

    if (l.startsWith('please select the services') && l.includes('visit')) {
      return 'Which services did you avail during your visit?';
    }

    // No change for other question types.
    return label;
  }

  getFieldTypeChip(field: any): string {
    const raw = String(field?.fieldType || field?.type || '').trim();
    if (!raw) return 'Response';
    // Normalize common names to a short readable chip.
    const t = raw.toLowerCase();
    if (t === 'yes/no' || t === 'yesno') return 'Yes / No';
    if (t === 'multiple choice') return 'Multiple Choice';
    if (t === 'text') return 'Text';
    if (t === 'textarea') return 'Textarea';
    // Default: capitalize first letter.
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  getFieldInstruction(field: any): string {
    const t = this.normalizeFieldType(field);
    if (!t) return '';
    if (t === 'checkbox') return this.ui.instructionSelectAll;
    if (t === 'radio' || t === 'multiple choice') return this.ui.instructionSelectOne;
    if (t === 'yes/no' || t === 'yesno') return this.ui.instructionChooseOne;
    if (t === 'dropdown' || t === 'select') return this.ui.instructionChooseList;
    if (t === 'date') return this.ui.instructionPickDate;
    if (t === 'rating') return this.ui.instructionRate;
    if (t === 'nps') return 'Select a score from 0 (Not at all likely) to 10 (Extremely likely).';
    return this.ui.instructionTypeAnswer;
  }

  getRatingTooltip(n: number): string {
    // Keep tooltips simple in patient fill mode.
    switch (n) {
      case 5:
        return 'Excellent';
      case 4:
        return 'Good';
      case 3:
        return 'Average';
      case 2:
        return 'Poor';
      case 1:
        return 'Very poor';
      default:
        return 'Rating';
    }
  }

  getDropdownPlaceholder(): string {
    const q = (this.currentLabel || '').toLowerCase();
    const isDepartment = q.includes('department') || q.includes('dept');
    if (isDepartment) {
      // Basic multilingual-friendly defaults.
      if (this.langCode === 'hi') return 'Select your department';
      if (this.langCode === 'gu') return 'Select your department';
      return 'Select your department';
    }
    return this.ui.selectOption;
  }

  get optionsForCurrent(): { id: string; text: string }[] {
    const f = this.currentField;
    const raw = (f?.options || []) as any[];
    return (Array.isArray(raw) ? raw : []).map((o, index) => {
      const text = String(o.optionText || o.text || '').trim();
      // Normalize IDs to avoid "UI not selecting" issues caused by whitespace/type mismatches.
      const rawId =
        o?.id ?? o?._optionId ?? o?.optionId ?? o?.value ?? o?.sequenceNo ?? text ?? `opt-${index + 1}`;
      return { id: String(rawId).trim(), text: String(text) };
    });
  }

  defaultValueForField(f: any) {
    const type = this.normalizeFieldType(f);
    if (type === 'checkbox') return [];
    if (['rating', 'nps', 'yes/no', 'yesno', 'radio', 'multiple choice', 'dropdown', 'select'].includes(type)) return null;
    if (type === 'date') return '';
    return ''; // textarea / text
  }

  isRequired(f: any): boolean {
    return f?.isRequired === true || f?.required === true;
  }

  canGoNext(): boolean {
    const f = this.currentField;
    if (!f) return false;
    const id = this.currentFieldId;
    const val = this.answers[id];
    if (!this.isRequired(f)) return true;
    const type = this.normalizeFieldType(f);
    if (type === 'checkbox') return this.getCheckboxValues(id).length > 0;
    if (type === 'rating' || type === 'nps') return val != null && val !== '' && Number.isFinite(Number(val));
    if (['radio', 'multiple choice', 'dropdown', 'select', 'yes/no', 'yesno'].includes(type)) {
      return val != null && val !== '';
    }
    return String(val || '').trim().length > 0;
  }

  trackByOptionId = (_index: number, o: { id: string; text: string }) => String(o.id);

  toggleCheckbox(fieldId: string, optionId: string) {
    const key = String(optionId || '').trim();
    const arr = [...this.getCheckboxValues(fieldId)];
    const idx = arr.findIndex((x) => this.optionIdsEqual(x, key));
    if (idx === -1) arr.push(key);
    else arr.splice(idx, 1);
    this.setAnswer(fieldId, arr);
  }

  /** Normalized id list for the checkbox field (array, comma-string, or legacy shapes). */
  private getCheckboxValues(fieldId: string): string[] {
    const v = this.answers[fieldId];
    if (v == null || v === '') return [];
    if (Array.isArray(v)) {
      return v.map((x: any) => String(x).trim()).filter((s: string) => s.length > 0);
    }
    if (typeof v === 'string') {
      return v
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }
    return [String(v).trim()].filter((s) => s.length > 0);
  }

  /** Compare option id to stored values (normalize string/number from API). */
  isCheckboxChecked(optionId: string): boolean {
    const fid = this.currentFieldId;
    if (!fid) return false;
    const arr = this.getCheckboxValues(fid);
    if (arr.length === 0) return false;
    return arr.some((x) => this.optionIdsEqual(x, optionId));
  }

  private optionIdsEqual(stored: any, optionId: string): boolean {
    const a = String(stored ?? '').trim();
    const b = String(optionId ?? '').trim();
    if (a === b) return true;
    if (this.isValidGuidString(a) && this.isValidGuidString(b) && a.toLowerCase() === b.toLowerCase()) {
      return true;
    }
    if (!this.isValidGuidString(a) && !this.isValidGuidString(b) && a.toLowerCase() === b.toLowerCase()) {
      return true;
    }
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na === nb) return true;
    return false;
  }

  /**
   * Checkbox bound with ngModel boolean (not [checked]+change) so the view stays in sync
   * when navigating steps and when stored ids are string/number/comma-separated.
   */
  onCheckboxNgModelChange(optionId: string, checked: boolean) {
    const fieldId = this.currentFieldId;
    if (!fieldId) return;
    const key = String(optionId ?? '').trim();
    const arr = [...this.getCheckboxValues(fieldId)];
    const idx = arr.findIndex((x) => this.optionIdsEqual(x, key));
    if (checked) {
      if (idx === -1) arr.push(key);
    } else {
      if (idx !== -1) arr.splice(idx, 1);
    }
    this.setAnswer(fieldId, arr);
  }

  /** Single-select (radio / multiple choice): use same id matching as checkbox (GUID string vs number). */
  isSingleChoiceSelected(optionId: string): boolean {
    const fid = this.currentFieldId;
    if (!fid) return false;
    return this.optionIdsEqual(this.answers[fid], optionId);
  }

  /**
   * Native radio change — avoids click/preventDefault fighting [checked] bindings.
   * Standard radios do not toggle off; optional fields can be cleared from builder UX if needed.
   */
  onSingleChoiceChange(optionId: string) {
    const fieldId = this.currentFieldId;
    if (!fieldId) return;
    const key = String(optionId ?? '').trim();
    this.setAnswer(fieldId, key);
    this.cdr.markForCheck();
    Promise.resolve().then(() => this.cdr.detectChanges());
  }

  /** Keyboard support for star rating (radiogroup) */
  onRatingKeydown(event: KeyboardEvent, n: number) {
    if (event.key === 'ArrowRight' && n < 5) {
      this.setRatingAnswer(n + 1);
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && n > 1) {
      this.setRatingAnswer(n - 1);
      event.preventDefault();
    } else if (event.key === 'Home') {
      this.setRatingAnswer(1);
      event.preventDefault();
    } else if (event.key === 'End') {
      this.setRatingAnswer(5);
      event.preventDefault();
    }
  }

  goBack() {
    this.errorText = '';
    this.hoverRating = 0;
    if (this.currentIndex > 0) this.currentIndex--;
  }

  onBackClick() {
    this.errorText = '';
    if (this.isPreviewRoute && this.currentIndex === 0) {
      this.backToFormList();
      return;
    }
    this.goBack();
  }

  goNext() {
    this.errorText = '';
    this.hoverRating = 0;
    if (this.currentIndex < this.fields.length - 1 && this.canGoNext()) {
      this.currentIndex++;
    }
  }

  /**
   * Backend BaseDtoValidator limits Code and Name to 50 chars and requires both unique (tenant-scoped).
   */
  private buildFeedbackResponseCode(): string {
    const base = `FR${Date.now()}`;
    return base.length <= 50 ? base : base.slice(0, 50);
  }

  private buildFeedbackResponseName(): string {
    const base = `Feedback ${Date.now()}`;
    return base.length <= 50 ? base : base.slice(0, 50);
  }

  private isValidGuidString(s: string): boolean {
    return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
      String(s || '').trim()
    );
  }

  /** Real DB field id for API payloads (FeedbackFormFieldId must be a GUID). */
  private getFeedbackFormFieldGuidForSubmit(f: any): string | null {
    const candidates = [f?.id, f?.fieldId, f?.feedbackFormFieldId]
      .filter((x: any) => x !== null && x !== undefined)
      .map((x: any) => String(x).trim())
      .filter((s: string) => s.length > 0);
    for (const c of candidates) {
      if (this.isValidGuidString(c) && !this.isEmptyGuid(c)) return c;
    }
    return null;
  }

  submitForm() {
    this.errorText = '';
    if (!this.fields.length) return;
    // Basic required check on all
    for (let i = 0; i < this.fields.length; i++) {
      const f = this.fields[i];
      if (!this.isRequired(f)) continue;
      const id = this.getFieldId(f);
      if (!id) continue;
      const val = this.answers[id];
      const type = this.normalizeFieldType(f);
      const empty =
        type === 'checkbox'
          ? this.getCheckboxValues(id).length === 0
          : type === 'rating' || type === 'nps'
            ? val == null || val === '' || !Number.isFinite(Number(val))
            : val == null || String(val).trim() === '';
      if (empty) {
        this.hoverRating = 0;
        this.currentIndex = i;
        return;
      }
    }
    this.isSubmitting = true;
    // Map runner answers -> backend FeedbackResponseDto shape
    // Backend expects: FeedbackFormId + Details[].FeedbackFormFieldId + AnswerText (and validates field id)
    const details = (this.fields || [])
      .map((f: any) => {
        const feedbackFormFieldId = this.getFeedbackFormFieldGuidForSubmit(f);
        if (!feedbackFormFieldId) return null;
        const storageKey = this.getFieldId(f);
        const value = this.answers[storageKey];
        const text = Array.isArray(value) ? (value as any[]).join(',') : (value == null ? '' : String(value));
        const type = this.normalizeFieldType(f);
        const isRating = type === 'rating';
        const isNps = type === 'nps';
        const answerValue = (isRating || isNps) && value != null && value !== '' ? String(value) : null;
        return {
          feedbackFormFieldId,
          answerText: text,
          answerValue,
          ...(isNps ? { isNpsField: true } : {}),
        };
      })
      .filter((d): d is { feedbackFormFieldId: string; answerText: string; answerValue: string | null } => d != null);
    const payload: any = {
      name: this.buildFeedbackResponseName(),
      code: this.buildFeedbackResponseCode(),
      feedbackFormId: this.formId,
      status: 'Active',
      responseStatus: 'SUBMITTED',
      channel: 'Link',
      patientName: '',
      details,
    };
    if (this.feedbackSentId) {
      payload.feedbackSentId = this.feedbackSentId;
    }
    if (this.doctorId) payload.doctorId = this.doctorId;
    if (this.doctorName) payload.doctorName = this.doctorName;
    if (this.visitType) payload.visitType = this.visitType;
    if (this.departmentId) payload.departmentId = this.departmentId;
    this.feedbackService.submitFeedbackResponse(payload).then(
      () => {
        this.isSubmitting = false;
        this.errorText = '';
        this.submitted = true;
      },
      (err) => {
        this.isSubmitting = false;
        const raw =
          (err?.error?.message || err?.message) ||
          'Failed to submit feedback. Please try again.';
        this.errorText =
          typeof raw === 'string' && raw.startsWith('Common.') ? this.tp(raw, raw) : raw;
      }
    );
  }

  backToFormList() {
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'form-builder']);
  }
}

