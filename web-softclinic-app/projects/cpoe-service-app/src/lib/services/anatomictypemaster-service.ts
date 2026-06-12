import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { AnatomictypemasterModel } from '../models/anatomictypemaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class AnatomictypemasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAnatomictypemasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<AnatomictypemasterModel>> {
        let url = `/anatomictypemaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AnatomictypemasterModel>(url);
    }

    getAnatomictypemaster(id: string): Promise<AnatomictypemasterModel> {
        let url = `/anatomictypemaster/${id}`;
        return super.get<AnatomictypemasterModel>(url);
    }

    remove(id: string) {
        var path = `/anatomictypemaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: AnatomictypemasterModel): Promise<void> {
        var path = `/anatomictypemaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AnatomictypemasterModel): Promise<void> {
        var path = `/anatomictypemaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/anatomictypemasters", filter, selector, skipDeleted);
    }
}