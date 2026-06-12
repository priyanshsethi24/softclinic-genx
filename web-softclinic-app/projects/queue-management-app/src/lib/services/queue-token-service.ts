import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueManagementRestService } from './base/queue-management-rest-service';
import {
    QueueTokenModel, GenerateTokenRequest, GenerateTokenFromAppointmentRequest,
    CallNextRequest, CallSpecificRequest, CompleteTokenRequest, SkipTokenRequest,
    NoShowRequest, RequeueRequest, TransferQueueRequest, CancelRequest, RecallRequest,
    PagedResult, DisplayBoardResponse, QueueStatistics,
    DoctorRoomDisplayModel, LedDisplayModel, DepartmentQueueModel, ReportResponseModel
} from '../models/queue-token-model';

@Injectable()
export class QueueTokenService extends QueueManagementRestService {

    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    generateToken(request: GenerateTokenRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/generate', request);
    }

    generateFromAppointment(request: GenerateTokenFromAppointmentRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/generate-from-appointment', request);
    }

    callNext(request: CallNextRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/call-next', request);
    }

    callSpecific(request: CallSpecificRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/call-specific', request);
    }

    completeToken(request: CompleteTokenRequest): Promise<void> {
        return this.post<any>('/queue/complete', request);
    }

    skipToken(request: SkipTokenRequest): Promise<void> {
        return this.post<any>('/queue/skip', request);
    }

    noShow(request: NoShowRequest): Promise<void> {
        return this.post<any>('/queue/no-show', request);
    }

    requeueToken(request: RequeueRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/requeue', request);
    }

    transferQueue(request: TransferQueueRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/transfer', request);
    }

    cancelToken(request: CancelRequest): Promise<void> {
        return this.post<any>('/queue/cancel', request);
    }

    getDoctorQueue(doctorId: string, page: number = 1, pageSize: number = 50): Promise<PagedResult<QueueTokenModel>> {
        return this.get<PagedResult<QueueTokenModel>>(`/queue/doctor/${doctorId}?page=${page}&pageSize=${pageSize}`);
    }

    getTokenById(tokenId: string): Promise<QueueTokenModel> {
        return this.get<QueueTokenModel>(`/queue/token/${tokenId}`);
    }

    getActiveToken(patientId: string): Promise<QueueTokenModel> {
        return this.get<QueueTokenModel>(`/queue/patient/${patientId}/active-token`);
    }

    getPatientTokens(patientId: string): Promise<QueueTokenModel[]> {
        return this.get<QueueTokenModel[]>(`/queue/patient/${patientId}/tokens`);
    }

    getDisplayBoard(): Promise<DisplayBoardResponse[]> {
        return this.get<DisplayBoardResponse[]>(`/queue/display`);
    }

    getStatistics(doctorId: string, date?: string): Promise<QueueStatistics> {
        let url = `/queue/statistics/${doctorId}`;
        if (date) url += `?date=${date}`;
        return this.get<QueueStatistics>(url);
    }

    recallToken(request: RecallRequest): Promise<QueueTokenModel> {
        return this.post<QueueTokenModel>('/queue/recall', request);
    }

    markInService(tokenId: string): Promise<void> {
        return this.post<any>('/queue/in-service', { tokenId });
    }

    getDepartmentQueue(departmentId: string): Promise<DepartmentQueueModel> {
        return this.get<DepartmentQueueModel>(`/queue/department/${departmentId}`);
    }

    getDoctorRoomDisplay(doctorId: string): Promise<DoctorRoomDisplayModel> {
        return this.get<DoctorRoomDisplayModel>(`/queue/display/doctor-room/${doctorId}`);
    }

    getLedDisplay(): Promise<LedDisplayModel> {
        return this.get<LedDisplayModel>('/queue/display/led');
    }

    getReports(from?: string, to?: string): Promise<ReportResponseModel> {
        let url = '/queue/reports';
        const params = [];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        if (params.length) url += '?' + params.join('&');
        return this.get<ReportResponseModel>(url);
    }

    async getDepartmentsForQueuePicker(): Promise<{ id: string; name: string }[]> {
        try {
            const raw = await this.fetchCommonDepartmentsMaster();
            const rows = Array.isArray(raw) ? raw : (raw?.value ?? []);
            return (rows || []).map((r: any) => ({
                id: String(r.id ?? r.Id ?? '').trim(),
                name: String(r.displayName ?? r.DisplayName ?? r.name ?? r.Name ?? '').trim(),
            })).filter((d: { id: string; name: string }) => d.id && d.name).sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name));
        } catch {
            return [];
        }
    }

    async getClinicsForQueuePicker(): Promise<{ id: string; name: string }[]> {
        try {
            const base = this.environmentData.commonServiceODataUrl;
            if (!base) return [];
            const raw = await this.fetchCommonClinicsMaster();
            const rows = Array.isArray(raw) ? raw : (raw?.value ?? []);
            return (rows || []).map((r: any) => ({
                id: String(r.id ?? r.Id ?? '').trim(),
                name: String(r.displayName ?? r.DisplayName ?? r.name ?? r.Name ?? '').trim(),
            })).filter((c: { id: string; name: string }) => c.id && c.name).sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name));
        } catch {
            return [];
        }
    }
}
