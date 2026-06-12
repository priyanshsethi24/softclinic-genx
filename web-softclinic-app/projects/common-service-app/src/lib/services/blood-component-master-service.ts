import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { BloodComponentMasterModel } from '../models/blood-component-master-model';
@Injectable()
export class BloodComponentMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getBloodComponentMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BloodComponentMasterModel>> {
        console.log('Load data service');
        let url = `/bloodcomponentmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BloodComponentMasterModel>(url);
    }
    getBloodComponentMaster(id: string): Promise<BloodComponentMasterModel> {
        let url = `/bloodcomponentmasters/${id}`;
        return super.get<BloodComponentMasterModel>(url);
    }

    remove(id: string) {
        var path = `/bloodcomponentmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: BloodComponentMasterModel): Promise<void> {
        var path = `/bloodcomponentmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BloodComponentMasterModel): Promise<void> {
        var path = `/bloodcomponentmasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/bloodcomponentmasters", filter, selector, skipDeleted);
    }
}
