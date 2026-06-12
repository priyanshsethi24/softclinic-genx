import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';

@Injectable()
export class InsuranceRegistrationService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getInsuranceRegistrations(filter: Filter, selectedId: string = '', fromDate: string, toDate: string): Promise<HttpResponse<any>> {
        let url = `/insuranceRegistration?selectedId=` + selectedId + `&fromDate=` +
            fromDate + `&toDate=` + toDate + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getInsuranceRegistration(id: string): Promise<any> {
        let url = `/insuranceRegistration/${id}`;
        return super.get<any>(url);
    }

    remove(id: string) {
        var path = `/insuranceRegistration/${id}`;
        return this.delete(path, null);
    }

    update(entity: any): Promise<void> {
        var path = `/insuranceRegistration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: any): Promise<void> {
        var path = `/insuranceRegistration/`;
        return this.post(path, entity);
    }

    getApplicatedInsuranceRegistration(filter: Filter, selectedId: string = '', isAddedApplicatedRecord: boolean = false, isAddedApprovedRecord: boolean = false, fromDate?: string, toDate?: string): Promise<HttpResponse<any>> {
        let url = `/insuranceRegistration?selectedId=` + selectedId + `&onlyApplicatedRecord=` +
            isAddedApplicatedRecord + `&onlyApprovalRecord=` +
            isAddedApprovedRecord + `&fromDate=` + fromDate + `&toDate=` + toDate + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/insuranceRegistration", filter, selector, skipDeleted);
    }

    getInsuranceReport(filter: Filter, fromDate: string, toDate: string, reportType: string): Promise<HttpResponse<any>> {
        let url = `/insuranceRegistration/getInsuranceReport?fromDate=` +
            fromDate + `&toDate=` + toDate + `&reportType=` + reportType + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }
}
