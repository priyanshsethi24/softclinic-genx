import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { DistrictModel } from '../models/district-model';

@Injectable()
export class DistrictService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDistricts(filter: Filter, selectedId: string = '', stateId: string = '', countryId: string = ''): Promise<HttpResponse<DistrictModel[]>> {
        let url = `/districts?selectedId=` + selectedId + `&stateId=` + stateId + `&countryId=` + countryId + `&` + filter.getQueryString();
        return super.getResponse<DistrictModel[]>(url);
    }
    getDistrict(id: string): Promise<DistrictModel> {
        let url = `/districts/${id}`;
        return super.get<DistrictModel>(url);
    }
    remove(id: string) {
        var path = `/districts/${id}`;
        return this.delete(path, null);
    }
    update(entity: DistrictModel): Promise<void> {
        var path = `/districts/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DistrictModel): Promise<void> {
        var path = `/districts/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/districts", filter, selector, skipDeleted);
    }
}
