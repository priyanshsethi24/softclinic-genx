import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { PayScaletypeMaster } from '../models/pay-scaletype-master';
import { LeaveReasonMaster } from '../models/leave-reason-master';

@Injectable()
export class LeaveReasonMasterService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getLeaveReasonMaster(filter: Filter, selectedId: string = '', leaveTypeId: string = ''): Promise<HttpResponse<LeaveReasonMaster>> {
        let url = `/LeaveReasonMaster?selectedId=` + selectedId + `&leaveTypeId=` + leaveTypeId + `&` + filter.getQueryString();
        return super.getResponse<LeaveReasonMaster>(url);
    }

    getLeaveReasonById(id: string): Promise<LeaveReasonMaster> {
        let url = `/LeaveReasonMaster/${id}`;
        return super.get<LeaveReasonMaster>(url);
    }

    update(entity: LeaveReasonMaster): Promise<void> {
        var path = `/LeaveReasonMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: LeaveReasonMaster): Promise<void> {
        var path = `/LeaveReasonMaster/`;
        return this.post(path, entity);
    }
}
