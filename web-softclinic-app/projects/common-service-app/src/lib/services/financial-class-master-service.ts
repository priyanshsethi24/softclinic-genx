import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { FinancialClassMasterModel } from '../models/financial-class-master-model';
@Injectable()
export class FinancialClassMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getFinancialClassMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<FinancialClassMasterModel>> {
        let url = `/financialclassmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FinancialClassMasterModel>(url);
    }
    getFinancialClassMaster(id: string): Promise<FinancialClassMasterModel> {
        let url = `/financialclassmasters/${id}`;
        return super.get<FinancialClassMasterModel>(url);
    }

    remove(id: string) {
        var path = `/financialclassmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: FinancialClassMasterModel): Promise<void> {
        var path = `/financialclassmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: FinancialClassMasterModel): Promise<void> {
        var path = `/financialclassmasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/financialclassmasters", filter, selector, skipDeleted);
    }
}
