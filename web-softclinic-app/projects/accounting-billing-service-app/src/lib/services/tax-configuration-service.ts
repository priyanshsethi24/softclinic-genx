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
import { TaxConfigurationModel } from '../models/tax-configuration-model';
@Injectable()

export class TaxConfigurationService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gettaxs(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TaxConfigurationModel>> {
        let url = `/taxconfiguration?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<TaxConfigurationModel>(url);
    }

    gettax(
        id: string
    ): Promise<TaxConfigurationModel> {
        let url = `/taxconfiguration/${id}`;
        return super.get<TaxConfigurationModel>(url);
    }
    remove(id: string) {
        var path = `/taxconfiguration/${id}`;
        return this.delete(path, null);
    }
    update(entity: TaxConfigurationModel): Promise<void> {
        var path = `/taxconfiguration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TaxConfigurationModel): Promise<void> {
        var path = `/taxconfiguration/`;
        return this.post(path, entity)
    }
}
