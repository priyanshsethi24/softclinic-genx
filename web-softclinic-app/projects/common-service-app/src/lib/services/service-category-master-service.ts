import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceCategoryMasterModel } from '../models/service-category-master-model';
@Injectable()
export class ServiceCategoryMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getServiceCategoryMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceCategoryMasterModel>> {
        let url = `/servicecategorymasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceCategoryMasterModel>(url);
    }
    getServiceCategoryMaster(id: string): Promise<ServiceCategoryMasterModel> {
        let url = `/servicecategorymasters/${id}`;
        return super.get<ServiceCategoryMasterModel>(url);
    }

    remove(id: string) {
        var path = `/servicecategorymasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ServiceCategoryMasterModel): Promise<void> {
        var path = `/servicecategorymasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ServiceCategoryMasterModel): Promise<void> {
        var path = `/servicecategorymasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/servicecategorymasters", filter, selector, skipDeleted);
    }
}
