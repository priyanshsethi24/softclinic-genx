import { formatDate } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonMethod, Filter, TableComponent } from 'pck-general-components';
import { QueueTokenService } from '../../services/queue-token-service';
import {
    ReportResponseModel,
    DepartmentReportModel,
    DoctorReportModel,
    DailyTokenCountModel,
} from '../../models/queue-token-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-reports',
    templateUrl: './queue-reports.component.html',
    styleUrls: ['./queue-reports.component.css'],
})
export class QueueReportsComponent implements OnInit {
    @ViewChild('departmentWiseTable', { static: false }) departmentWiseTable!: TableComponent;
    @ViewChild('doctorWiseTable', { static: false }) doctorWiseTable!: TableComponent;
    @ViewChild('dailyTokenTable', { static: false }) dailyTokenTable!: TableComponent;

    departmentRows: Array<{
        departmentName: string;
        totalTokens: number;
        completedTokens: number;
        skippedTokens: number;
        noShowTokens: number;
        avgWaitDisplay: string;
        avgServiceDisplay: string;
    }> = [];

    doctorRows: Array<{
        doctorName: string;
        totalTokens: number;
        completedTokens: number;
        skippedTokens: number;
        noShowTokens: number;
        avgWaitDisplay: string;
        avgServiceDisplay: string;
    }> = [];

    dailyRows: Array<{
        dateDisplay: string;
        totalTokens: number;
        completedTokens: number;
        skippedTokens: number;
        noShowTokens: number;
    }> = [];

    report: ReportResponseModel | null = null;
    fromDate: string = '';
    toDate: string = '';
    isLoading = true;

    constructor(
        private tokenService: QueueTokenService,
        public commonmethod: CommonMethod,
    ) {}

    async ngOnInit(): Promise<void> {
        const today = new Date().toISOString().split('T')[0];
        this.fromDate = today;
        this.toDate = today;
        await this.loadReport();
        this.isLoading = false;
    }

    private mapRows(): void {
        this.departmentRows = (this.report?.departmentWise ?? []).map((d: DepartmentReportModel) => ({
            departmentName: d.departmentName,
            totalTokens: d.totalTokens,
            completedTokens: d.completedTokens,
            skippedTokens: d.skippedTokens,
            noShowTokens: d.noShowTokens,
            avgWaitDisplay: `${Number(d.averageWaitTimeMinutes ?? 0).toFixed(1)} min`,
            avgServiceDisplay: `${Number(d.averageServiceTimeMinutes ?? 0).toFixed(1)} min`,
        }));

        this.doctorRows = (this.report?.doctorWise ?? []).map((d: DoctorReportModel) => ({
            doctorName: d.doctorName,
            totalTokens: d.totalTokens,
            completedTokens: d.completedTokens,
            skippedTokens: d.skippedTokens,
            noShowTokens: d.noShowTokens,
            avgWaitDisplay: `${Number(d.averageWaitTimeMinutes ?? 0).toFixed(1)} min`,
            avgServiceDisplay: `${Number(d.averageServiceTimeMinutes ?? 0).toFixed(1)} min`,
        }));

        this.dailyRows = (this.report?.dailyTokenCounts ?? []).map((d: DailyTokenCountModel) => {
            const dt = d.date ? new Date(d.date as unknown as string | number | Date) : null;
            const dateDisplay =
                dt && !isNaN(dt.getTime()) ? formatDate(dt, 'mediumDate', 'en-US') : '';
            return {
                dateDisplay,
                totalTokens: d.totalTokens,
                completedTokens: d.completedTokens,
                skippedTokens: d.skippedTokens,
                noShowTokens: d.noShowTokens,
            };
        });
    }

    private initTables(): void {
        if (this.departmentWiseTable) {
            this.departmentWiseTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.departmentRows, f)));
            void this.departmentWiseTable.refresh();
        }
        if (this.doctorWiseTable) {
            this.doctorWiseTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.doctorRows, f)));
            void this.doctorWiseTable.refresh();
        }
        if (this.dailyTokenTable) {
            this.dailyTokenTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.dailyRows, f)));
            void this.dailyTokenTable.refresh();
        }
    }

    async loadReport(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            this.report = await this.tokenService.getReports(this.fromDate || undefined, this.toDate || undefined);
            this.mapRows();
            setTimeout(() => this.initTables(), 0);
        } catch (error) {
            console.error('Error loading report:', error);
            this.report = null;
            this.departmentRows = [];
            this.doctorRows = [];
            this.dailyRows = [];
            setTimeout(() => this.initTables(), 0);
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    async onDateChange(): Promise<void> {
        this.isLoading = true;
        await this.loadReport();
        this.isLoading = false;
    }
}
