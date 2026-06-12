import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceTypeMasterModel } from '../models/service-type-master-model';
@Injectable()
export class ServiceTypeMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getServiceTypeMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceTypeMasterModel>> {
        let url = `/servicetypemasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceTypeMasterModel>(url);
    }
    getServiceTypeMaster(id: string): Promise<ServiceTypeMasterModel> {
        let url = `/servicetypemasters/${id}`;
        return super.get<ServiceTypeMasterModel>(url);
    }

    remove(id: string) {
        var path = `/servicetypemasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ServiceTypeMasterModel): Promise<void> {
        var path = `/servicetypemasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ServiceTypeMasterModel): Promise<void> {
        var path = `/servicetypemasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/servicetypemasters", filter, selector, skipDeleted);
    }

}
