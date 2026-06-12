import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { Subject } from 'rxjs';
import { AccountMasterTenent } from '../models/accountmastertenent-model';
@Injectable()
export class AccountMasterTenentService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getBaseRate(id: string): Promise<AccountMasterTenent> {
        let url = `/accountmastertenent/${id}`;
        return super.get<AccountMasterTenent>(url);
    }

    getaccountmastertenent(filter: Filter, selectedId: string = ''): Promise<HttpResponse<AccountMasterTenent>> {
        let url = `/accountmastertenent?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AccountMasterTenent>(url);
    }

    create(entity: AccountMasterTenent): Promise<any> {
        var path = `/accountmastertenent/`;
        return this.post(path, entity);
    }
    update(entity: AccountMasterTenent): Promise<void> {
        var path = `/accountmastertenent/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/accountmastertenent/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/accountmastertenent", filter, selector, skipDeleted);
    }

    // getServicebyFilter(selectedId: string): Promise<any> {
    //     let url = `/BaseRatePlan/getservices?selectedId=` + selectedId;
    //     return super.get<any>(url);
    // }
}
