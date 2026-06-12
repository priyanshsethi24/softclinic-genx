import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ConsentFormMasterModel } from '../models/consent-form-master-model';
@Injectable()
export class ConsentFormMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getConsentFormMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ConsentFormMasterModel>> {
        let url = `/consentformmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ConsentFormMasterModel>(url);
    }
    getConsentFormMaster(id: string): Promise<ConsentFormMasterModel> {
        let url = `/consentformmasters/${id}`;
        return super.get<ConsentFormMasterModel>(url);
    }

    remove(id: string) {
        var path = `/consentformmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: ConsentFormMasterModel): Promise<void> {
        var path = `/consentformmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ConsentFormMasterModel): Promise<void> {
        var path = `/consentformmasters/`;
        return this.post(path, entity);
    }

    // getconsentformlist(): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/consentformmasters?$select=name,id`;
    //     return super.get<any>(url);
    // }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/consentformmasters", filter, selector, skipDeleted);
    }

}
