import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from './base/hr-rest-service';
import { EmployeeLeaveRequest } from '../models/employee-leave-request';

@Injectable()
export class EmployeeLeaveRequestService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeLeaveRequest(filter: Filter, selectedId: string = '', employeeId: string = '', leaveTypeId: string = '', leaveReasonId: string = '', startDate: string = '', endDate: string = ''): Promise<HttpResponse<EmployeeLeaveRequest>> {
        let url = `/EmployeeLeaveRequest?selectedId=` + selectedId + `&employeeId=` + employeeId + `&leaveTypeId=` + leaveTypeId + `&leaveReasonId=` + leaveReasonId + `&startDate=` + startDate + `&endDate=` + endDate + `&` + filter.getQueryString();
        return super.getResponse<EmployeeLeaveRequest>(url);
    }

    getEmployeeLeaveRequestById(id: string): Promise<EmployeeLeaveRequest> {
        let url = `/EmployeeLeaveRequest/${id}`;
        return super.get<EmployeeLeaveRequest>(url);
    }

    update(entity: EmployeeLeaveRequest): Promise<void> {
        var path = `/EmployeeLeaveRequest/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeLeaveRequest): Promise<void> {
        var path = `/EmployeeLeaveRequest/`;
        return this.post(path, entity);
    }
}
