import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { PayScaletypeMaster } from '../models/pay-scaletype-master';
import { HolidayMaster } from '../models/holiday-master';


@Injectable()
export class HolidayMasterService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getHolidayMaster(filter: Filter, selectedId: string = ''): Promise<HttpResponse<HolidayMaster>> {
        let url = `/HolidayMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<HolidayMaster>(url);
    }

    getHolidayMasterById(id: string): Promise<HolidayMaster> {
        let url = `/HolidayMaster/${id}`;
        return super.get<HolidayMaster>(url);
    }

    update(entity: HolidayMaster): Promise<void> {
        var path = `/HolidayMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: HolidayMaster): Promise<void> {
        var path = `/HolidayMaster/`;
        return this.post(path, entity);
    }

}
