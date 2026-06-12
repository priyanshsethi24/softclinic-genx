import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { SystemSettingModel } from '../models/system-setting-model';

@Injectable()
export class SystemSettingService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSystemSettings(filter: Filter): Promise<HttpResponse<SystemSettingModel>> {
        let url = `/systemsetting?` + filter.getQueryString();
        return super.getResponse<SystemSettingModel>(url);
    }

    // getSystemSetting(id: string): Promise<SystemSettingModel> {
    //     let url = `/systemsetting/${id}`;
    //     return super.get<SystemSettingModel>(url);
    // }

    getSystemSetting(strmodname: string): Promise<SystemSettingModel> {
        let url = `/systemsetting/findbymodname?filter=` + strmodname + ``;
        return super.get<SystemSettingModel>(url);
    }

    remove(id: string) {
        var path = `/systemsetting/${id}`;
        return this.delete(path, null);
    }

    update(entity: SystemSettingModel): Promise<void> {
        var path = `/systemsetting/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SystemSettingModel): Promise<void> {
        var path = `/systemsetting/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/systemsettings", filter, selector, skipDeleted);
    }
}
