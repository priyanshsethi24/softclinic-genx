import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter,  ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { FacilityAddressModel } from '../models/facility-address-model';

@Injectable()
export class FacilityAddressService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getFacilityAddressDetails(
        filter: Filter, selectedId: string = ''
    ): Promise<HttpResponse<FacilityAddressModel>> {
        let url = `/facilityaddress?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FacilityAddressModel>(url);
    }
    getFacilityAddressDetail(
        id: string
    ): Promise<FacilityAddressModel> {
        let url = `/facilityaddress/${id}`;
        return super.get<FacilityAddressModel>(url);
    }

    remove(id: string) {
        var path = `/facilityaddress/${id}`;
        return this.delete(path, null);
    }
    update(entity: FacilityAddressModel): Promise<void> {
        var path = `/facilityaddress/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: FacilityAddressModel): Promise<void> {
        var path = `/facilityaddress/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/facilityaddress", filter, selector, skipDeleted);
    }
}
