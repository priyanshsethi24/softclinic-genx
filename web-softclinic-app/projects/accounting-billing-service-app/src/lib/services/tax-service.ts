import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { TaxModel } from '../models/Tax-model';
@Injectable()
export class TaxService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gettaxs(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TaxModel>> {
        let url = `/taxcomponent?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<TaxModel>(url);
    }

    gettax(
        id: string
    ): Promise<TaxModel> {
        let url = `/taxcomponent/${id}`;
        return super.get<TaxModel>(url);
    }
    remove(id: string) {
        var path = `/taxcomponent/${id}`;
        return this.delete(path, null);
    }
    update(entity: TaxModel): Promise<void> {
        var path = `/taxcomponent/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TaxModel): Promise<void> {
        var path = `/taxcomponent/`;
        return this.post(path, entity)
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/taxes", filter, selector, skipDeleted);
    }

    // // getexceptionlist(): Promise<CommonDropdownModel[]> {
    // //     return super.get<CommonDropdownModel[]>(`${/taxconfiguration/}exceptionlist`);
    // // }
    getalllist(): Promise<TaxModel[]> {
        return super.get<TaxModel[]>(`${/taxcomponent/}getalllist`);
    }
}
