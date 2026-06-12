import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';
import { TpiMasterModel } from '../models/tpi-master-model';

@Injectable()
export class TpiMasterService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getTpiMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TpiMasterModel>> {
        let url = `/TpiMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<TpiMasterModel>(url);
    }

    getTpiMaster(id: string): Promise<TpiMasterModel> {
        let url = `/TpiMaster/${id}`;
        return super.get<TpiMasterModel>(url);
    }

    remove(id: string) {
        var path = `/TpiMaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: TpiMasterModel): Promise<void> {
        var path = `/TpiMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TpiMasterModel): Promise<void> {
        var path = `/TpiMaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/tpiMaster", filter, selector, skipDeleted);
    }
}
