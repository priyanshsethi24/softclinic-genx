import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonMethod, Filter, TableComponent } from 'pck-general-components';
import { QueueAnalyticsService } from '../../services/queue-analytics-service';
import {
    DailyReportModel,
    PeakHourAnalysisModel,
    DepartmentComparisonModel,
    DoctorPerformanceModel,
    PeakHourModel,
    NoShowAnalyticsModel,
} from '../../models/analytics-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-analytics',
    templateUrl: './queue-analytics.component.html',
    styleUrls: ['./queue-analytics.component.css'],
})
export class QueueAnalyticsComponent implements OnInit {
    @ViewChild('doctorPerfTable', { static: false }) doctorPerfTable!: TableComponent;
    @ViewChild('peakHourTable', { static: false }) peakHourTable!: TableComponent;
    @ViewChild('deptCompareTable', { static: false }) deptCompareTable!: TableComponent;
    @ViewChild('noShowDoctorTable', { static: false }) noShowDoctorTable!: TableComponent;
    @ViewChild('noShowHourTable', { static: false }) noShowHourTable!: TableComponent;

    doctorPerfRows: Array<{
        doctorName: string;
        tokensServed: number;
        avgWaitDisplay: string;
        avgServiceDisplay: string;
        noShowCount: number;
    }> = [];

    peakHourRows: Array<{
        hourDisplay: string;
        tokenCount: number;
        avgWaitDisplay: string;
    }> = [];

    deptCompareRows: Array<{
        departmentName: string;
        totalTokens: number;
        avgWaitDisplay: string;
        throughput: number;
        noShowRateDisplay: string;
    }> = [];

    noShowDoctorRows: Array<{
        doctorName: string;
        noShowCount: number;
        totalTokens: number;
        noShowRateDisplay: string;
    }> = [];

    noShowHourRows: Array<{
        hourDisplay: string;
        noShowCount: number;
    }> = [];

    noShowAnalytics: NoShowAnalyticsModel | null = null;
    dailyReport: DailyReportModel | null = null;
    peakHours: PeakHourAnalysisModel | null = null;
    departmentComparison: DepartmentComparisonModel[] = [];
    selectedDate: string = '';
    isLoading = true;

    constructor(
        private analyticsService: QueueAnalyticsService,
        public commonmethod: CommonMethod,
    ) {}

    async ngOnInit(): Promise<void> {
        await this.loadAnalytics();
        this.isLoading = false;
    }

    private mapRows(): void {
        this.doctorPerfRows = (this.dailyReport?.doctorPerformances ?? []).map((d: DoctorPerformanceModel) => ({
            doctorName: d.doctorName,
            tokensServed: d.tokensServed,
            avgWaitDisplay: `${Number(d.averageWaitTimeMinutes ?? 0).toFixed(1)} min`,
            avgServiceDisplay: `${Number(d.averageServiceTimeMinutes ?? 0).toFixed(1)} min`,
            noShowCount: d.noShowCount,
        }));

        this.peakHourRows = (this.peakHours?.hourlyBreakdown ?? []).map((h: PeakHourModel) => ({
            hourDisplay: `${h.hour}:00`,
            tokenCount: h.tokenCount,
            avgWaitDisplay: `${Number(h.averageWaitTimeMinutes ?? 0).toFixed(1)} min`,
        }));

        this.deptCompareRows = (this.departmentComparison ?? []).map((d: DepartmentComparisonModel) => ({
            departmentName: d.departmentName,
            totalTokens: d.totalTokens,
            avgWaitDisplay: `${Number(d.averageWaitTimeMinutes ?? 0).toFixed(1)} min`,
            throughput: d.throughput,
            noShowRateDisplay: `${Number(d.noShowRate ?? 0).toFixed(1)}%`,
        }));

        this.mapNoShowRows();
    }

    private normalizeNoShowPayload(raw: any): NoShowAnalyticsModel | null {
        if (raw == null) {
            return null;
        }
        const byDoc = raw.byDoctor ?? raw.ByDoctor ?? [];
        const byHr = raw.byHour ?? raw.ByHour ?? [];
        return {
            date: raw.date ?? raw.Date,
            totalNoShows: raw.totalNoShows ?? raw.TotalNoShows ?? 0,
            noShowRate: Number(raw.noShowRate ?? raw.NoShowRate ?? 0),
            byDoctor: byDoc.map((d: any) => ({
                doctorId: String(d.doctorId ?? d.DoctorId ?? ''),
                doctorName: String(d.doctorName ?? d.DoctorName ?? ''),
                noShowCount: Number(d.noShowCount ?? d.NoShowCount ?? 0),
                totalTokens: Number(d.totalTokens ?? d.TotalTokens ?? 0),
                noShowRate: Number(d.noShowRate ?? d.NoShowRate ?? 0),
            })),
            byHour: byHr.map((h: any) => ({
                hour: Number(h.hour ?? h.Hour ?? 0),
                noShowCount: Number(h.noShowCount ?? h.NoShowCount ?? 0),
            })),
        };
    }

    private mapNoShowRows(): void {
        const ns = this.noShowAnalytics;
        this.noShowDoctorRows = (ns?.byDoctor ?? []).map((d) => ({
            doctorName: d.doctorName,
            noShowCount: d.noShowCount,
            totalTokens: d.totalTokens,
            noShowRateDisplay: `${Number(d.noShowRate ?? 0).toFixed(1)}%`,
        }));
        this.noShowHourRows = (ns?.byHour ?? []).map((h) => ({
            hourDisplay: `${h.hour}:00`,
            noShowCount: h.noShowCount,
        }));
    }

    private initTables(): void {
        if (this.doctorPerfTable) {
            this.doctorPerfTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.doctorPerfRows, f)));
            void this.doctorPerfTable.refresh();
        }
        if (this.peakHourTable) {
            this.peakHourTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.peakHourRows, f)));
            void this.peakHourTable.refresh();
        }
        if (this.deptCompareTable) {
            this.deptCompareTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.deptCompareRows, f)));
            void this.deptCompareTable.refresh();
        }
        if (this.noShowDoctorTable) {
            this.noShowDoctorTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.noShowDoctorRows, f)));
            void this.noShowDoctorTable.refresh();
        }
        if (this.noShowHourTable) {
            this.noShowHourTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.noShowHourRows, f)));
            void this.noShowHourTable.refresh();
        }
    }

    async loadAnalytics(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            const [daily, peak, dept, noShowRaw] = await Promise.all([
                this.analyticsService.getDailyReport(this.selectedDate || undefined),
                this.analyticsService.getPeakHours(this.selectedDate || undefined),
                this.analyticsService.getDepartmentComparison(),
                this.analyticsService.getNoShowAnalytics(this.selectedDate || undefined),
            ]);
            this.dailyReport = daily;
            this.peakHours = peak;
            this.departmentComparison = dept || [];
            this.noShowAnalytics = this.normalizeNoShowPayload(noShowRaw);
            this.mapRows();
            setTimeout(() => this.initTables(), 0);
        } catch (error) {
            console.error('Error loading analytics:', error);
            this.dailyReport = null;
            this.peakHours = null;
            this.departmentComparison = [];
            this.noShowAnalytics = null;
            this.doctorPerfRows = [];
            this.peakHourRows = [];
            this.deptCompareRows = [];
            this.noShowDoctorRows = [];
            this.noShowHourRows = [];
            setTimeout(() => this.initTables(), 0);
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    async onDateChange(): Promise<void> {
        this.isLoading = true;
        await this.loadAnalytics();
        this.isLoading = false;
    }
}
