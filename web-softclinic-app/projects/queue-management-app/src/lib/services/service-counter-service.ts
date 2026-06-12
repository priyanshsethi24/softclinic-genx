import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueManagementRestService } from './base/queue-management-rest-service';
import { ServiceCounterModel, CreateServiceCounterRequest, AssignCounterRequest } from '../models/service-counter-model';

@Injectable()
export class ServiceCounterService extends QueueManagementRestService {

    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAll(): Promise<ServiceCounterModel[]> {
        return this.get<ServiceCounterModel[]>('/servicecounter');
    }

    getById(id: string): Promise<ServiceCounterModel> {
        return this.get<ServiceCounterModel>(`/servicecounter/${id}`);
    }

    getAvailable(departmentId?: string): Promise<ServiceCounterModel[]> {
        let url = '/servicecounter/available';
        if (departmentId) url += `?departmentId=${departmentId}`;
        return this.get<ServiceCounterModel[]>(url);
    }

    create(request: CreateServiceCounterRequest): Promise<ServiceCounterModel> {
        return this.post<ServiceCounterModel>('/servicecounter', request);
    }

    update(id: string, request: CreateServiceCounterRequest): Promise<ServiceCounterModel> {
        return this.putWithResult<ServiceCounterModel>(`/servicecounter/${id}`, request);
    }

    deleteCounter(id: string): Promise<void> {
        return this.delete(`/servicecounter/${id}`, {});
    }

    openCounter(id: string): Promise<void> {
        return this.post<any>(`/servicecounter/${id}/open`, {});
    }

    closeCounter(id: string): Promise<void> {
        return this.post<any>(`/servicecounter/${id}/close`, {});
    }

    breakCounter(id: string): Promise<void> {
        return this.post<any>(`/servicecounter/${id}/break`, {});
    }

    assignCounter(request: AssignCounterRequest): Promise<void> {
        return this.post<any>('/servicecounter/assign', request);
    }

    getDepartments(): Promise<any> {
        return this.fetchCommonDepartmentsMaster();
    }
}
