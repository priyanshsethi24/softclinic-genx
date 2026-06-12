import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { BiopsytypemasterModel } from '../models/biopsytypemaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class BiopsytypemasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getBiopsytypeMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BiopsytypemasterModel>> {
        let url = `/biopsytypemaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BiopsytypemasterModel>(url);
    }

    getBiopsytypeMaster(id: string): Promise<BiopsytypemasterModel> {
        let url = `/biopsytypemaster/${id}`;
        return super.get<BiopsytypemasterModel>(url);
    }

    remove(id: string) {
        var path = `/biopsytypemaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: BiopsytypemasterModel): Promise<void> {
        var path = `/biopsytypemaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BiopsytypemasterModel): Promise<void> {
        var path = `/biopsytypemaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/biopsytypemasters", filter, selector, skipDeleted);
    }
}
