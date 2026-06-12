import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DurationmasterModel } from '../models/durationmaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DurationmasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDurationMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DurationmasterModel>> {
        let url = `/durationmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DurationmasterModel>(url);
    }

    getDurationMaster(id: string): Promise<DurationmasterModel> {
        let url = `/durationmaster/${id}`;
        return super.get<DurationmasterModel>(url);
    }

    remove(id: string) {
        var path = `/durationmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: DurationmasterModel): Promise<void> {
        var path = `/durationmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DurationmasterModel): Promise<void> {
        var path = `/durationmaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/durationmasters", filter, selector, skipDeleted);
    }

}