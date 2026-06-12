import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceCenterMasterModel } from '../models/service-center-master-model';
@Injectable()
export class ServiceCenterMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getServiceCenterMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceCenterMasterModel>> {
        let url = `/servicecentermasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ServiceCenterMasterModel>(url);
    }
    getServiceCenterMaster(id: string): Promise<ServiceCenterMasterModel> {
        let url = `/servicecentermasters/${id}`;
        return super.get<ServiceCenterMasterModel>(url);
    }


    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/servicecentermasters", filter, selector, skipDeleted);
    }


    remove(id: string) {
        var path = `/servicecentermasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ServiceCenterMasterModel): Promise<void> {
        var path = `/servicecentermasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ServiceCenterMasterModel): Promise<void> {
        var path = `/servicecentermasters/`;
        return this.post(path, entity);
    }


}
