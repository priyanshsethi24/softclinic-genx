import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';

@Injectable()
export class ClaimLogsService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getClaimLogs(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = `/claimLogs?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getClaimLog(id: string): Promise<any> {
        let url = `/claimLogs/${id}`;
        return super.get<any>(url);
    }

    remove(id: string) {
        var path = `/claimLogs/${id}`;
        return this.delete(path, null);
    }

    update(entity: any): Promise<void> {
        var path = `/claimLogs/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: any): Promise<void> {
        var path = `/claimLogs/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/claimLogs", filter, selector, skipDeleted);
    }

    getClaimLogsByRegistrationId(insuranceRegistrationId: string): Promise<any> {
        let url = `/claimLogs/getClaimLogsByRegistrationId?registrationId=${insuranceRegistrationId}`;
        return super.get<any>(url);
    }
}
