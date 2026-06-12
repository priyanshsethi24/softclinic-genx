export interface DailyReportModel {
    date: Date;
    totalTokens: number;
    completedTokens: number;
    noShowTokens: number;
    cancelledTokens: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
    noShowRate: number;
    doctorPerformances: DoctorPerformanceModel[];
}

export interface DoctorPerformanceModel {
    doctorId: string;
    doctorName: string;
    tokensServed: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
    noShowCount: number;
}

export interface PeakHourAnalysisModel {
    date: Date;
    hourlyBreakdown: PeakHourModel[];
    peakHour: number;
    peakHourTokenCount: number;
}

export interface PeakHourModel {
    hour: number;
    tokenCount: number;
    averageWaitTimeMinutes: number;
}

export interface DepartmentComparisonModel {
    departmentId: string;
    departmentName: string;
    totalTokens: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
    noShowCount: number;
    noShowRate: number;
    throughput: number;
}

export interface NoShowByDoctorModel {
    doctorId: string;
    doctorName: string;
    noShowCount: number;
    totalTokens: number;
    noShowRate: number;
}

export interface NoShowByHourModel {
    hour: number;
    noShowCount: number;
}

export interface NoShowAnalyticsModel {
    date: Date | string;
    totalNoShows: number;
    noShowRate: number;
    byDoctor: NoShowByDoctorModel[];
    byHour: NoShowByHourModel[];
}
