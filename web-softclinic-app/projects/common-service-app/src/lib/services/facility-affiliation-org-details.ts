import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { FacilityAffiliationOrgDetailModel } from '../models/facility-affiliation-org-detail-model';

@Injectable()
export class FacilityAffiliationOrgDetailsService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getFacilityAffiliationOrgDetails(
        filter: Filter, selectedId: string = ''
    ): Promise<HttpResponse<FacilityAffiliationOrgDetailModel>> {
        let url = `/facilityaffiliationdetails?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FacilityAffiliationOrgDetailModel>(url);
    }
    getFacilityAffiliationOrgDetail(
        id: string
    ): Promise<FacilityAffiliationOrgDetailModel> {
        let url = `/facilityaffiliationdetails/${id}`;
        return super.get<FacilityAffiliationOrgDetailModel>(url);
    }

    remove(id: string) {
        var path = `/facilityaffiliationdetails/${id}`;
        return this.delete(path, null);
    }
    update(entity: FacilityAffiliationOrgDetailModel): Promise<void> {
        var path = `/facilityaffiliationdetails/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: FacilityAffiliationOrgDetailModel): Promise<void> {
        var path = `/facilityaffiliationdetails/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/facilityaffiliationdetails", filter, selector, skipDeleted);
    }
}
