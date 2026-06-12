import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';
import { Subject } from 'rxjs';
import { InsuranceApplicationModel } from '../models/insurance-application-model';

@Injectable()
export class InsuranceApplicationService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getInsuranceinsuranceApplications(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = `/insuranceApplication?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getInsuranceinsuranceApplication(id: string): Promise<InsuranceApplicationModel> {
        let url = `/insuranceApplication/${id}`;
        return super.get<InsuranceApplicationModel>(url);
    }

    remove(id: string) {
        var path = `/insuranceApplication/${id}`;
        return this.delete(path, null);
    }

    update(entity: InsuranceApplicationModel): Promise<void> {
        var path = `/insuranceApplication/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: InsuranceApplicationModel): Promise<void> {
        var path = `/insuranceApplication/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/insuranceApplications", filter, selector, skipDeleted);
    }

    getInsuranceApplicationHistory(insuranceRegistrationId: string): Promise<any> {
        let url = `/insuranceApplication/getByInsuranceRegistrationId?insuranceRegistrationId=${insuranceRegistrationId}`;
        return super.get<InsuranceApplicationModel>(url);
    }

}
