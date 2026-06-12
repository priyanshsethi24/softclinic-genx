import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ResourceTranslationService } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { NpsAnalyticsService } from '../../services/nps-analytics.service';
import { DoctorFeedbackSummaryModel, FeedbackVisitType } from '../../models/feedback.model';

@Component({
  selector: 'app-doctor-feedback',
  templateUrl: './doctor-feedback.component.html',
  styleUrls: ['./doctor-feedback.component.scss'],
})
export class DoctorFeedbackComponent implements OnInit, OnDestroy {
  private langSub?: Subscription;

  isLoading = false;
  doctors: DoctorFeedbackSummaryModel[] = [];
  filteredDoctors: DoctorFeedbackSummaryModel[] = [];

  filtersForm = new FormGroup({
    DoctorName: new FormControl(''),
    VisitType: new FormControl(''),
    Duration: new FormControl('Last 3 Months'),
    StartDate: new FormControl(null),
    EndDate: new FormControl(null),
  });

  visitTypeOptions: { id: string; displayName: string }[] = [
    { id: '', displayName: 'All Visit Types' },
    { id: 'OPD', displayName: 'OPD' },
    { id: 'IPD', displayName: 'IPD' },
    { id: 'Discharge', displayName: 'Discharge' },
    { id: 'Consultation', displayName: 'Consultation' },
    { id: 'Telemedicine', displayName: 'Telemedicine' },
  ];

  filterStartDate = '';
  filterEndDate = '';
  filterVisitType: FeedbackVisitType | '' = '';
  searchDoctorName = '';

  /** ngx-charts bar data for doctor ratings */
  ratingBarData: { name: string; value: number }[] = [];
  chartColorScheme = { domain: ['#5c6bc0', '#42a5f5', '#26a69a', '#ef5350', '#ab47bc'] };
  chartView: [number, number] = [500, 280];

  /** Selected doctor for detail pane */
  selectedDoctor: DoctorFeedbackSummaryModel | null = null;

  durationOptions: { id: string; displayName: string }[] = [
    { id: 'Last 7 Days', displayName: 'Last 7 Days' },
    { id: 'Last 30 Days', displayName: 'Last 30 Days' },
    { id: 'Last 3 Months', displayName: 'Last 3 Months' },
    { id: 'Last 6 Months', displayName: 'Last 6 Months' },
    { id: 'Custom', displayName: 'Custom' },
  ];

  constructor(
    private feedbackService: FeedbackService,
    public npsService: NpsAnalyticsService,
    public translation: ResourceTranslationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.langSub = this.translation.onChangeLanguage?.subscribe(() => this.cdr.markForCheck());
    this.setDefaultDates();
    this.loadDoctors();
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  private setDefaultDates(): void {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 90);
    this.filterStartDate = start.toISOString().slice(0, 10);
    this.filterEndDate = end.toISOString().slice(0, 10);
    this.filtersForm.controls['StartDate'].setValue(start as any);
    this.filtersForm.controls['EndDate'].setValue(end as any);
  }

  loadDoctors(): void {
    this.isLoading = true;
    const visitType = (this.filterVisitType || undefined) as FeedbackVisitType | undefined;
    this.feedbackService
      .getDoctorFeedbackSummary(this.filterStartDate, this.filterEndDate, { visitType })
      .then(
        (data) => {
          this.doctors = data || [];
          this.applyClientFilters();
          this.isLoading = false;
        },
        () => {
          this.doctors = [];
          this.filteredDoctors = [];
          this.isLoading = false;
        }
      );
  }

  applyFilters(): void {
    this.filterStartDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['StartDate'].value);
    this.filterEndDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['EndDate'].value);
    this.filterVisitType = (this.filtersForm.controls['VisitType'].value || '') as FeedbackVisitType | '';
    this.searchDoctorName = (this.filtersForm.controls['DoctorName'].value || '').trim();
    this.loadDoctors();
  }

  private applyClientFilters(): void {
    const term = this.searchDoctorName.toLowerCase();
    let result = this.doctors;
    if (term) {
      result = result.filter((d) => (d.doctorName || '').toLowerCase().includes(term));
    }
    // Sort by NPS descending (best performers first)
    result = [...result].sort((a, b) => (b.npsScore ?? -200) - (a.npsScore ?? -200));
    this.filteredDoctors = result;
    this.buildChartData();
    if (this.filteredDoctors.length > 0 && !this.selectedDoctor) {
      this.selectedDoctor = this.filteredDoctors[0];
    }
  }

  private buildChartData(): void {
    this.ratingBarData = this.filteredDoctors.slice(0, 10).map((d) => ({
      name: this.shortenName(d.doctorName),
      value: parseFloat((d.averageRating || 0).toFixed(2)),
    }));
  }

  onDoctorRowClick(doctor: DoctorFeedbackSummaryModel): void {
    this.selectedDoctor = doctor;
  }

  onDurationSelected(value: any): void {
    const duration = (value || 'Last 3 Months').toString();
    this.filtersForm.controls['Duration'].setValue(duration);
    if (duration !== 'Custom') {
      const end = new Date();
      const start = new Date();
      if (duration === 'Last 7 Days') start.setDate(start.getDate() - 7);
      else if (duration === 'Last 30 Days') start.setDate(start.getDate() - 30);
      else if (duration === 'Last 3 Months') start.setMonth(start.getMonth() - 3);
      else if (duration === 'Last 6 Months') start.setMonth(start.getMonth() - 6);
      this.filtersForm.controls['StartDate'].setValue(start as any);
      this.filtersForm.controls['EndDate'].setValue(end as any);
    }
    this.applyFilters();
  }

  onVisitTypeSelected(value: any): void {
    this.filtersForm.controls['VisitType'].setValue(value || '');
    this.applyFilters();
  }

  onDoctorNameChange(event: { value: string }): void {
    this.filtersForm.controls['DoctorName'].setValue(event?.value || '');
    this.searchDoctorName = (event?.value || '').trim();
    this.applyClientFilters();
  }

  onStartDateValueChange(): void { this.applyFilters(); }
  onEndDateValueChange(): void { this.applyFilters(); }

  clearFilters(): void {
    this.filtersForm.reset({ Duration: 'Last 3 Months', DoctorName: '', VisitType: '', StartDate: null, EndDate: null });
    this.filterVisitType = '';
    this.searchDoctorName = '';
    this.selectedDoctor = null;
    this.setDefaultDates();
    this.loadDoctors();
  }

  // ── Display helpers ──────────────────────────────────────────

  formatNps(score: number | null | undefined): string {
    return this.npsService.formatNps(score);
  }

  npsClass(score: number | null | undefined): string {
    return this.npsService.scoreClass(score);
  }

  starArray(rating: number): boolean[] {
    const r = Math.round(rating || 0);
    return [1, 2, 3, 4, 5].map((n) => n <= r);
  }

  private shortenName(name: string | undefined): string {
    if (!name) return 'Unknown';
    const parts = name.replace(/^Dr\.\s*/i, '').split(' ');
    return parts.length > 1 ? `Dr. ${parts[0]} ${parts[parts.length - 1].charAt(0)}.` : name;
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
    if (input instanceof Date && !isNaN(input.getTime())) return input.toISOString().slice(0, 10);
    try { const d = new Date(input); if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10); } catch (_) {}
    return '';
  }

  get totalDoctors(): number { return this.filteredDoctors.length; }

  get topDoctorName(): string {
    const top = this.filteredDoctors[0];
    return top ? top.doctorName : '—';
  }

  get overallAvgRating(): string {
    if (!this.filteredDoctors.length) return '—';
    const avg = this.filteredDoctors.reduce((s, d) => s + (d.averageRating || 0), 0) / this.filteredDoctors.length;
    return avg.toFixed(2);
  }

  get overallNps(): string {
    const withNps = this.filteredDoctors.filter((d) => d.npsScore != null);
    if (!withNps.length) return '—';
    const avg = withNps.reduce((s, d) => s + (d.npsScore ?? 0), 0) / withNps.length;
    return this.npsService.formatNps(Math.round(avg));
  }

  get totalResponses(): number {
    return this.filteredDoctors.reduce((s, d) => s + (d.responseCount || 0), 0);
  }
}
