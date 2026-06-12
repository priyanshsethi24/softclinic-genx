import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { DesignationMasterModel } from '../models/designation-master-model';
@Injectable()
export class DesignationMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDesignationMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DesignationMasterModel>> {
        let url = `/designationmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DesignationMasterModel>(url);
    }
    getDesignationMaster(id: string): Promise<DesignationMasterModel> {
        let url = `/designationmasters/${id}`;
        return super.get<DesignationMasterModel>(url);
    }

    remove(id: string) {
        var path = `/designationmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: DesignationMasterModel): Promise<void> {
        var path = `/designationmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DesignationMasterModel): Promise<void> {
        var path = `/designationmasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/designationmasters", filter, selector, skipDeleted);
    }

}
