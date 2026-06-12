import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceConfigSetupMasterModel } from '../models/service-config-setup-master-model';
@Injectable()
export class ServiceConfigSetupMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getServiceConfigSetupMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceConfigSetupMasterModel>> {
        let url = `/serviceconfigsetupmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceConfigSetupMasterModel>(url);
    }
    getServiceConfigSetupMaster(id: string): Promise<ServiceConfigSetupMasterModel> {
        let url = `/serviceconfigsetupmasters/${id}`;
        return super.get<ServiceConfigSetupMasterModel>(url);
    }

    remove(id: string) {
        var path = `/serviceconfigsetupmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ServiceConfigSetupMasterModel): Promise<void> {
        var path = `/serviceconfigsetupmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ServiceConfigSetupMasterModel): Promise<void> {
        var path = `/serviceconfigsetupmasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/serviceconfigsetupmasters", filter, selector, skipDeleted);
    }

}
