import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";

import { Subject } from 'rxjs';
import { CommonModuleRestService } from './base/common-module-rest-service';
import { ServiceAccountCategoryTenent } from '../models/serviceaccountcategorytenent-model';

@Injectable()
export class ServiceAccountCategoryTenentService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getaccountmastertenent(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceAccountCategoryTenent>> {
        let url = `/serviceaccountcategorytenent?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceAccountCategoryTenent>(url);
    }

    create(entity: ServiceAccountCategoryTenent): Promise<any> {
        var path = `/serviceaccountcategorytenent/`;
        return this.post(path, entity);
    }
    update(entity: ServiceAccountCategoryTenent): Promise<void> {
        var path = `/serviceaccountcategorytenent/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/serviceaccountcategorytenent/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/serviceaccountcategorytenent", filter, selector, skipDeleted);
    }

    // getServicebyFilter(selectedId: string): Promise<any> {
    //     let url = `/BaseRatePlan/getservices?selectedId=` + selectedId;
    //     return super.get<any>(url);
    // }
}
