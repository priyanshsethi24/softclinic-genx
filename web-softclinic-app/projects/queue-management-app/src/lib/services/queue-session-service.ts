import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueManagementRestService } from './base/queue-management-rest-service';
import { QueueSessionModel } from '../models/queue-session-model';

@Injectable()
export class QueueSessionService extends QueueManagementRestService {

    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    openSession(request: QueueSessionModel): Promise<QueueSessionModel> {
        return this.post<QueueSessionModel>('/session/open', request);
    }

    closeSession(sessionId: string): Promise<void> {
        return this.post<any>(`/session/${sessionId}/close`, {});
    }

    pauseSession(sessionId: string): Promise<void> {
        return this.post<any>(`/session/${sessionId}/pause`, {});
    }

    resumeSession(sessionId: string): Promise<void> {
        return this.post<any>(`/session/${sessionId}/resume`, {});
    }

    /** Resolves to null when the doctor has no open session for the day (API returns 200 + null). */
    getCurrentSession(doctorId: string, date?: string): Promise<QueueSessionModel | null> {
        let url = `/session/current?doctorId=${doctorId}`;
        if (date) url += `&date=${date}`;
        return this.get<QueueSessionModel | null>(url);
    }
}
