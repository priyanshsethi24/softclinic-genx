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
import { CurrencyConverationRateModel } from '../models/currency-converation-rate-model';
@Injectable()
export class CurrencyConverationRateService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getcurrencyconversationrates(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CurrencyConverationRateModel>> {
        let url = `/currencyconversationrate?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<CurrencyConverationRateModel>(url);
    }

    getauditinfo(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CurrencyConverationRateModel>> {
        let url = `/currencyconversationrate/audit?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<CurrencyConverationRateModel>(url);
    }

    getcurrencyconversationrate(
        id: string
    ): Promise<CurrencyConverationRateModel> {
        let url = `/currencyconversationrate/${id}`;
        return super.get<CurrencyConverationRateModel>(url);
    }
    authlist() {
        let url = `/currencyconversationrate/auth`;
        return super.getResponse<CurrencyConverationRateModel>(url);
    }
    remove(id: string) {
        var path = `/currencyconversationrate/${id}`;
        return this.delete(path, null);
    }
    update(entity: CurrencyConverationRateModel): Promise<void> {
        var path = `/currencyconversationrate/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: CurrencyConverationRateModel): Promise<void> {
        var path = `/currencyconversationrate/`;
        return this.post(path, entity)
    }
}
