import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { FacilityContactPersonDetailModel } from '../models/facility-contact-person-detail-model';

@Injectable()
export class FacilityContactPersonDetailsService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getFacilityContactPersonDetails(
        filter: Filter, selectedId: string = ''
    ): Promise<HttpResponse<FacilityContactPersonDetailModel>> {
        let url = `/facilitycontactpersondetails?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FacilityContactPersonDetailModel>(url);
    }
    getFacilityContactPersonDetail(
        id: string
    ): Promise<FacilityContactPersonDetailModel> {
        let url = `/facilitycontactpersondetails/${id}`;
        return super.get<FacilityContactPersonDetailModel>(url);
    }

    remove(id: string) {
        var path = `/facilitycontactpersondetails/${id}`;
        return this.delete(path, null);
    }
    update(entity: FacilityContactPersonDetailModel): Promise<void> {
        var path = `/facilitycontactpersondetails/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: FacilityContactPersonDetailModel): Promise<void> {
        var path = `/facilitycontactpersondetails/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/facilitycontactpersondetails", filter, selector, skipDeleted);
    }
}
