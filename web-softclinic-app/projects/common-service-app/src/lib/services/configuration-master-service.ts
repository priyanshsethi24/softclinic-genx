import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ConfigurationMasterModel } from '../models/configuration-master-model';
@Injectable()
export class ConfigurationMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getConfigurationMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ConfigurationMasterModel>> {
        let url = `/configurationmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ConfigurationMasterModel>(url);
    }
    getConfigurationMaster(id: string): Promise<ConfigurationMasterModel> {
        let url = `/configurationmasters/${id}`;
        return super.get<ConfigurationMasterModel>(url);
    }

    remove(id: string) {
        var path = `/configurationmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ConfigurationMasterModel): Promise<void> {
        var path = `/configurationmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ConfigurationMasterModel): Promise<void> {
        var path = `/configurationmasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/configurationmasters", filter, selector, skipDeleted);
    }

}
