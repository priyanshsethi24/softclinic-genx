import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ResourceTranslationService } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { NpsAnalyticsService, NpsBreakdown } from '../../services/nps-analytics.service';
import { FeedbackAnalyticsModel, FeedbackVisitType, NpsTrendPoint, VisitTypeSummaryModel } from '../../models/feedback.model';

@Component({
  selector: 'app-satisfaction-trends',
  templateUrl: './satisfaction-trends.component.html',
  styleUrls: ['./satisfaction-trends.component.scss'],
})
export class SatisfactionTrendsComponent implements OnInit, OnDestroy {
  private langSub?: Subscription;

  isLoading = false;
  analytics: FeedbackAnalyticsModel | null = null;

  filtersForm = new FormGroup({
    Duration: new FormControl('Last 30 Days'),
    StartDate: new FormControl(null),
    EndDate: new FormControl(null),
    VisitType: new FormControl(''),
  });

  filterStartDate = '';
  filterEndDate = '';
  filterVisitType: FeedbackVisitType | '' = '';

  durationOptions: { id: string; displayName: string }[] = [
    { id: 'Last 7 Days', displayName: 'Last 7 Days' },
    { id: 'Last 30 Days', displayName: 'Last 30 Days' },
    { id: 'Last 3 Months', displayName: 'Last 3 Months' },
    { id: 'Last 6 Months', displayName: 'Last 6 Months' },
    { id: 'Custom', displayName: 'Custom' },
  ];

  visitTypeOptions: { id: string; displayName: string }[] = [
    { id: '', displayName: 'All Types' },
    { id: 'OPD', displayName: 'OPD' },
    { id: 'IPD', displayName: 'IPD / Discharge' },
    { id: 'Telemedicine', displayName: 'Telemedicine' },
    { id: 'Consultation', displayName: 'Consultation' },
  ];

  // ── Chart data (ngx-charts format) ──────────────────────────
  chartView: [number, number] = [700, 280];
  smallChartView: [number, number] = [320, 200];

  /** NPS trend — multi-line: NPS, Promoters%, Detractors% */
  npsTrendLineData: { name: string; series: { name: string; value: number }[] }[] = [];

  /** Rating trend — single line */
  ratingTrendLineData: { name: string; series: { name: string; value: number }[] }[] = [];

  /** Visit-type bar chart */
  visitTypeBarData: { name: string; value: number }[] = [];

  /** NPS breakdown stacked bar */
  npsBreakdownData: { name: string; value: number }[] = [];

  lineColorScheme = { domain: ['#5c6bc0', '#43a047', '#ef5350'] };
  ratingColorScheme = { domain: ['#42a5f5'] };
  visitColorScheme = { domain: ['#26a69a', '#5c6bc0', '#ffa726', '#ab47bc'] };
  npsColorScheme = { domain: ['#43a047', '#ffa726', '#ef5350'] };

  /** Computed NPS breakdown from analytics data */
  npsBreakdown: NpsBreakdown | null = null;

  constructor(
    private feedbackService: FeedbackService,
    public npsService: NpsAnalyticsService,
    public translation: ResourceTranslationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.langSub = this.translation.onChangeLanguage?.subscribe(() => this.cdr.markForCheck());
    this.setDuration('Last 30 Days');
    this.loadData();
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  private setDuration(duration: string): void {
    const end = new Date();
    const start = new Date();
    if (duration === 'Last 7 Days') start.setDate(start.getDate() - 7);
    else if (duration === 'Last 30 Days') start.setDate(start.getDate() - 30);
    else if (duration === 'Last 3 Months') start.setMonth(start.getMonth() - 3);
    else if (duration === 'Last 6 Months') start.setMonth(start.getMonth() - 6);
    this.filterStartDate = start.toISOString().slice(0, 10);
    this.filterEndDate = end.toISOString().slice(0, 10);
    this.filtersForm.controls['StartDate'].setValue(start as any);
    this.filtersForm.controls['EndDate'].setValue(end as any);
  }

  loadData(): void {
    this.isLoading = true;
    const visitType = this.filterVisitType || undefined;
    this.feedbackService
      .getFeedbackAnalytics(this.filterStartDate, this.filterEndDate, {
        visitType: visitType as FeedbackVisitType | undefined,
      })
      .then(
        (data) => {
          this.analytics = data;
          this.buildCharts();
          this.isLoading = false;
        },
        () => {
          this.analytics = null;
          this.isLoading = false;
        }
      );
  }

  private buildCharts(): void {
    const a = this.analytics;
    if (!a) { this.clearCharts(); return; }

    // NPS breakdown
    if (a.promoterCount != null || a.passiveCount != null || a.detractorCount != null) {
      const p = a.promoterCount ?? 0;
      const ps = a.passiveCount ?? 0;
      const d = a.detractorCount ?? 0;
      this.npsBreakdown = this.npsService.breakdown(
        [
          ...Array(p).fill(10),
          ...Array(ps).fill(8),
          ...Array(d).fill(3),
        ]
      );
      this.npsBreakdownData = this.npsService.toNpsBreakdownChartData(this.npsBreakdown);
    } else {
      this.npsBreakdown = null;
      this.npsBreakdownData = [];
    }

    // NPS trends line chart
    const trends: NpsTrendPoint[] = a.npsTrends || [];
    this.npsTrendLineData = this.npsService.toNpsTrendLineChartData(trends);

    // Rating trends line chart
    const ratingTrends = a.ratingTrends || [];
    this.ratingTrendLineData = ratingTrends.length
      ? [{ name: 'Avg Rating', series: ratingTrends.map((t) => ({ name: t.period || '', value: t.averageRating || 0 })) }]
      : [];

    // Visit type bar chart
    const vtSummary: VisitTypeSummaryModel[] = a.visitTypeWiseSummary || [];
    this.visitTypeBarData = vtSummary.map((v) => ({
      name: v.visitType,
      value: parseFloat((v.averageRating || 0).toFixed(2)),
    }));
  }

  private clearCharts(): void {
    this.npsTrendLineData = [];
    this.ratingTrendLineData = [];
    this.visitTypeBarData = [];
    this.npsBreakdownData = [];
    this.npsBreakdown = null;
  }

  // ── Filter handlers ──────────────────────────────────────────

  onDurationSelected(value: any): void {
    const duration = (value || 'Last 30 Days').toString();
    if (duration !== 'Custom') {
      this.setDuration(duration);
    }
    this.filtersForm.controls['Duration'].setValue(duration);
    this.loadData();
  }

  onVisitTypeSelected(value: any): void {
    this.filterVisitType = (value || '') as FeedbackVisitType | '';
    this.filtersForm.controls['VisitType'].setValue(value || '');
    this.loadData();
  }

  onStartDateValueChange(): void {
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.loadData();
  }

  onEndDateValueChange(): void {
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);
    this.loadData();
  }

  clearFilters(): void {
    this.filterVisitType = '';
    this.filtersForm.controls['VisitType'].setValue('');
    this.setDuration('Last 30 Days');
    this.loadData();
  }

  // ── KPI accessors ────────────────────────────────────────────

  get currentNps(): string {
    return this.npsService.formatNps(this.analytics?.npsScore ?? null);
  }

  get npsClass(): string {
    return this.npsService.scoreClass(this.analytics?.npsScore ?? null);
  }

  get promoterPct(): string {
    if (!this.npsBreakdown || !this.npsBreakdown.totalRespondents) return '—';
    return `${this.npsBreakdown.promoterPct.toFixed(1)}%`;
  }

  get passivePct(): string {
    if (!this.npsBreakdown || !this.npsBreakdown.totalRespondents) return '—';
    return `${this.npsBreakdown.passivePct.toFixed(1)}%`;
  }

  get detractorPct(): string {
    if (!this.npsBreakdown || !this.npsBreakdown.totalRespondents) return '—';
    return `${this.npsBreakdown.detractorPct.toFixed(1)}%`;
  }

  get totalResponses(): number {
    return this.analytics?.totalResponses ?? 0;
  }

  get averageRating(): string {
    const r = this.analytics?.averageRating;
    return r != null ? `${r.toFixed(2)}/5` : '—';
  }

  get responseRate(): string {
    const a = this.analytics;
    if (!a) return '—';
    const total = (a.totalResponses ?? 0) + (a.pendingFeedback ?? 0);
    if (total === 0) return '0%';
    return `${(((a.totalResponses ?? 0) / total) * 100).toFixed(1)}%`;
  }

  // ── Helpers ──────────────────────────────────────────────────

  visitTypeSummaryRow(visitType: string): VisitTypeSummaryModel | null {
    return (this.analytics?.visitTypeWiseSummary || []).find((v) => v.visitType === visitType) || null;
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
    if (input instanceof Date && !isNaN(input.getTime())) return input.toISOString().slice(0, 10);
    try { const d = new Date(input); if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10); } catch (_) {}
    return '';
  }
}
