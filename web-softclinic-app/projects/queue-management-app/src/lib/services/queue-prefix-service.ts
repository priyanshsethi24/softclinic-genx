import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueManagementRestService } from './base/queue-management-rest-service';
import { QueuePrefixModel } from '../models/queue-prefix-model';

@Injectable()
export class QueuePrefixService extends QueueManagementRestService {

    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAll(): Promise<any> {
        return this.fetch_Odata('queueprefixs', '', '', true);
    }

    getById(id: string): Promise<QueuePrefixModel> {
        return this.get<QueuePrefixModel>(`/queueprefix/${id}`);
    }

    create(request: QueuePrefixModel): Promise<QueuePrefixModel> {
        return this.post<QueuePrefixModel>('/queueprefix', request);
    }

    update(id: string, request: QueuePrefixModel): Promise<void> {
        return this.put(`/queueprefix/${id}`, request);
    }

    deletePrefix(id: string): Promise<void> {
        return this.delete(`/queueprefix/${id}`, {});
    }

    getDepartments(): Promise<any> {
        return this.fetchCommonDepartmentsMaster();
    }
}
