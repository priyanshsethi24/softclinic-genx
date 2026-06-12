import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { FeedbackService } from '../../services/feedback.service';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { Filter, TableComponent, TableActionColumn } from 'pck-general-components';
import { FeedbackSentModel, TriggerEventModel, FeedbackAnalyticsModel } from '../../models/feedback.model';
import { FeedbackFormModel } from '../../models/feedback-form.model';
import * as XLSX from 'xlsx';

// gc components handle most UI styling; this component mainly wires data + filtering.

@Component({
  selector: 'app-feedback-sent-list',
  templateUrl: './feedback-sent-list.component.html',
  styleUrls: ['feedback-sent-list.component.scss'],
})
export class FeedbackSentListComponent implements OnInit {
  @ViewChild('listTable', { static: true })
  private tableComponent!: TableComponent;

  isLoading = false;
  totalCount = 0;

  triggerEvents: TriggerEventModel[] = [];
  feedbackForms: FeedbackFormModel[] = [];

  filtersForm = new FormGroup({
    TriggerEventId: new FormControl(''),
    FeedbackFormId: new FormControl(''),
    Channel: new FormControl(''),
    StartDate: new FormControl(null),
    EndDate: new FormControl(null),
    SearchPatientName: new FormControl(''),
  });

  filterTriggerEventId = ''; // backend options
  filterFeedbackFormId = ''; // backend options
  filterStartDate = ''; // backend options (YYYY-MM-DD)
  filterEndDate = ''; // backend options (YYYY-MM-DD)
  searchPatientName = '';

  // gc-mat-table action column (matches the “Open” action needs)
  actionColumns: TableActionColumn[] = [
    {
      icon: 'open_in_new',
      title: 'Open',
      click: (row: any) => {
        const link = (row?.feedbackLink ?? '').toString().trim();
        if (!link) return;
        window.open(link, '_blank', 'noopener,noreferrer');
      },
      checkActionEnabled: true,
      enabled: (row: any) => !!(row?.feedbackLink && row.feedbackLink.toString().trim().length > 0),
    },
  ];

  /** Analytics (responses and ratings) for KPI cards - loaded dynamically from API */
  analytics: FeedbackAnalyticsModel | null = null;
  analyticsLoading = false;

  /** In-memory activity log (viewer + download). Counts derived from entries. */
  readonly logService = {
    _entries: [] as any[],
    get count(): number {
      return this._entries.length;
    },
    get errorCount(): number {
      return this._entries.filter((e: any) => e?.level === 'ERROR').length;
    },
    getAll(): any[] {
      return this._entries;
    },
    clear(): void {
      this._entries.length = 0;
    },
  };

  /** Selected log entry for detail view */
  selectedLog: any = null;

  /** Channel options for filtering */
  channelOptions = [
    { id: 'SMS', displayName: 'SMS' },
    { id: 'Email', displayName: 'Email' },
    { id: 'WhatsApp', displayName: 'WhatsApp' }
  ];

  constructor(
    private feedbackService: FeedbackService,
    private feedbackFormService: FeedbackFormService
  ) {}

  ngOnInit() {
    // Bind table datasource before TableComponent's internal refresh runs.
    this.tableComponent.bind((filter) => this.fetchTableRows(filter));
    this.tableComponent.refresh();

    this.loadTriggerEvents();
    this.loadFeedbackForms();
    this.loadAnalytics();
  }

  loadTriggerEvents() {
    const filter = new Filter(1, 500);
    this.feedbackService.getTriggerEvents(filter).then(
      (res) => {
        this.triggerEvents = (res.body || []).map((t: TriggerEventModel) => ({
          ...t,
          // gc-mat-select expects `title` property.
          displayName: (t as any).displayName || t.name || (t as any).eventCode || '',
        })) as any;
      },
      () => { this.triggerEvents = []; }
    );
  }

  loadFeedbackForms() {
    const filter = new Filter(1, 500);
    this.feedbackFormService.getFeedbackForms(filter).then(
      (res) => {
        this.feedbackForms = (res.body || []).map((f: FeedbackFormModel) => ({
          ...f,
          displayName: (f as any).displayName || (f as any).formName || (f as any).name || '',
        })) as any;
      },
      () => { this.feedbackForms = []; }
    );
  }

  private fetchTableRows(filter: Filter): Promise<any> {
    this.isLoading = true;

    // Sync from form -> backend options.
    this.filterTriggerEventId = this.filtersForm.controls['TriggerEventId'].value || '';
    this.filterFeedbackFormId = this.filtersForm.controls['FeedbackFormId'].value || '';
    this.searchPatientName = this.filtersForm.controls['SearchPatientName'].value || '';

    const start = this.filtersForm.controls['StartDate'].value;
    const end = this.filtersForm.controls['EndDate'].value;
    this.filterStartDate = this.normalizeDateToYyyyMmDd(start);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(end);

    const options: any = {};
    if (this.filterTriggerEventId) options.triggerEventId = this.filterTriggerEventId;
    if (this.filterFeedbackFormId) options.feedbackFormId = this.filterFeedbackFormId;
    if (this.filterStartDate) options.startDate = this.filterStartDate;
    if (this.filterEndDate) options.endDate = this.filterEndDate;

    const channelFilter = this.filtersForm.controls['Channel'].value;
    if (channelFilter) options.channel = channelFilter;

    return this.feedbackService.getFeedbackSentList(filter, options).then(
      (res) => {
        let items = (res.body || []) as FeedbackSentModel[];
        const totalHeader = res.headers?.get?.('TotalCount');
        const totalHeaderValue = totalHeader ? parseInt(totalHeader, 10) : items.length;

        const mapped = items.map((item) => ({
          ...item,
          patientName: this.getPatientName(item),
          formName: this.getFormName(item),
          triggerEventName: this.getTriggerEventName(item),
          sendDateDisplay: this.getSendDateDisplay(item),
          sentStatus: this.getSentStatus(item),
          channel: this.getChannel(item),
          feedbackLink: this.getFeedbackLink(item),
          // Additional properties for selectedLog detail view
          mobileNoDisplay: this.getMobileNoDisplay(item),
          emailIdDisplay: this.getEmailIdDisplay(item),
          createdAtDisplay: this.getCreatedAtDisplay(item),
          scheduledAtDisplay: this.getScheduledAtDisplay(item),
          sentAtDisplay: this.getSentAtDisplay(item),
          deliveryStatusDisplay: this.getDeliveryStatusDisplay(item),
          errorMessageDisplay: this.getErrorMessageDisplay(item),
          feedbackSubmitted: this.getFeedbackSubmitted(item),
        }));

        const term = (this.searchPatientName || '').trim().toLowerCase();
        if (term) {
          const filtered = mapped.filter((x) => (x.patientName || '').toLowerCase().includes(term));
          // For search, keep paginator consistent by reflecting filtered count.
          this.totalCount = filtered.length;
          this.isLoading = false;
          return { body: filtered, headers: new HttpHeaders({ TotalCount: String(filtered.length) }) };
        }

        this.totalCount = totalHeaderValue;
        this.isLoading = false;
        // gc-mat-table derives paginator total from headers.has("TotalCount").
        // Some backends don't return the header consistently, so we ensure it exists.
        return { body: mapped, headers: new HttpHeaders({ TotalCount: String(totalHeaderValue) }) };
      },
      () => {
        this.totalCount = 0;
        this.isLoading = false;
        return { body: [], headers: new HttpHeaders({ TotalCount: '0' }) };
      }
    );
  }

  applyFilters() {
    // Keep analytics “from/to” aligned with the currently selected dates.
    this.filterTriggerEventId = this.filtersForm.controls['TriggerEventId'].value || '';
    this.filterFeedbackFormId = this.filtersForm.controls['FeedbackFormId'].value || '';
    this.searchPatientName = this.filtersForm.controls['SearchPatientName'].value || '';
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);

    if (this.tableComponent?.paginator) {
      this.tableComponent.paginator.pageIndex = 0;
    }
    this.tableComponent.refresh();
    this.loadAnalytics();
  }

  onTriggerEventSelected(value: any) {
    this.filtersForm.controls['TriggerEventId'].setValue(value || '');
    this.applyFilters();
  }

  onFeedbackFormSelected(value: any) {
    this.filtersForm.controls['FeedbackFormId'].setValue(value || '');
    this.applyFilters();
  }

  onStartDateValueChange(value: any) {
    this.applyFilters();
  }

  onEndDateValueChange(value: any) {
    this.applyFilters();
  }

  onPatientNameTextChange(event: { value: string }) {
    this.filtersForm.controls['SearchPatientName'].setValue(event?.value || '');
    this.applyFilters();
  }

  /** Load analytics for KPI cards (Total Feedbacks, Average Rating, etc.) - uses filter date range or last 90 days */
  loadAnalytics() {
    let from = this.filterStartDate || '';
    let to = this.filterEndDate || '';
    if (!from || !to) {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 90);
      to = to || end.toISOString().slice(0, 10);
      from = from || start.toISOString().slice(0, 10);
    }
    this.analyticsLoading = true;
    this.feedbackService.getFeedbackAnalytics(from, to).then(
      (data) => {
        this.analytics = data;
        this.analyticsLoading = false;
      },
      () => {
        this.analytics = null;
        this.analyticsLoading = false;
      }
    );
  }

  clearFilters() {
    this.filtersForm.controls['TriggerEventId'].setValue('');
    this.filtersForm.controls['FeedbackFormId'].setValue('');
    this.filtersForm.controls['Channel'].setValue('');
    this.filtersForm.controls['StartDate'].setValue(null);
    this.filtersForm.controls['EndDate'].setValue(null);
    this.filtersForm.controls['SearchPatientName'].setValue('');

    this.filterTriggerEventId = '';
    this.filterFeedbackFormId = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.searchPatientName = '';

    if (this.tableComponent?.paginator) {
      this.tableComponent.paginator.pageIndex = 0;
    }
    this.tableComponent.refresh();
    this.loadAnalytics();
  }

  /** Status from backend or derived: Submitted when patient has responded (feedbackResponseId present) */
  getSentStatus(item: FeedbackSentModel): string {
    const o = item as any;
    const explicit = o?.sentStatus ?? o?.SentStatus;
    if (explicit) return explicit;
    const hasResponse = o?.feedbackResponseId ?? o?.FeedbackResponseId;
    return hasResponse ? 'Submitted' : 'Pending';
  }

  get totalFeedbacksKpi(): number {
    return this.analytics?.totalResponses ?? this.totalCount;
  }
  get averageRatingKpi(): string {
    const r = this.analytics?.averageRating;
    return r != null && !isNaN(r) ? `${r.toFixed(2)}/5` : '—';
  }
  get responseRateKpi(): string {
    const a = this.analytics;
    if (!a || (a.totalResponses == null && a.pendingFeedback == null)) return '—';
    const total = (a.totalResponses ?? 0) + (a.pendingFeedback ?? 0);
    if (total === 0) return '0%';
    const rate = ((a.totalResponses ?? 0) / total) * 100;
    return `${rate.toFixed(2)}%`;
  }
  get positiveFeedbacksKpi(): number {
    return this.analytics?.totalResponses ?? 0;
  }

  getChannel(item: FeedbackSentModel): string {
    const o = item as any;
    return o?.channel ?? o?.Channel ?? '—';
  }

  getSendDateDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    const d = o?.sendDate ?? o?.SendDate ?? null;
    if (!d) return '—';
    const date = typeof d === 'string' ? new Date(d) : d;
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getPatientName(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.patientName ?? o?.PatientName ?? '').trim() || '—';
  }

  getFormName(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.formName ?? o?.FormName ?? '').trim() || '—';
  }

  getTriggerEventName(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.triggerEventName ?? o?.TriggerEventName ?? '').trim() || '—';
  }

  getFeedbackLink(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.feedbackLink ?? o?.FeedbackLink ?? '').trim();
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string') {
      // If already in YYYY-MM-DD, keep it.
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;

      // gc-mask-date-input renders dd/MM/yyyy, which JS Date parsing may treat as MM/DD/yyyy.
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
      return isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    if (typeof input?.format === 'function') {
      // moment-like objects
      const formatted = input.format('YYYY-MM-DD');
      return /^\d{4}-\d{2}-\d{2}$/.test(formatted) ? formatted : '';
    }

    if (input instanceof Date) {
      if (isNaN(input.getTime())) return '';
      // Use UTC day to avoid timezone shifting from moment.utc(true) -> Date conversion.
      return input.toISOString().slice(0, 10);
    }

    try {
      const d = new Date(input);
      return isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } catch {
      return '';
    }
  }

  private coerceToDate(value: any): Date | null {
    if (!value) return null;
    if (value instanceof Date) return value;

    // moment-like objects
    if (typeof value?.toDate === 'function') {
      const d = value.toDate();
      return d instanceof Date && !isNaN(d.getTime()) ? d : null;
    }

    // If it comes as a string (gc-mask-date-input often returns dd/MM/yyyy on blur)
    if (typeof value === 'string') {
      const dmY = value.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
      if (dmY) {
        const day = Number(dmY[1]);
        const month = Number(dmY[2]);
        const year = Number(dmY[3]);
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          const d = new Date(year, month - 1, day);
          return !isNaN(d.getTime()) ? d : null;
        }
      }

      const d = new Date(value);
      return !isNaN(d.getTime()) ? d : null;
    }

    return null;
  }

  /** Export feedback data to CSV (current filters, up to 1000 rows) */
  exportCSV() {
    const filter = new Filter(1, 1000);
    const options: any = {};
    this.syncFiltersForExport();
    if (this.filterTriggerEventId) options.triggerEventId = this.filterTriggerEventId;
    if (this.filterFeedbackFormId) options.feedbackFormId = this.filterFeedbackFormId;
    if (this.filterStartDate) options.startDate = this.filterStartDate;
    if (this.filterEndDate) options.endDate = this.filterEndDate;
    
    const channelFilter = this.filtersForm.controls['Channel'].value;
    if (channelFilter) options.channel = channelFilter;
    
    this.feedbackService.getFeedbackSentList(filter, options).then((res) => {
      const items = (res.body || []) as FeedbackSentModel[];
      const rows = items.map((item) => ({
        'Patient Name': this.getPatientName(item),
        'Form Name': this.getFormName(item),
        'Trigger Event': this.getTriggerEventName(item),
        'Sent Date': this.getSendDateDisplay(item),
        'Status': this.getSentStatus(item),
        'Channel': this.getChannel(item),
      }));
      const csv = this.toCSV(rows);
      this.downloadFile(csv, 'feedback-sent-list.csv', 'text/csv;charset=utf-8;');
    });
  }

  /** Export feedback data to Excel (current filters, up to 1000 rows) */
  exportExcel() {
    const filter = new Filter(1, 1000);
    const options: any = {};
    this.syncFiltersForExport();
    if (this.filterTriggerEventId) options.triggerEventId = this.filterTriggerEventId;
    if (this.filterFeedbackFormId) options.feedbackFormId = this.filterFeedbackFormId;
    if (this.filterStartDate) options.startDate = this.filterStartDate;
    if (this.filterEndDate) options.endDate = this.filterEndDate;
    
    const channelFilter = this.filtersForm.controls['Channel'].value;
    if (channelFilter) options.channel = channelFilter;
    
    this.feedbackService.getFeedbackSentList(filter, options).then((res) => {
      const items = (res.body || []) as FeedbackSentModel[];
      const rows = items.map((item) => ({
        'Patient Name': this.getPatientName(item),
        'Form Name': this.getFormName(item),
        'Trigger Event': this.getTriggerEventName(item),
        'Sent Date': this.getSendDateDisplay(item),
        'Status': this.getSentStatus(item),
        'Channel': this.getChannel(item),
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Feedback Sent');
      XLSX.writeFile(wb, 'feedback-sent-list.xlsx');
    });
  }

  private toCSV(rows: Record<string, string>[]): string {
    if (rows.length === 0) return '';
    const headers = Object.keys(rows[0]);
    const escape = (v: string) => (v.includes(',') || v.includes('"') ? `"${String(v).replace(/"/g, '""')}"` : v);
    const line = (r: Record<string, string>) => headers.map((h) => escape(String(r[h] ?? ''))).join(',');
    return [headers.join(','), ...rows.map(line)].join('\r\n');
  }

  private downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  private syncFiltersForExport() {
    this.filterTriggerEventId = this.filtersForm.controls['TriggerEventId'].value || '';
    this.filterFeedbackFormId = this.filtersForm.controls['FeedbackFormId'].value || '';
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);
  }

  /** Download activity log as a plain-text file (one JSON object per line). */
  downloadLogFile() {
    const lines = this.logService.getAll().map((e) => JSON.stringify(e));
    const content = lines.length ? lines.join('\n') + '\n' : '';
    this.downloadFile(content || '(no log entries)\n', 'feedback-sent-activity.log', 'text/plain;charset=utf-8');
  }

  /** Download activity log as CSV. */
  downloadLogCsv() {
    const rows = this.logService.getAll().map((e: any) => ({
      'Created At': e.timestamp ? new Date(e.timestamp).toISOString() : '',
      Level: e.level ?? '',
      Event: e.event ?? '',
      Patient: e.patientName ?? '',
      Channel: e.channel ?? '',
      Trigger: e.triggerEventName ?? '',
      Delivery: e.deliveryStatus ?? '',
      Detail: e.errorMessage ?? e.detail ?? '',
    }));
    const csv = rows.length ? this.toCSV(rows as Record<string, string>[]) : 'Created At,Level,Event,Patient,Channel,Trigger,Delivery,Detail\r\n';
    this.downloadFile(csv, 'feedback-sent-activity.csv', 'text/csv;charset=utf-8;');
  }

  /** Close log detail view */
  closeLogDetail() {
    this.selectedLog = null;
  }

  /** Handle channel selection */
  onChannelSelected(value: any) {
    this.filtersForm.controls['Channel'].setValue(value || '');
    this.applyFilters();
  }

  /** Clear in-memory activity log entries */
  clearLog() {
    this.logService.clear();
  }

  getMobileNoDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.mobileNo ?? o?.MobileNo ?? '').toString().trim() || '—';
  }

  getEmailIdDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.emailId ?? o?.EmailId ?? '').toString().trim() || '—';
  }

  getCreatedAtDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    const d = o?.createdAt ?? o?.CreatedAt ?? null;
    if (!d) return '—';
    const date = typeof d === 'string' ? new Date(d) : d;
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getScheduledAtDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    const d = o?.scheduledAt ?? o?.ScheduledAt ?? null;
    if (!d) return '—';
    const date = typeof d === 'string' ? new Date(d) : d;
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getSentAtDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    const d = o?.sentAt ?? o?.SentAt ?? null;
    if (!d) return '—';
    const date = typeof d === 'string' ? new Date(d) : d;
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getDeliveryStatusDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.deliveryStatus ?? o?.DeliveryStatus ?? '').toString().trim() || '—';
  }

  getErrorMessageDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    return (o?.errorMessage ?? o?.ErrorMessage ?? '').toString().trim() || '—';
  }

  getFeedbackSubmitted(item: FeedbackSentModel): string {
    const o = item as any;
    const hasResponse = o?.feedbackResponseId ?? o?.FeedbackResponseId;
    return hasResponse ? 'Yes' : 'No';
  }
}
