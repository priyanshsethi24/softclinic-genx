import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';
import { Subject } from 'rxjs';
import { InsuranceApprovalModel } from '../models/insurance-approval-model';

@Injectable()
export class InsuranceApprovalService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getInsuranceApprovals(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = `/insuranceApproval?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getInsuranceApproval(id: string): Promise<InsuranceApprovalModel> {
        let url = `/insuranceApproval/${id}`;
        return super.get<InsuranceApprovalModel>(url);
    }

    remove(id: string) {
        var path = `/insuranceApproval/${id}`;
        return this.delete(path, null);
    }

    update(entity: InsuranceApprovalModel): Promise<void> {
        var path = `/insuranceApproval/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: InsuranceApprovalModel): Promise<void> {
        var path = `/insuranceApproval/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/insuranceApprovals", filter, selector, skipDeleted);
    }

    getInsuranceApprovalHistory(insuranceRegistrationId: string): Promise<any> {
        let url = `/insuranceApproval/getInsuranceApprovalByRegistrationId?insuranceRegistrationId=${insuranceRegistrationId}`;
        return super.get<InsuranceApprovalModel>(url);
    }

    getInsuranceApprovalByApplication(insuranceApplicationId: string): Promise<any> {
        let url = `/insuranceApproval/getInsuranceApprovalByApplicationId?insuranceApplicationId=${insuranceApplicationId}`;
        return super.get<InsuranceApprovalModel>(url);
    }
}
