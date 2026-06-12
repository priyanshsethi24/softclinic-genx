import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { BankModel } from '../models/bank-model';
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
@Injectable()
export class BankService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getbank(
        id: string
    ): Promise<BankModel> {
        let url = `/bank/${id}`;
        return super.get<BankModel>(url);
    }

    getbanks(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BankModel>> {
        let url = `/bank?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BankModel>(url);
    }

    create(entity: BankModel): Promise<any> {
        var path = `/bank/`;
        return this.post(path, entity);
    }
    update(entity: BankModel): Promise<void> {
        var path = `/bank/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/bank/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/banks", filter, selector, skipDeleted);
    }
    // // getaccounttypelist(): Promise<CommonDropdownModel[]> {
    // //     return super.get<CommonDropdownModel[]>(`${/bank/}accounttypelist`);
    // // }
}
