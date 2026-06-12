import { AfterViewInit, Component, Inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpHeaders } from '@angular/common/http';
import { FeedbackService } from '../../services/feedback.service';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { FeedbackFormModel } from '../../models/feedback-form.model';
import { CommonMethod, Filter, TableActionColumn, TableComponent } from 'pck-general-components';
import { TriggerEventModel } from '../../models/feedback.model';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import {
  NotificationChannelSettingDataService,
  NotificationChannelSettingCategory,
} from '../../services/notification-channel-setting-data.service';
import Swal from 'sweetalert2';
import { FormControl, FormGroup } from '@angular/forms';
import { PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE } from '../../patient-relationship-management-route';

@Component({
  selector: 'app-trigger-event',
  templateUrl: './trigger-event.component.html',
  styleUrls: ['./trigger-event.component.scss'],
})
export class TriggerEventComponent implements OnInit, AfterViewInit {
  @ViewChild('triggerTable', { static: false })
  private tableComponent!: TableComponent;

  @ViewChild('createEditForm', { static: true })
  private modalContent!: TemplateRef<any>;

  private modalReference?: NgbModalRef;
  modalMode: 'add' | 'edit' = 'add';

  triggerList: TriggerEventModel[] = [];
  feedbackForms: FeedbackFormModel[] = [];
  feedbackFormOptions: Array<{ id: string; displayName: string }> = [];
  pageMode: 'list' | 'create' | 'edit' = 'list';
  editId = '';
  formSubmitted = false;
  /** Popup form (UI must match other master pages using gc-mat-* components) */
  pageFormGroup = new FormGroup({
    TriggerEventHeader: new FormControl(''),
    DelayMinutes: new FormControl(''),
    FeedbackFormId: new FormControl(''),
    Status: new FormControl('Active'),
    Category: new FormControl(''),
    SubCategory: new FormControl(''),
    WhatsApp: new FormControl(false),
    Sms: new FormControl(false),
    Email: new FormControl(false),
  });
  gridFilterForm = new FormGroup({
    Status: new FormControl(''),
  });

  formName = '';
  formDelay: number = null;
  formFormId = '';
  formWhatsapp = false;
  formSms = false;
  formEmail = false;
  formStatus = 'ACTIVE';
  formCategory = '';
  formSubCategory = '';

  // Add-row state
  showAddRow = false;
  addName = '';
  addDelay: number = null;
  addFormId = '';
  addWhatsapp = false;
  addSms = false;
  addEmail = false;
  addSubmitted = false;
  addCategory = '';
  addSubCategory = '';

  /** Category → SubCategory map from Notification Channel Setting (notificationChannelSetting.json) */
  categoryMap: NotificationChannelSettingCategory[] = [];
  categoryOptions: Array<{ id: string; displayName: string }> = [];
  subCategoryOptions: Array<{ id: string; displayName: string }> = [];

  get categories(): string[] {
    return this.categoryMap.map(c => c.category);
  }

  getSubCategories(category: string): string[] {
    const found = this.categoryMap.find(c => c.category === category);
    return found ? found.subCategories : [];
  }

  constructor(
    private feedbackService: FeedbackService,
    @Inject(FeedbackFormService) private feedbackFormService: FeedbackFormService,
    private notificationChannelSettingData: NotificationChannelSettingDataService,
    private commonMethod: CommonMethod,
    private router: Router,
    private route: ActivatedRoute
  ) { }


  actionColumns: TableActionColumn[] = [
    {
      icon: 'edit',
      title: 'Edit',
      click: (row: any) => this.navigateToEdit(row?.id),
      checkActionEnabled: false,
      enabled: () => true,
    },

  ];
  statusOptions = [
    { id: 'Active', displayName: 'Active' },
    { id: 'Inactive', displayName: 'Inactive' },
  ];
  statusFilterOptions = [
    { id: '', displayName: 'All' },
    { id: 'Active', displayName: 'Active' },
    { id: 'Inactive', displayName: 'Inactive' },
  ];

  ngOnInit() {
    this.pageMode = (this.route.snapshot.data?.['mode'] || 'list') as 'list' | 'create' | 'edit';

    // Precompute SubCategory options from Category control.
    // This avoids calling functions inside the template while gc-mat-select popup is open.
    this.pageFormGroup.controls['Category'].valueChanges.subscribe((catValue: any) => {
      const cat = (catValue ?? '').toString();
      this.subCategoryOptions = this.getSubCategories(cat).map((s) => ({ id: s, displayName: s }));

      const currentSub = (this.pageFormGroup.controls['SubCategory'].value ?? '').toString();
      const stillValid = this.subCategoryOptions.some((o) => o.id === currentSub);
      if (!stillValid) {
        this.pageFormGroup.controls['SubCategory'].setValue('', { emitEvent: false });
      }
    });

    Promise.all([
      this.loadFeedbackForms(),
      this.loadCategorySubCategoryFromNotificationSetting(),
      this.loadTriggers(),
    ]).then(() => {
      if (this.pageMode === 'list') return;

      if (this.pageMode === 'create') {
        this.modalMode = 'add';
        this.resetPageForm();
        this.openModal();
        return;
      }

      this.modalMode = 'edit';
      this.editId = this.route.snapshot.paramMap.get('id') || '';
      if (!this.editId) {
        this.navigateToList();
        return;
      }
      this.loadEditForm(this.editId).then(() => this.openModal()).catch(() => this.navigateToList());
    });
  }

  ngAfterViewInit(): void {
    try {
      this.tableComponent?.bind((filter) => this.fetchTableRows(filter));
      this.refreshTables();
    } catch {
      // ignore
    }
  }

  private refreshTables() {
    try {
      this.tableComponent?.refresh();
    } catch { }
  }

  private fetchTableRows(filter: Filter): Promise<any> {
    const selectedStatus = this.getNormalizedStatusFilter(this.gridFilterForm.controls['Status'].value);
    const filteredRows = (this.triggerList || []).filter((item) => {
      if (!selectedStatus) return true;
      return this.getStatus(item) === selectedStatus;
    });

    const page = filter?.page ?? 1;
    const perPage = filter?.perPage ?? 10;
    const start = (page - 1) * perPage;

    const totalCount = filteredRows.length;
    const pageItems = filteredRows.slice(start, start + perPage).map((item: any) => {
      const ch = this.parseChannels(item.communicationChannel || '');
      return {
        ...item,
        formNameDisplay: this.getFormName(item.feedbackFormId),
        delayDisplay: item.delayMinutes != null ? item.delayMinutes : '—',
        categoryDisplay: item.category || this.getCategory(item),
        subCategoryDisplay: item.subCategory || this.getSubCategory(item),
        // Keep values consistent with your "true/false" grid requirement
        whatsappDisplay: ch.whatsapp ? 'true' : 'false',
        smsDisplay: ch.sms ? 'true' : 'false',
        emailDisplay: ch.email ? 'true' : 'false',
        statusDisplay: this.getStatus(item),
      };
    });

    return Promise.resolve({
      body: pageItems,
      headers: new HttpHeaders({ TotalCount: String(totalCount) }),
    });
  }

  onGridStatusFilterSelected(value: any) {
    this.gridFilterForm.controls['Status'].setValue(this.getNormalizedStatusFilter(value), { emitEvent: false });
    this.refreshTables();
  }

  onFilterSelect(event: any) {
    const column = (event?.columnName || '').toString();
    if (column !== 'statusDisplay' && column !== 'status') return;

    const selected = event?.selected;
    const selectedValue = selected?.name ?? selected?.displayName ?? selected?.id ?? '';
    this.gridFilterForm.controls['Status'].setValue(this.getNormalizedStatusFilter(selectedValue), { emitEvent: false });
    this.refreshTables();
  }

  clearGridFilters() {
    this.gridFilterForm.controls['Status'].setValue('', { emitEvent: false });
    this.refreshTables();
  }

  get isListMode(): boolean { return this.pageMode === 'list'; }
  get isCreateMode(): boolean { return this.pageMode === 'create'; }
  get isEditMode(): boolean { return this.modalMode === 'edit'; }

  navigateToCreate() {
    this.modalMode = 'add';
    this.resetPageForm();
    this.openModal();
  }

  navigateToEdit(id: string) {
    if (!id) return;
    this.modalMode = 'edit';
    this.editId = id;
    this.loadEditForm(id).then(() => this.openModal()).catch((err) => {
      Swal.fire('Error', err?.error?.message || err?.error || 'Failed to load data.', 'error');
    });
  }

  navigateToList() {
    this.router.navigate(['/', PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE, 'trigger-event']);
  }

  closeModal(reloadList: boolean = true) {
    if (this.pageMode === 'list') {
      try {
        this.modalReference?.close();
      } catch { }
      if (reloadList) {
        this.loadTriggers().then(() => this.refreshTables());
      }
      return;
    }
    this.navigateToList();
  }

  private openModal() {
    // Prevent multiple opens when route mode reloads quickly
    if (this.modalReference) return;

    this.modalReference = this.commonMethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      'lg',
      'modal-fullscreen appointment-custom'
    );

    this.modalReference.result.finally(() => {
      this.modalReference = undefined;
    });
  }

  private resetPageForm() {
    this.formSubmitted = false;
    this.formName = '';
    this.formDelay = null;
    this.formFormId = '';
    this.formWhatsapp = false;
    this.formSms = false;
    this.formEmail = false;
    this.formStatus = 'ACTIVE';
    this.formCategory = '';
    this.formSubCategory = '';

    this.pageFormGroup.controls['TriggerEventHeader'].setValue('');
    this.pageFormGroup.controls['DelayMinutes'].setValue('');
    this.pageFormGroup.controls['FeedbackFormId'].setValue('');
    this.pageFormGroup.controls['Status'].setValue('ACTIVE');
    this.pageFormGroup.controls['Category'].setValue('');
    this.pageFormGroup.controls['SubCategory'].setValue('');
    this.subCategoryOptions = [];
    this.pageFormGroup.controls['WhatsApp'].setValue(false);
    this.pageFormGroup.controls['Sms'].setValue(false);
    this.pageFormGroup.controls['Email'].setValue(false);
  }

  private loadEditForm(id: string): Promise<void> {
    return this.feedbackService.getTriggerEventById(id).then((item: any) => {
      const ch = this.parseChannels(item?.communicationChannel || '');
      this.formSubmitted = false;
      this.formName = String(item?.name || '');
      this.formDelay = item?.delayMinutes ?? item?.DelayMinutes ?? null;
      const et = (item as any)?.executeTimingType ?? (item as any)?.ExecuteTimingType;
      const ev = (item as any)?.executeDurationValue ?? (item as any)?.ExecuteDurationValue;
      const eu = (item as any)?.executeDurationUnit ?? (item as any)?.ExecuteDurationUnit;
      if ((et === 'Immediate' || et === 'immediate') && (this.formDelay == null || this.formDelay === undefined)) {
        this.formDelay = 0;
      } else if (ev != null && (eu === 'Minutes' || eu === 'minutes')) {
        this.formDelay = Number(ev);
      }
      this.formFormId = item?.feedbackFormId || '';
      this.formWhatsapp = ch.whatsapp;
      this.formSms = ch.sms;
      this.formEmail = ch.email;
      this.formStatus = this.getStatus(item) === 'Active' ? 'ACTIVE' : 'INACTIVE';
      this.formCategory = this.getCategory(item);
      this.formSubCategory = this.getSubCategory(item);

      this.pageFormGroup.controls['TriggerEventHeader'].setValue(this.formName);
      this.pageFormGroup.controls['DelayMinutes'].setValue(this.formDelay != null ? String(this.formDelay) : '');
      this.pageFormGroup.controls['FeedbackFormId'].setValue(this.formFormId);
      this.pageFormGroup.controls['Status'].setValue(this.formStatus);
      this.pageFormGroup.controls['WhatsApp'].setValue(!!this.formWhatsapp);
      this.pageFormGroup.controls['Sms'].setValue(!!this.formSms);
      this.pageFormGroup.controls['Email'].setValue(!!this.formEmail);
      this.pageFormGroup.controls['Category'].setValue(this.formCategory);
      this.pageFormGroup.controls['SubCategory'].setValue(this.formSubCategory);
    });
  }

  savePageForm() {
    this.formSubmitted = true;
    const name = String(this.pageFormGroup.controls['TriggerEventHeader'].value || '').trim();
    if (!name) return;

    // Validate: at least one communication channel must be selected, otherwise the
    // trigger event will never fire and patients will receive no notification.
    const hasWhatsApp = !!this.pageFormGroup.controls['WhatsApp'].value;
    const hasSms = !!this.pageFormGroup.controls['Sms'].value;
    const hasEmail = !!this.pageFormGroup.controls['Email'].value;
    if (!hasWhatsApp && !hasSms && !hasEmail) {
      Swal.fire('Validation', 'Please select at least one communication channel (WhatsApp, SMS, or Email) so the trigger can send notifications.', 'warning');
      return;
    }

    const delayRaw = this.pageFormGroup.controls['DelayMinutes'].value;
    const delayMinutes =
      delayRaw != null && String(delayRaw).trim() !== '' ? Number(delayRaw) : null;

    let executeTimingType = 'After';
    let executeDurationValue: number | null = null;
    let executeDurationUnit: string | null = null;
    if (delayMinutes != null && !Number.isNaN(delayMinutes) && delayMinutes === 0) {
      executeTimingType = 'Immediate';
    } else if (delayMinutes != null && !Number.isNaN(delayMinutes) && delayMinutes > 0) {
      executeDurationValue = delayMinutes;
      executeDurationUnit = 'Minutes';
    }

    const payload: any = {
      name,
      code: name,
      eventCode: name,
      feedbackFormId: this.pageFormGroup.controls['FeedbackFormId'].value || null,
      communicationChannel: this.buildChannel(
        !!this.pageFormGroup.controls['WhatsApp'].value,
        !!this.pageFormGroup.controls['Sms'].value,
        !!this.pageFormGroup.controls['Email'].value
      ),
      delayMinutes,
      executeTimingType,
      executeDurationValue,
      executeDurationUnit,
      status: this.getNormalizedStatus(this.pageFormGroup.controls['Status'].value),
      description: '',
      isActive: this.getNormalizedStatus(this.pageFormGroup.controls['Status'].value) === 'Active',
      category: this.pageFormGroup.controls['Category'].value || null,
      subCategory: this.pageFormGroup.controls['SubCategory'].value || null,
    };

    if (this.isEditMode) {
      payload.id = this.editId;
      this.feedbackService.updateTriggerEvent(this.editId, payload).then(
        () => this.closeModal(true),
        (err) => Swal.fire('Error', err?.error?.message || err?.error || 'Failed to save.', 'error')
      );
      return;
    }

    this.feedbackService.createTriggerEvent(payload).then(
      () => this.closeModal(true),
      (err) => Swal.fire('Error', err?.error?.message || err?.error || 'Failed to create.', 'error')
    );
  }

  /** Load Category/SubCategory from same source as Notification Channel Setting page */
  private loadCategorySubCategoryFromNotificationSetting(): Promise<void> {
    return this.notificationChannelSettingData.getCategorySubCategoryMap().then(
      (map) => {
        this.categoryMap = map || [];
        this.categoryOptions = (this.categoryMap || []).map((c) => ({
          id: c.category,
          displayName: c.category,
        }));
        this.subCategoryOptions = [];
      },
      () => {
        this.categoryMap = [];
        this.categoryOptions = [];
        this.subCategoryOptions = [];
      }
    );
  }

  onCategorySelected(value: any) {
    // Avoid changing Category FormControl here; gc-mat-select already updates it.
    // Clearing SubCategory immediately can cause re-render while the dropdown popup is open.
    // So do it after the current change detection tick.
    setTimeout(() => {
      this.pageFormGroup.controls['SubCategory'].setValue('', { emitEvent: false });
    }, 0);
  }

  getSubCategoryOptions(category: string): Array<{ id: string; displayName: string }> {
    const safeCategory = category || '';
    if (!safeCategory.toString().trim()) return [];
    return this.getSubCategories(safeCategory).map((s) => ({ id: s, displayName: s }));
  }

  // ── Channel helpers ───────────────────────────────────────

  parseChannels(channel: string): { whatsapp: boolean; sms: boolean; email: boolean } {
    const parts = (channel || '').split(',').map(s => s.trim().toLowerCase());
    return {
      whatsapp: parts.includes('whatsapp'),
      sms: parts.includes('sms'),
      email: parts.includes('email'),
    };
  }

  private buildChannel(whatsapp: boolean, sms: boolean, email: boolean): string {
    return [whatsapp ? 'WhatsApp' : null, sms ? 'SMS' : null, email ? 'Email' : null]
      .filter(Boolean).join(',');
  }

  getFormName(formId: string): string {
    if (!formId) return '';
    const f = this.feedbackForms.find(x => x.id === formId);
    return f ? (String(f.formName || f.name || f.displayName || '')) : '';
  }

  /**
   * Generates the feedback form link sent to the user when the trigger event fires.
   * Backend / notification system should use this URL format when sending via SMS, Email, or WhatsApp.
   * @param formId Feedback form id
   * @param lang Language code (e.g. en, hi, gu) for language-specific form display
   */
  getFeedbackFormLink(formId: string, lang?: string): string {
    if (!formId) return '';
    const base = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
    const path = `#/${PATIENT_RELATIONSHIP_MANAGEMENT_ROUTE}/feedback-form/${formId}`;
    const params = lang ? `?lang=${encodeURIComponent(lang)}` : '';
    return `${base}${path}${params}`;
  }

  copyFormLink(formId: string, lang?: string) {
    const link = this.getFeedbackFormLink(formId, lang);
    if (!link) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        Swal.fire({ icon: 'success', title: 'Copied', text: 'Form link copied to clipboard.', timer: 1500, showConfirmButton: false });
      });
    }
  }

  /** Language options for form link preview (language-specific link) */
  linkLangOptions = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'Hindi' },
    { code: 'gu', label: 'Gujarati' },
  ];

  /** Form id currently being configured (add or edit) for link preview */
  get previewFormId(): string {
    if (this.showAddRow && this.addFormId) return this.addFormId;
    const editing = this.triggerList.find((t: any) => t._editing);
    return (editing && (editing as any)._formId) ? (editing as any)._formId : '';
  }

  previewLinkLang = 'en';

  // ── Load ─────────────────────────────────────────────────

  /** Normalize API response: backend may return category/subCategory (camelCase) or Category/SubCategory (PascalCase) */
  getCategory(item: TriggerEventModel): string {
    const o = item as any;
    return o?.category ?? o?.Category ?? '';
  }

  getSubCategory(item: TriggerEventModel): string {
    const o = item as any;
    return o?.subCategory ?? o?.SubCategory ?? o?.sub_category ?? '';
  }

  getStatus(item: TriggerEventModel): string {
    const o = item as any;
    const status = String(o?.status ?? o?.Status ?? '').trim();
    if (status) {
      return status.toLowerCase() === 'active' ? 'Active' : 'Inactive';
    }
    return o?.isActive === false || o?.IsActive === false ? 'Inactive' : 'Active';
  }

  private getNormalizedStatus(value: any): 'Active' | 'Inactive' {
    const normalized = String(value || '').toLowerCase().trim();
    return normalized === 'inactive' || normalized === 'in' ? 'Inactive' : 'Active';
  }

  private getNormalizedStatusFilter(value: any): '' | 'Active' | 'Inactive' {
    const normalized = String(value || '').toLowerCase().trim();
    if (!normalized) return '';
    return normalized === 'inactive' || normalized === 'in' ? 'Inactive' : 'Active';
  }

  onStatusChange(status: any) {
    const raw = (status || '').toString().toUpperCase();
    this.formStatus = raw === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.pageFormGroup.controls['Status'].setValue(this.formStatus, { emitEvent: false });
  }

  loadTriggers(): Promise<void> {
    const filter = new Filter(1, 100);
    return this.feedbackService.getTriggerEvents(filter).then(
      (res) => {
        this.triggerList = (res.body || []).map(item => {
          const ch = this.parseChannels(item.communicationChannel);
          const category = this.getCategory(item);
          const subCategory = this.getSubCategory(item);
          return {
            ...item,
            category,
            subCategory,
            status: this.getStatus(item),
            _editing: false,
            _whatsapp: ch.whatsapp,
            _sms: ch.sms,
            _email: ch.email,
            _formId: item.feedbackFormId || '',
            _delay: item.delayMinutes ?? (item as any).DelayMinutes ?? null,
            _category: category,
            _subCategory: subCategory
          };
        });
        this.refreshTables();
      },
      () => {
        this.triggerList = [];
        this.refreshTables();
      }
    );
  }

  loadFeedbackForms(): Promise<void> {
    const filter = new Filter(1, 100);
    return this.feedbackFormService.getFeedbackForms(filter).then(
      (res) => {
        this.feedbackForms = res.body || [];
        this.feedbackFormOptions = (this.feedbackForms || []).map((f: any) => ({
          id: f.id,
          displayName: String(f.formName || f.name || f.displayName || ''),
        }));
        this.refreshTables();
      },
      () => {
        this.feedbackForms = [];
        this.feedbackFormOptions = [];
        this.refreshTables();
      }
    );
  }

  // ── Inline edit ──────────────────────────────────────────

  startEdit(item: TriggerEventModel) {
    this.triggerList.forEach(r => r._editing = false);
    this.showAddRow = false;
    const ch = this.parseChannels(item.communicationChannel);
    item._whatsapp = ch.whatsapp;
    item._sms = ch.sms;
    item._email = ch.email;
    item._formId = item.feedbackFormId || '';
    item._delay = item.delayMinutes ?? (item as any).DelayMinutes ?? null;
    item._category = this.getCategory(item);
    item._subCategory = this.getSubCategory(item);
    item._editing = true;
  }

  cancelEdit(item: TriggerEventModel) {
    item._editing = false;
  }

  saveRow(item: TriggerEventModel) {
    if (!item.name || !item.name.trim()) {
      Swal.fire('Validation', 'Trigger event name is required.', 'warning');
      return;
    }

    const payload = {
      id: item.id,
      name: item.name.trim(),
      code: item.code || item.name.trim(),
      eventCode: item.eventCode || item.name.trim(),
      feedbackFormId: item._formId || null,
      communicationChannel: this.buildChannel(item._whatsapp, item._sms, item._email),
      delayMinutes: item._delay ? Number(item._delay) : null,
      status: item.status || 'Active',
      description: item.description || '',
      isActive: (item.status || 'Active').toLowerCase() === 'active',
      category: item._category || null,
      subCategory: item._subCategory || null,
    };

    this.feedbackService.updateTriggerEvent(item.id, payload).then(
      () => {
        item.feedbackFormId = item._formId;
        item.communicationChannel = payload.communicationChannel;
        item.delayMinutes = payload.delayMinutes;
        item.formName = this.getFormName(item._formId);
        item.category = item._category;
        item.subCategory = item._subCategory;
        item._editing = false;
      },
      (err) => {
        Swal.fire('Error', err?.error?.message || err?.error || 'Failed to save.', 'error');
      }
    );
  }

  // ── Add row ──────────────────────────────────────────────

  openAddRow() {
    this.triggerList.forEach(r => r._editing = false);
    this.addName = '';
    this.addDelay = null;
    this.addFormId = '';
    this.addWhatsapp = false;
    this.addSms = false;
    this.addEmail = false;
    this.addCategory = '';
    this.addSubCategory = '';
    this.addSubmitted = false;
    this.showAddRow = true;
  }

  cancelAddRow() {
    this.showAddRow = false;
    this.addSubmitted = false;
  }

  saveAddRow() {
    this.addSubmitted = true;
    if (!this.addName.trim()) return;

    // Validate: at least one communication channel must be selected.
    if (!this.addWhatsapp && !this.addSms && !this.addEmail) {
      Swal.fire('Validation', 'Please select at least one communication channel (WhatsApp, SMS, or Email).', 'warning');
      return;
    }

    const payload = {
      name: this.addName.trim(),
      code: this.addName.trim(),
      eventCode: this.addName.trim(),
      feedbackFormId: this.addFormId || null,
      communicationChannel: this.buildChannel(this.addWhatsapp, this.addSms, this.addEmail),
      delayMinutes: this.addDelay ? Number(this.addDelay) : null,
      status: 'Active',
      description: '',
      isActive: true,
      category: this.addCategory || null,
      subCategory: this.addSubCategory || null,
    };

    this.feedbackService.createTriggerEvent(payload).then(
      () => {
        this.showAddRow = false;
        this.addSubmitted = false;
        this.loadTriggers();
      },
      (err) => {
        Swal.fire('Error', err?.error?.message || err?.error || 'Failed to create.', 'error');
      }
    );
  }



}
