import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';
import { RatePlanDefinitionModel } from '../models/reteplan-definition-model';
import { Subject } from 'rxjs';

@Injectable()
export class RatePlanService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    rateServiceType = new Subject();
    baserateId = new Subject();
    getserviceDetails = new Subject();

    getRatePlans(filter: Filter, selectedId: string = ''): Promise<HttpResponse<RatePlanDefinitionModel>> {
        let url = `/RatePlan?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<RatePlanDefinitionModel>(url);
    }

    getRatePlan(id: string): Promise<RatePlanDefinitionModel> {
        let url = `/RatePlan/${id}`;
        return super.get<RatePlanDefinitionModel>(url);
    }

    remove(id: string) {
        var path = `/RatePlan/${id}`;
        return this.delete(path, null);
    }

    update(entity: RatePlanDefinitionModel): Promise<void> {
        var path = `/RatePlan/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: RatePlanDefinitionModel): Promise<void> {
        var path = `/RatePlan/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/rateplans", filter, selector, skipDeleted);
    }
}
