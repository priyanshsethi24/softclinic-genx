import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { CurrencyMasterModel } from '../models/currency-master-model';
@Injectable()
export class CurrencyMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getCurrencyMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CurrencyMasterModel>> {
        let url = `/currencymasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<CurrencyMasterModel>(url);
    }
    getCurrencyMaster(id: string): Promise<CurrencyMasterModel> {
        let url = `/currencymasters/${id}`;
        return super.get<CurrencyMasterModel>(url);
    }

    remove(id: string) {
        var path = `/currencymasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: CurrencyMasterModel): Promise<void> {
        var path = `/currencymasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: CurrencyMasterModel): Promise<void> {
        var path = `/currencymasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/currencymasters", filter, selector, skipDeleted);
    }

}
