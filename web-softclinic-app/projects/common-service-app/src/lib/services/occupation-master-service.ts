import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { OccupaionMasterModel } from '../models/occupation-master-mode';
@Injectable()
export class OccupationMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getOccupationMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<OccupaionMasterModel>> {
        let url = `/occupationmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<OccupaionMasterModel>(url);
    }
    getOccupationMaster(id: string): Promise<OccupaionMasterModel> {
        let url = `/occupationmasters/${id}`;
        return super.get<OccupaionMasterModel>(url);
    }

    remove(id: string) {
        var path = `/occupationmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: OccupaionMasterModel): Promise<void> {
        var path = `/occupationmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: OccupaionMasterModel): Promise<void> {
        var path = `/occupationmasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/occupationmasters", filter, selector, skipDeleted);
    }
}
