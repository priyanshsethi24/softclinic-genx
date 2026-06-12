import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';

@Injectable()
export class ClaimService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getClaims(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = `/claim?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getClaim(id: string): Promise<any> {
        let url = `/claim/${id}`;
        return super.get<any>(url);
    }

    remove(id: string) {
        var path = `/claim/${id}`;
        return this.delete(path, null);
    }

    update(entity: any): Promise<void> {
        var path = `/claim/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: any): Promise<void> {
        var path = `/claim/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/claims", filter, selector, skipDeleted);
    }

    getClaimByRegistration(insuranceRegistrationId: string): Promise<any> {
        let url = `/claim/getClaimByInsuranceRegistration?registrationId=${insuranceRegistrationId}`;
        return super.get<any>(url);
    }

    getClaimLogsByRegistrationId(insuranceRegistrationId: string): Promise<any> {
        let url = `/claimLogs/getClaimLogsByRegistrationId?registrationId=${insuranceRegistrationId}`;
        return super.get<any>(url);
    }

    getClaimByOrgnizationId(organizationId: string, facilityId: string): Promise<any> {
        let url = `/claim/getClaimByOrgnization?organizationId=${organizationId}&facilityId=${facilityId}`;
        return super.get<any>(url);
    }
}
