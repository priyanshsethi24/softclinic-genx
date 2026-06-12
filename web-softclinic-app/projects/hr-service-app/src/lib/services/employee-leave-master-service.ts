import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from './base/hr-rest-service';
import { EmployeeLeaveMaster } from '../models/employee-leave-master';

@Injectable()
export class EmployeeLeaveMasterService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeLeaveMaster(filter: Filter, selectedId: string = '', employeeId: string = ''): Promise<HttpResponse<EmployeeLeaveMaster>> {
        let url = `/EmployeeLeaveMaster?selectedId=` + selectedId + `&employeeId=` + employeeId + `&` + filter.getQueryString();
        return super.getResponse<EmployeeLeaveMaster>(url);
    }

    getEmployeeLeaveMasterById(id: string): Promise<EmployeeLeaveMaster> {
        let url = `/EmployeeLeaveMaster/${id}`;
        return super.get<EmployeeLeaveMaster>(url);
    }

    update(entity: EmployeeLeaveMaster): Promise<void> {
        var path = `/EmployeeLeaveMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeLeaveMaster): Promise<void> {
        var path = `/EmployeeLeaveMaster/`;
        return this.post(path, entity);
    }

}
