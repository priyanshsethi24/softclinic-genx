import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { FeedbackService } from '../../services/feedback.service';
import { FeedbackFormService } from '../../services/feedback-form.service';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { FeedbackSentModel, TriggerEventModel, FeedbackAnalyticsModel } from '../../models/feedback.model';
import { FeedbackFormModel } from '../../models/feedback-form.model';

@Component({
  selector: 'app-feedback-dashboard',
  templateUrl: './feedback-dashboard.component.html',
  styleUrls: ['./feedback-dashboard.component.scss'],
})
export class FeedbackDashboardComponent implements OnInit, OnDestroy {
  private langSub?: Subscription;
  isLoading = false;
  totalCount = 0;
  tableData: any[] = [];
  pageSize = 10;
  pageIndex = 0;

  triggerEvents: TriggerEventModel[] = [];
  feedbackForms: FeedbackFormModel[] = [];

  filtersForm = new FormGroup({
    TriggerEventId: new FormControl(''),
    FeedbackFormId: new FormControl(''),
    Duration: new FormControl('Custom'),
    StartDate: new FormControl(null),
    EndDate: new FormControl(null),
    SearchPatientName: new FormControl(''),
  });

  durationOptions: { id: string; displayName: string }[] = [
    { id: 'Custom', displayName: 'Custom' },
    { id: 'Last 6 Months', displayName: 'Last 6 Months' },
    { id: 'Last 3 Months', displayName: 'Last 3 Months' },
    { id: 'Last 30 Days', displayName: 'Last 30 Days' },
    { id: 'Last 7 Days', displayName: 'Last 7 Days' },
  ];

  filterTriggerEventId = '';
  filterFeedbackFormId = '';
  filterStartDate = '';
  filterEndDate = '';
  searchPatientName = '';

  analytics: FeedbackAnalyticsModel | null = null;
  analyticsLoading = false;

  chartView: [number, number] = [450, 280];
  barChartColorScheme = { domain: ['#b39ddb', '#9575cd', '#7e57c2'] };
  pieChartColorScheme = { domain: ['#66bb6a', '#43a047', '#2e7d32'] };

  /** Cached for template; updated only when analytics changes to avoid re-running on every change detection */
  barChartData: { name: string; value: number }[] = [{ name: 'No data', value: 0 }];
  donutChartData: { name: string; value: number }[] = [{ name: 'No data', value: 1 }];

  constructor(
    private feedbackService: FeedbackService,
    private feedbackFormService: FeedbackFormService,
    public translation: ResourceTranslationService,
    private cdr: ChangeDetectorRef
  ) { }

  /** Resolves l10n keys; trims `missingValue` (a single space) from app config so UI never looks empty. */
  resolveLabel(key: string, fallback: string): string {
    const t = (this.translation.translate(key) || '').trim();
    return t || fallback;
  }

  ngOnInit() {
    this.langSub = this.translation.onChangeLanguage?.subscribe(() => this.cdr.markForCheck());
    this.loadTriggerEvents();
    this.loadFeedbackForms();
    this.loadAnalytics();
    this.loadTableData();
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  loadTableData() {
    const filter = new Filter(this.pageIndex + 1, this.pageSize);
    this.fetchTableRows(filter).then((res) => {
      this.tableData = res?.body || [];
      const totalHeader = res?.headers?.get?.('TotalCount');
      this.totalCount = totalHeader ? parseInt(totalHeader, 10) : this.tableData.length;
    });
  }

  openFeedbackLink(row: any) {
    const link = (row?.feedbackLink ?? '').toString().trim();
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
  }

  get totalPages(): number {
    return this.pageSize <= 0 ? 1 : Math.ceil(this.totalCount / this.pageSize);
  }
  get fromRecord(): number {
    return this.totalCount === 0 ? 0 : this.pageIndex * this.pageSize + 1;
  }
  get toRecord(): number {
    return Math.min((this.pageIndex + 1) * this.pageSize, this.totalCount);
  }
  prevPage() {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadTableData();
    }
  }
  nextPage() {
    if (this.pageIndex < this.totalPages - 1) {
      this.pageIndex++;
      this.loadTableData();
    }
  }

  loadTriggerEvents() {
    const filter = new Filter(1, 500);
    this.feedbackService.getTriggerEvents(filter).then(
      (res) => {
        this.triggerEvents = (res.body || []).map((t: TriggerEventModel) => ({
          ...t,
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
    this.filterTriggerEventId = this.filtersForm.controls['TriggerEventId'].value || '';
    this.filterFeedbackFormId = this.filtersForm.controls['FeedbackFormId'].value || '';
    this.searchPatientName = this.filtersForm.controls['SearchPatientName'].value || '';
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);

    const options: any = {};
    if (this.filterTriggerEventId) options.triggerEventId = this.filterTriggerEventId;
    if (this.filterFeedbackFormId) options.feedbackFormId = this.filterFeedbackFormId;
    if (this.filterStartDate) options.startDate = this.filterStartDate;
    if (this.filterEndDate) options.endDate = this.filterEndDate;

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
          ratingDisplay: this.getRatingDisplay(item),
        }));

        const term = (this.searchPatientName || '').trim().toLowerCase();
        if (term) {
          const filtered = mapped.filter((x) => (x.patientName || '').toLowerCase().includes(term));
          this.totalCount = filtered.length;
          this.isLoading = false;
          return { body: filtered, headers: new HttpHeaders({ TotalCount: String(filtered.length) }) };
        }

        this.totalCount = totalHeaderValue;
        this.isLoading = false;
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
    this.filterTriggerEventId = this.filtersForm.controls['TriggerEventId'].value || '';
    this.filterFeedbackFormId = this.filtersForm.controls['FeedbackFormId'].value || '';
    this.searchPatientName = this.filtersForm.controls['SearchPatientName'].value || '';
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);

    this.pageIndex = 0;
    this.loadTableData();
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

  onDurationSelected(value: any) {
    const duration = (value || 'Custom').toString();
    this.filtersForm.controls['Duration'].setValue(duration);
    if (duration !== 'Custom') {
      const end = new Date();
      const start = new Date();
      if (duration === 'Last 7 Days') start.setDate(start.getDate() - 7);
      else if (duration === 'Last 30 Days') start.setDate(start.getDate() - 30);
      else if (duration === 'Last 3 Months') start.setMonth(start.getMonth() - 3);
      else if (duration === 'Last 6 Months') start.setMonth(start.getMonth() - 6);
      else return;
      this.filtersForm.controls['StartDate'].setValue(start);
      this.filtersForm.controls['EndDate'].setValue(end);
    }
    this.applyFilters();
  }

  onStartDateValueChange() { this.applyFilters(); }
  onEndDateValueChange() { this.applyFilters(); }

  onPatientNameTextChange(event: { value: string }) {
    this.filtersForm.controls['SearchPatientName'].setValue(event?.value || '');
    this.applyFilters();
  }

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
        this.updateChartData();
      },
      () => {
        this.analytics = null;
        this.analyticsLoading = false;
        this.updateChartData();
      }
    );
  }

  /** Update cached chart arrays only when analytics changes (avoids getters on every CD). */
  private updateChartData(): void {
    const a = this.analytics;
    const summary = a?.formWiseSummary;
    if (summary && summary.length) {
      this.barChartData = summary
        .filter((s) => s.averageRating != null && !isNaN(s.averageRating))
        .map((s) => ({ name: s.formName || 'Unknown', value: Number(s.averageRating) }));
    } else {
      const avg = a?.averageRating;
      this.barChartData = avg != null && !isNaN(avg)
        ? [{ name: 'Average Rating', value: Number(avg) }]
        : [{ name: 'No data', value: 0 }];
    }
    const total = a?.totalResponses ?? 0;
    const avg = a?.averageRating;
    if (total > 0 && avg != null) {
      const five = Math.round(total * Math.min(1, (avg - 3) / 2));
      const four = Math.max(0, total - five);
      this.donutChartData = [
        { name: '4 Stars', value: four },
        { name: '5 Stars', value: five },
      ].filter((d) => d.value > 0);
    } else if (total > 0) {
      this.donutChartData = [{ name: 'Responses', value: total }];
    } else {
      this.donutChartData = [{ name: 'No data', value: 1 }];
    }
  }

  clearFilters() {
    this.filtersForm.controls['TriggerEventId'].setValue('');
    this.filtersForm.controls['FeedbackFormId'].setValue('');
    this.filtersForm.controls['Duration'].setValue('Custom');
    this.filtersForm.controls['StartDate'].setValue(null);
    this.filtersForm.controls['EndDate'].setValue(null);
    this.filtersForm.controls['SearchPatientName'].setValue('');
    this.filterTriggerEventId = '';
    this.filterFeedbackFormId = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.searchPatientName = '';
    this.pageIndex = 0;
    this.loadTableData();
    this.loadAnalytics();
  }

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

  getRatingDisplay(item: FeedbackSentModel): string {
    const o = item as any;
    const r = o?.rating ?? o?.averageRating ?? o?.Rating;
    if (r != null && !isNaN(Number(r))) return `${Number(r)}/5`;
    return '—';
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
      const dmY = input.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
      if (dmY) {
        const [, day, month, year] = dmY;
        return `${year}-${month}-${day}`;
      }
    }
    if (typeof input === 'object' && input instanceof Date) {
      const y = input.getFullYear();
      const m = String(input.getMonth() + 1).padStart(2, '0');
      const d = String(input.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    try {
      const d = new Date(input);
      if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    } catch (_) { }
    return '';
  }
}
