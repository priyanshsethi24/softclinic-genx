import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { PayScaletypeMaster } from '../models/pay-scaletype-master';
import { ShiftMaster } from '../models/ShiftMaster';

@Injectable()
export class ShiftMasterService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getShiftMaster(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ShiftMaster>> {
        let url = `/ShiftMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ShiftMaster>(url);
    }

    getShiftMasterById(id: string): Promise<ShiftMaster> {
        let url = `/ShiftMaster/${id}`;
        return super.get<ShiftMaster>(url);
    }

    update(entity: ShiftMaster): Promise<void> {
        var path = `/ShiftMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ShiftMaster): Promise<void> {
        var path = `/ShiftMaster/`;
        return this.post(path, entity);
    }

}
