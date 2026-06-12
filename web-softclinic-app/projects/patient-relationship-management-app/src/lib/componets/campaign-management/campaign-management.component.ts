import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter, TableComponent, TableActionColumn } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { CampaignModel } from '../../models/feedback.model';
import { FeedbackFormModel } from '../../models/feedback-form.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-campaign-management',
  templateUrl: './campaign-management.component.html',
  styleUrls: ['campaign-management.component.scss'],
})
export class CampaignManagementComponent implements OnInit {
  @ViewChild('campaignTable', { static: true })
  private tableComponent!: TableComponent;

  list: CampaignModel[] = [];
  filteredList: CampaignModel[] = [];
  isLoading = false;
  currentPage = 1; // no longer used for table pagination when gc-mat-table is enabled
  pageSize = 10; // no longer used for table pagination when gc-mat-table is enabled
  totalCount = 0;

  feedbackForms: FeedbackFormModel[] = [];

  // List view filters (global + table-specific)
  filterCampaignType = '';
  filterStatus = '';
  filterDuration = 'Custom';
  filterStartDate = '';
  filterEndDate = '';
  tableFilterType = '';
  tableFilterStatus = '';
  tableFilterStartDate = '';
  tableFilterEndDate = '';
  searchCampaignName = '';

  filtersForm = new FormGroup({
    globalCampaignType: new FormControl(''),
    globalStatus: new FormControl(''),
    globalDuration: new FormControl('Custom'),
    globalStartDate: new FormControl(null),
    globalEndDate: new FormControl(null),

    tableCampaignType: new FormControl(''),
    tableStatus: new FormControl(''),
    tableStartDate: new FormControl(null),
    tableEndDate: new FormControl(null),
    tableSearchCampaignName: new FormControl(''),
  });

  campaignTypes = ['SMS', 'Email', 'WhatsApp'];
  campaignTypeSelectData = this.campaignTypes.map((x) => ({ id: x, displayName: x }));

  statusOptions = ['Draft', 'Active', 'Completed'];
  statusSelectData = this.statusOptions.map((x) => ({ id: x, displayName: x }));

  durationOptions = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Custom'];
  durationSelectData = this.durationOptions.map((x) => ({ id: x, displayName: x }));

  treatmentTypeOptions = ['All', 'OPD', 'IPD', 'Surgery', 'Lab', 'Pharmacy', 'Emergency'];

  actionColumns: TableActionColumn[] = [
    {
      icon: 'info',
      title: 'View',
      click: (row: any) => this.viewDetails(row as CampaignModel),
      checkActionEnabled: false,
      enabled: () => true,
    },
    {
      icon: 'edit',
      title: 'Edit',
      click: (row: any) => this.openEditModal(row as CampaignModel),
      checkActionEnabled: false,
      enabled: () => true,
    },
    {
      icon: 'delete',
      title: 'Delete',
      click: (row: any) => this.deleteCampaign(row as CampaignModel),
      checkActionEnabled: false,
      enabled: () => true,
    },
    {
      icon: 'open_in_new',
      title: 'Open Link',
      click: (row: any) => {
        const link = (row?.messageLink ?? '').toString().trim();
        if (!link) return;
        window.open(link, '_blank', 'noopener,noreferrer');
      },
      checkActionEnabled: true,
      enabled: (row: any) => !!(row?.messageLink && row.messageLink.toString().trim().length > 0),
    },
  ];

  /** Predefined message templates (SMS, Email, WhatsApp) - users can personalize after selecting */
  messageTemplates: { id: string; name: string; body: string; channel: string }[] = [
    { id: 'feedback', name: 'Feedback Request', body: 'We value your feedback. Please take a moment to share your experience: {{link}}', channel: 'SMS,Email,WhatsApp' },
    { id: 'appointment', name: 'Appointment Reminder', body: 'Reminder: Your appointment is coming up. Reply with any questions.', channel: 'SMS' },
    { id: 'followup', name: 'Follow-up Care', body: 'Hope you are doing well. We would like to know how your recovery is going. Share here: {{link}}', channel: 'Email,WhatsApp' },
    { id: 'general', name: 'General Update', body: 'Hello! We have an update for you. Click to view: {{link}}', channel: 'SMS,Email,WhatsApp' },
  ];
  selectedTemplateId = '';

  /** Calendar view for campaign scheduling */
  listView = true;
  // Design requirement: show only one filter bar in List mode.
  // Global filters are sufficient for filtering KPI + table.
  showTableFilters = true;
  calendarMonth: Date;
  get calendarMonthLabel(): string {
    return this.calendarMonth ? this.calendarMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';
  }
  get calendarWeeks(): { day: number | null; isCurrent: boolean }[][] {
    const first = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1).getDay();
    const days = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 0).getDate();
    const weeks: { day: number | null; isCurrent: boolean }[][] = [];
    let week: { day: number | null; isCurrent: boolean }[] = [];
    for (let i = 0; i < first; i++) week.push({ day: null, isCurrent: false });
    for (let d = 1; d <= days; d++) {
      week.push({ day: d, isCurrent: true });
      if (week.length === 7) { weeks.push(week); week = []; }
    }
    if (week.length) {
      while (week.length < 7) week.push({ day: null, isCurrent: false });
      weeks.push(week);
    }
    return weeks;
  }

  showCampaignModal = false;
  isEditMode = false;
  editCampaignId: string | null = null;
  isSaving = false;
  submitted = false;

  campaignName = '';
  feedbackFormId = '';
  messageTemplate = '';
  messageLink = '';
  targetAgeMin: number | '' = '';
  targetAgeMax: number | '' = '';
  targetTreatmentType = 'All';
  channelSms = false;
  channelEmail = false;
  channelWhatsApp = false;
  startDate = '';
  endDate = '';
  campaignStatus = 'Draft';

  /** Placeholder for message textarea (avoids {{link}} in template being parsed as binding) */
  messageTemplatePlaceholder = 'Message to send to patients (e.g. new services, offers, updates). Use the placeholder [link] for form link.';

  chartView: [number, number] = [400, 280];
  barChartColorScheme = { domain: ['#e891b0', '#c75a7a', '#4a90d9'] };
  pieChartColorScheme = { domain: ['#5cb85c', '#f0ad4e', '#5bc0de'] };

  get totalPages(): number {
    return this.totalCount <= 0 ? 1 : Math.ceil(this.totalCount / this.pageSize);
  }

  get totalCampaigns(): number {
    return this.list.length;
  }
  get activeCampaigns(): number {
    return this.list.filter((c) => (c.campaignStatus || '').toUpperCase() === 'ACTIVE').length;
  }
  get totalReach(): number {
    return this.list.reduce((sum, c) => sum + (c.totalSent || 0), 0);
  }
  get conversionRate(): string {
    const sent = this.list.reduce((s, c) => s + (c.totalSent || 0), 0);
    const responded = this.list.reduce((s, c) => s + (c.totalResponded || 0), 0);
    if (sent === 0) return '0%';
    return `${((responded / sent) * 100).toFixed(1)}%`;
  }
  /** Delivery rate: delivered/sent for analysis */
  get deliveryRate(): string {
    const sent = this.list.reduce((s, c) => s + (c.totalSent || 0), 0);
    const delivered = this.list.reduce((s, c) => s + (c.totalDelivered || 0), 0);
    if (sent === 0) return '—';
    return `${((delivered / sent) * 100).toFixed(1)}%`;
  }
  get barChartData(): { name: string; value: number }[] {
    const byChannel: Record<string, number> = {};
    this.filteredList.forEach((c) => {
      const ch = c.channel || 'Other';
      const keys = ch.split(',').map((k) => k.trim()).filter(Boolean);
      keys.forEach((k) => { byChannel[k] = (byChannel[k] || 0) + (c.totalSent || 0); });
      if (keys.length === 0) byChannel['Other'] = (byChannel['Other'] || 0) + (c.totalSent || 0);
    });
    const arr = Object.entries(byChannel).map(([name, value]) => ({ name, value }));
    return arr.length ? arr : [{ name: 'No data', value: 1 }];
  }
  get donutChartData(): { name: string; value: number }[] {
    const byStatus: Record<string, number> = {};
    this.filteredList.forEach((c) => {
      const s = (c.campaignStatus || 'Draft').toUpperCase();
      const key = s === 'ACTIVE' ? 'Active' : s === 'COMPLETED' ? 'Completed' : 'Draft';
      byStatus[key] = (byStatus[key] || 0) + 1;
    });
    const arr = Object.entries(byStatus).map(([name, value]) => ({ name, value }));
    return arr.length ? arr : [{ name: 'No data', value: 1 }];
  }

  constructor(
    private feedbackService: FeedbackService,
    private feedbackFormService: FeedbackFormService
  ) {
    const d = new Date();
    this.calendarMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  }

  ngOnInit() {
    // Bind before first refresh so gc-mat-table can render safely.
    this.tableComponent.bind((filter) => this.fetchTableRows(filter));
    this.tableComponent.refresh();
    this.loadFeedbackForms();
    this.loadList();
  }

  loadFeedbackForms() {
    const filter = new Filter(1, 500);
    this.feedbackFormService.getFeedbackForms(filter).then(
      (res) => { this.feedbackForms = res.body || []; },
      () => { this.feedbackForms = []; }
    );
  }

  loadList() {
    this.isLoading = true;
    const filter = new Filter(1, 500);
    this.feedbackService.getCampaigns(filter).then(
      (res) => {
        const items = (res.body || []) as CampaignModel[];
        this.list = items;
        this.applyTableFilters();
        this.totalCount = this.filteredList.length;
        this.isLoading = false;
        this.tableComponent.refresh();
      },
      () => {
        this.list = [];
        this.totalCount = 0;
        this.filteredList = [];
        this.isLoading = false;
        this.tableComponent.refresh();
      }
    );
  }

  private applyTableFilters() {
    let items = [...this.list];
    const type = (this.tableFilterType || this.filterCampaignType || '').toLowerCase();
    if (type) {
      items = items.filter((c) => (c.channel || '').toLowerCase().includes(type));
    }
    const status = (this.tableFilterStatus || this.filterStatus || '').toLowerCase();
    if (status) {
      items = items.filter((c) => (c.campaignStatus || '').toLowerCase() === status.toLowerCase());
    }
    const start = this.tableFilterStartDate || this.filterStartDate || '';
    if (start) {
      items = items.filter((c) => (c.startDate || '').slice(0, 10) >= start);
    }
    const end = this.tableFilterEndDate || this.filterEndDate || '';
    if (end) {
      items = items.filter((c) => (c.endDate || '').slice(0, 10) <= end);
    }
    if (this.searchCampaignName.trim()) {
      const term = this.searchCampaignName.trim().toLowerCase();
      items = items.filter((c) => (c.campaignName || '').toLowerCase().includes(term));
    }
    this.filteredList = items;
  }

  private fetchTableRows(filter: Filter): Promise<any> {
    // Keep scalar filters in sync with the controls (in case gc components update form state directly).
    this.filterCampaignType = this.filtersForm.controls['globalCampaignType'].value || '';
    this.filterStatus = this.filtersForm.controls['globalStatus'].value || '';
    this.filterDuration = this.filtersForm.controls['globalDuration'].value || 'Custom';
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['globalStartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['globalEndDate'].value);

    this.tableFilterType = this.filtersForm.controls['tableCampaignType'].value || '';
    this.tableFilterStatus = this.filtersForm.controls['tableStatus'].value || '';
    this.tableFilterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['tableStartDate'].value);
    this.tableFilterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['tableEndDate'].value);
    this.searchCampaignName = this.filtersForm.controls['tableSearchCampaignName'].value || '';

    this.applyTableFilters();
    this.totalCount = this.filteredList.length;

    const page = filter?.page ?? 1;
    const perPage = filter?.perPage ?? this.pageSize;
    const start = (page - 1) * perPage;
    const pageItems = this.filteredList.slice(start, start + perPage).map((c) => this.mapCampaignRow(c));

    return Promise.resolve({
      body: pageItems,
      headers: new HttpHeaders({ TotalCount: String(this.totalCount) }),
    });
  }

  private mapCampaignRow(c: CampaignModel): any {
    return {
      ...c,
      formName: this.getFormName(c),
      channelDisplay: this.getChannelDisplay(c),
      startDateDisplay: this.getDateDisplay(c.startDate),
      endDateDisplay: this.getDateDisplay(c.endDate),
      statusDisplay: this.getStatusDisplay(c),
    };
  }

  /**
   * gc-mask-date-input runs DatePipe on the provided `inputvalue`.
   * If we pass dd/MM/yyyy (like "17/03/2026") the pipe can throw.
   * This helper ensures we always provide an ISO date string (YYYY-MM-DD) or null.
   */
  public toMaskDateInput(value: any): string | null {
    if (!value) return null;

    if (value instanceof Date) {
      if (isNaN(value.getTime())) return null;
      return value.toISOString().slice(0, 10);
    }

    if (typeof value === 'string') {
      // Already safe for DatePipe
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

      // Convert dd/MM/yyyy -> YYYY-MM-DD
      const dmY = value.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
      if (dmY) {
        const day = Number(dmY[1]);
        const month = Number(dmY[2]);
        const year = Number(dmY[3]);
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          const mm = String(month).padStart(2, '0');
          const dd = String(day).padStart(2, '0');
          return `${year}-${mm}-${dd}`;
        }
      }

      // Fallback: if Date can parse it, return ISO YYYY-MM-DD
      const d = new Date(value);
      return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
    }

    // moment-like objects
    if (typeof value?.toDate === 'function') {
      const d = value.toDate();
      return d instanceof Date && !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : null;
    }

    if (typeof value?.format === 'function') {
      const formatted = value.format('YYYY-MM-DD');
      return /^\d{4}-\d{2}-\d{2}$/.test(formatted) ? formatted : null;
    }

    return null;
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;

      // gc-mask-date-input renders dd/MM/yyyy.
      const dmY = input.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
      if (dmY) {
        const day = Number(dmY[1]);
        const month = Number(dmY[2]);
        const year = Number(dmY[3]);
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          const mm = String(month).padStart(2, '0');
          const dd = String(day).padStart(2, '0');
          return `${year}-${mm}-${dd}`;
        }
      }

      const d = new Date(input);
      return isNaN(d.getTime())
        ? ''
        : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    if (typeof input?.format === 'function') {
      const formatted = input.format('YYYY-MM-DD');
      return /^\d{4}-\d{2}-\d{2}$/.test(formatted) ? formatted : '';
    }
    if (input instanceof Date) {
      if (isNaN(input.getTime())) return '';
      // Use UTC day to avoid timezone shifting.
      return input.toISOString().slice(0, 10);
    }
    try {
      const d = new Date(input);
      return isNaN(d.getTime())
        ? ''
        : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } catch {
      return '';
    }
  }

  // ---- gc-mat-select handlers (global filters) ----
  onGlobalCampaignTypeSelected(value: any) {
    this.filtersForm.controls['globalCampaignType'].setValue(value || '');
    this.applyFilters();
  }

  onGlobalStatusSelected(value: any) {
    this.filtersForm.controls['globalStatus'].setValue(value || '');
    this.applyFilters();
  }

  onGlobalDurationSelected(value: any) {
    this.filtersForm.controls['globalDuration'].setValue(value || 'Custom');
    this.applyFilters();
  }

  onGlobalStartDateValueChange(value: any) {
    // Defer refresh to avoid NG0100 during DatePicker selection lifecycle
    setTimeout(() => this.applyFilters());
  }

  onGlobalEndDateValueChange(value: any) {
    setTimeout(() => this.applyFilters());
  }

  // ---- gc-mat-select handlers (table filters) ----
  onTableCampaignTypeSelected(value: any) {
    this.filtersForm.controls['tableCampaignType'].setValue(value || '');
    this.applyFilters();
  }

  onTableStatusSelected(value: any) {
    this.filtersForm.controls['tableStatus'].setValue(value || '');
    this.applyFilters();
  }

  onTableStartDateValueChange(value: any) {
    setTimeout(() => this.applyFilters());
  }

  onTableEndDateValueChange(value: any) {
    setTimeout(() => this.applyFilters());
  }

  onTableSearchCampaignNameTextChange(event: { value: string }) {
    this.filtersForm.controls['tableSearchCampaignName'].setValue(event?.value || '');
    this.applyFilters();
  }

  get paginatedList(): CampaignModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredList.slice(start, start + this.pageSize);
  }

  applyFilters() {
    if (this.tableComponent?.paginator) {
      this.tableComponent.paginator.pageIndex = 0;
    }
    if (this.tableComponent?.filter) {
      this.tableComponent.filter.page = 1;
    }
    this.tableComponent.refresh();
  }

  clearFilters() {
    this.filterCampaignType = '';
    this.filterStatus = '';
    this.filterDuration = 'Custom';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.tableFilterType = '';
    this.tableFilterStatus = '';
    this.tableFilterStartDate = '';
    this.tableFilterEndDate = '';
    this.searchCampaignName = '';

    this.filtersForm.controls['globalCampaignType'].setValue('');
    this.filtersForm.controls['globalStatus'].setValue('');
    this.filtersForm.controls['globalDuration'].setValue('Custom');
    this.filtersForm.controls['globalStartDate'].setValue(null);
    this.filtersForm.controls['globalEndDate'].setValue(null);

    this.filtersForm.controls['tableCampaignType'].setValue('');
    this.filtersForm.controls['tableStatus'].setValue('');
    this.filtersForm.controls['tableStartDate'].setValue(null);
    this.filtersForm.controls['tableEndDate'].setValue(null);
    this.filtersForm.controls['tableSearchCampaignName'].setValue('');

    this.applyFilters();
  }

  clearTableFilters() {
    this.tableFilterType = '';
    this.tableFilterStatus = '';
    this.tableFilterStartDate = '';
    this.tableFilterEndDate = '';
    this.searchCampaignName = '';

    this.filtersForm.controls['tableCampaignType'].setValue('');
    this.filtersForm.controls['tableStatus'].setValue('');
    this.filtersForm.controls['tableStartDate'].setValue(null);
    this.filtersForm.controls['tableEndDate'].setValue(null);
    this.filtersForm.controls['tableSearchCampaignName'].setValue('');

    this.applyFilters();
  }

  setListView(value: boolean) {
    this.listView = value;
  }

  prevMonth() {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() - 1, 1);
  }
  nextMonth() {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 1);
  }

  getCampaignsForDay(day: number): CampaignModel[] {
    const dateStr = `${this.calendarMonth.getFullYear()}-${String(this.calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return this.filteredList.filter((c) => (c.startDate || '').slice(0, 10) === dateStr);
  }

  /** Apply predefined template to message (user can personalize after) */
  applyTemplate() {
    const t = this.messageTemplates.find((x) => x.id === this.selectedTemplateId);
    if (t) {
      this.messageTemplate = t.body;
      if (t.channel.includes('SMS')) this.channelSms = true;
      if (t.channel.includes('Email')) this.channelEmail = true;
      if (t.channel.includes('WhatsApp')) this.channelWhatsApp = true;
    }
  }

  getDateDisplay(d: string | undefined): string {
    if (!d) return '—';
    const date = new Date(d);
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  getStatusDisplay(c: CampaignModel): string {
    const s = (c.campaignStatus || (c as any).campaignStatus || '').trim();
    return s || 'Draft';
  }

  getStatusClass(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'ACTIVE') return 'cm-status-active';
    if (s === 'COMPLETED') return 'cm-status-completed';
    return 'cm-status-draft';
  }

  getChannelDisplay(c: CampaignModel): string {
    return (c.channel || (c as any).channel || '').trim() || '—';
  }

  getFormName(c: CampaignModel): string {
    return (c.formName || (c as any).formName || '').trim() || '—';
  }

  openAddModal() {
    this.isEditMode = false;
    this.editCampaignId = null;
    this.selectedTemplateId = '';
    this.campaignName = '';
    this.feedbackFormId = '';
    this.messageTemplate = '';
    this.messageLink = '';
    this.targetAgeMin = '';
    this.targetAgeMax = '';
    this.targetTreatmentType = 'All';
    this.channelSms = false;
    this.channelEmail = false;
    this.channelWhatsApp = false;
    this.startDate = '';
    this.endDate = '';
    this.campaignStatus = 'Draft';
    this.submitted = false;
    this.showCampaignModal = true;
  }

  openEditModal(item: CampaignModel) {
    this.feedbackService.getCampaignById(item.id!).then(
      (campaign) => {
        this.isEditMode = true;
        this.editCampaignId = campaign.id!;
        this.campaignName = campaign.campaignName || '';
        this.feedbackFormId = campaign.feedbackFormId || '';
        this.messageTemplate = campaign.messageTemplate || '';
        this.messageLink = campaign.messageLink || '';
        this.startDate = campaign.startDate ? (campaign.startDate as string).slice(0, 10) : '';
        this.endDate = campaign.endDate ? (campaign.endDate as string).slice(0, 10) : '';
        this.campaignStatus = campaign.campaignStatus || 'Draft';
        const ch = (campaign.channel || '').toLowerCase();
        this.channelSms = ch.includes('sms');
        this.channelEmail = ch.includes('email');
        this.channelWhatsApp = ch.includes('whatsapp');
        try {
          const aud = campaign.targetAudience ? JSON.parse(campaign.targetAudience) : {};
          this.targetAgeMin = aud.ageMin != null ? aud.ageMin : '';
          this.targetAgeMax = aud.ageMax != null ? aud.ageMax : '';
          this.targetTreatmentType = aud.treatmentType || 'All';
        } catch {
          this.targetAgeMin = '';
          this.targetAgeMax = '';
          this.targetTreatmentType = 'All';
        }
        this.submitted = false;
        this.showCampaignModal = true;
      },
      () => Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load campaign.' })
    );
  }

  closeCampaignModal() {
    this.showCampaignModal = false;
  }

  private buildChannel(): string {
    const parts: string[] = [];
    if (this.channelSms) parts.push('SMS');
    if (this.channelEmail) parts.push('Email');
    if (this.channelWhatsApp) parts.push('WhatsApp');
    return parts.join(',');
  }

  private buildTargetAudience(): string {
    const o: { ageMin?: number; ageMax?: number; treatmentType?: string } = {};
    if (this.targetAgeMin !== '' && this.targetAgeMin != null) o.ageMin = Number(this.targetAgeMin);
    if (this.targetAgeMax !== '' && this.targetAgeMax != null) o.ageMax = Number(this.targetAgeMax);
    if (this.targetTreatmentType && this.targetTreatmentType !== 'All') o.treatmentType = this.targetTreatmentType;
    return Object.keys(o).length ? JSON.stringify(o) : '';
  }

  saveCampaign() {
    this.submitted = true;
    if (!this.campaignName.trim()) return;
    const ch = this.buildChannel();
    if (!ch) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Select at least one channel (SMS, Email, or WhatsApp).' });
      return;
    }
    if (!this.feedbackFormId) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Please select a feedback form.' });
      return;
    }
    if (this.isSaving) return;
    this.isSaving = true;

    const payload: CampaignModel = {
      campaignName: this.campaignName.trim(),
      feedbackFormId: this.feedbackFormId,
      channel: ch,
      messageTemplate: this.messageTemplate.trim() || undefined,
      messageLink: this.messageLink.trim() || undefined,
      targetAudience: this.buildTargetAudience() || undefined,
      campaignStatus: this.campaignStatus,
      startDate: this.startDate || undefined,
      endDate: this.endDate || undefined,
    } as CampaignModel;

    if (this.isEditMode && this.editCampaignId) {
      payload.id = this.editCampaignId;
      this.feedbackService.updateCampaign(this.editCampaignId, payload).then(
        () => {
          this.isSaving = false;
          Swal.fire({ icon: 'success', title: 'Updated', text: 'Campaign updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeCampaignModal();
          this.loadList();
        },
        (err) => {
          this.isSaving = false;
          Swal.fire({ icon: 'error', title: 'Error', text: (err?.error?.message || err?.message) || 'Failed to update campaign.' });
        }
      );
    } else {
      this.feedbackService.createCampaign(payload).then(
        () => {
          this.isSaving = false;
          Swal.fire({ icon: 'success', title: 'Created', text: 'Campaign created successfully.', timer: 1500, showConfirmButton: false });
          this.closeCampaignModal();
          this.loadList();
        },
        (err) => {
          this.isSaving = false;
          Swal.fire({ icon: 'error', title: 'Error', text: (err?.error?.message || err?.message) || 'Failed to create campaign.' });
        }
      );
    }
  }

  viewDetails(item: CampaignModel) {
    this.openEditModal(item);
  }

  deleteCampaign(item: CampaignModel) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This campaign will be deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2a5298',
      cancelButtonColor: '#6b7a99',
      confirmButtonText: 'Yes, delete',
    }).then((result) => {
      if (result.isConfirmed && item.id) {
        this.feedbackService.deleteCampaign(item.id).then(
          () => {
            Swal.fire({ icon: 'success', title: 'Deleted', text: 'Campaign deleted.', timer: 1500, showConfirmButton: false });
            this.loadList();
          },
          () => Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete campaign.' })
        );
      }
    });
  }
}
