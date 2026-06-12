import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { ApplicationConfigurationBedManageModel } from '../models/application-configuration-bed-management';

@Injectable()
export class ApplicationConfigurationBedManageService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getApplicationConfiguration(id: string): Promise<ApplicationConfigurationBedManageModel> {
        let url = `/BedAccountConfiguration/${id}`;
        return super.get<ApplicationConfigurationBedManageModel>(url);
    }


    update(entity: ApplicationConfigurationBedManageModel): Promise<void> {
        var path = `/BedAccountConfiguration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ApplicationConfigurationBedManageModel): Promise<void> {
        var path = `/BedAccountConfiguration/`;
        return this.post(path, entity);
    }

    getServiceData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/BedAccountConfiguration", filter, selector, skipDeleted);
    }

}
