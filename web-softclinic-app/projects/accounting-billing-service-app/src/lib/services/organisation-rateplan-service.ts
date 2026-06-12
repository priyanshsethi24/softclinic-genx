import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
// import { InsuranceModuleRestService } from './base/insurance-module-rest-service';
// import { RatePlanDefinitionModel } from '../models/reteplan-definition-model';
import { Subject } from 'rxjs';
import { OrganisationRatePlanDefinitionModel } from '../models/organisation-rateplan-definition-model';
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';

@Injectable()
export class OrganisationRatePlanService extends AccountingBillingRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    organisationBaseRateServiceType = new Subject();
    rateServiceType = new Subject();
    baserateId = new Subject();
    getserviceDetails = new Subject();

    getRatePlans(filter: Filter, selectedId: string = ''): Promise<HttpResponse<OrganisationRatePlanDefinitionModel>> {
        let url = `/OrganisationRatePlan?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<OrganisationRatePlanDefinitionModel>(url);
    }

    getRatePlan(id: string): Promise<OrganisationRatePlanDefinitionModel> {
        let url = `/OrganisationRatePlan/${id}`;
        return super.get<OrganisationRatePlanDefinitionModel>(url);
    }

    remove(id: string) {
        var path = `/OrganisationRatePlan/${id}`;
        return this.delete(path, null);
    }

    update(entity: OrganisationRatePlanDefinitionModel): Promise<void> {
        var path = `/OrganisationRatePlan/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: OrganisationRatePlanDefinitionModel): Promise<void> {
        var path = `/OrganisationRatePlan/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/organisationrateplans", filter, selector, skipDeleted);
    }

    getratetariffdetails(filter: Filter, id: string): Promise<any> {
        let url = `/OrganisationRatePlan/ratetariffdetails?ratePlanId=` + id;
        return super.get<any>(url);
    }
}
