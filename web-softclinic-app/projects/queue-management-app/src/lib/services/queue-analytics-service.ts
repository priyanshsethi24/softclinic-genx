import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueManagementRestService } from './base/queue-management-rest-service';
import {
    DailyReportModel,
    PeakHourAnalysisModel,
    DepartmentComparisonModel,
    NoShowAnalyticsModel,
} from '../models/analytics-model';

@Injectable()
export class QueueAnalyticsService extends QueueManagementRestService {

    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDailyReport(date?: string): Promise<DailyReportModel> {
        let url = '/analytics/daily-report';
        if (date) url += `?date=${date}`;
        return this.get<DailyReportModel>(url);
    }

    getPeakHours(date?: string): Promise<PeakHourAnalysisModel> {
        let url = '/analytics/peak-hours';
        if (date) url += `?date=${date}`;
        return this.get<PeakHourAnalysisModel>(url);
    }

    getDepartmentComparison(from?: string, to?: string): Promise<DepartmentComparisonModel[]> {
        let url = '/analytics/department-comparison';
        const params = [];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        if (params.length) url += '?' + params.join('&');
        return this.get<DepartmentComparisonModel[]>(url);
    }

    getNoShowAnalytics(date?: string): Promise<NoShowAnalyticsModel> {
        let url = '/analytics/no-show';
        if (date) url += `?date=${date}`;
        return this.get<NoShowAnalyticsModel>(url);
    }
}
