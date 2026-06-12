import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { PayScaletypeMaster } from '../models/pay-scaletype-master';
import { LeavetypeMaster } from '../models/LeavetypeMaster';

@Injectable()
export class LeavetypeMasterService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getLeavetypemaster(filter: Filter, selectedId: string = ''): Promise<HttpResponse<LeavetypeMaster>> {
        let url = `/LeavetypeMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<LeavetypeMaster>(url);
    }

    getLeavetypemasterById(id: string): Promise<LeavetypeMaster> {
        let url = `/LeavetypeMaster/${id}`;
        return super.get<LeavetypeMaster>(url);
    }

    update(entity: LeavetypeMaster): Promise<void> {
        var path = `/LeavetypeMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: LeavetypeMaster): Promise<void> {
        var path = `/LeavetypeMaster/`;
        return this.post(path, entity);
    }

}
