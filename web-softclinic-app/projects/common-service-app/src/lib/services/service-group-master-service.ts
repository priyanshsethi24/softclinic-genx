import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceGroupMasterModel } from '../models/service-group-master-model';
@Injectable()
export class ServiceGroupMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getServiceGroupMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceGroupMasterModel>> {
        let url = `/servicegroupmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceGroupMasterModel>(url);
    }
    getServiceGroupMaster(id: string): Promise<ServiceGroupMasterModel> {
        let url = `/servicegroupmasters/${id}`;
        return super.get<ServiceGroupMasterModel>(url);
    }

    remove(id: string) {
        var path = `/servicegroupmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ServiceGroupMasterModel): Promise<void> {
        var path = `/servicegroupmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ServiceGroupMasterModel): Promise<void> {
        var path = `/servicegroupmasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/servicegroupmasters", filter, selector, skipDeleted);
    }
}
