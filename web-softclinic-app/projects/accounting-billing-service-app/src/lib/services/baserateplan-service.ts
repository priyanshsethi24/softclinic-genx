import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { BaseRateplanModel } from '../models/baserateplan-model';
import { Subject } from 'rxjs';
@Injectable()
export class BaseRateplanService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    baseRateServiceType = new Subject();

    getBaseRate(id: string): Promise<BaseRateplanModel> {
        let url = `/BaseRatePlan/${id}`;
        return super.get<BaseRateplanModel>(url);
    }

    getbaseRateplan(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BaseRateplanModel>> {
        let url = `/BaseRatePlan?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BaseRateplanModel>(url);
    }

    create(entity: BaseRateplanModel): Promise<any> {
        var path = `/BaseRatePlan/`;
        return this.post(path, entity);
    }
    update(entity: BaseRateplanModel): Promise<void> {
        var path = `/BaseRatePlan/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/BaseRatePlan/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/BaseRatePlan", filter, selector, skipDeleted);
    }

    // getServicebyFilter(selectedId: string): Promise<any> {
    //     let url = `/BaseRatePlan/getservices?selectedId=` + selectedId;
    //     return super.get<any>(url);
    // }
}
