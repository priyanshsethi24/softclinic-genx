import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { TerminologyCodificationsMasterModel } from '../models/terminology-codifications-master-model';
@Injectable()
export class TerminologyCodificationsMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getTerminologyCodificationsMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TerminologyCodificationsMasterModel>> {
        let url = `/terminologycodificationsmasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<TerminologyCodificationsMasterModel>(url);
    }
    getTerminologyCodificationsMaster(id: string): Promise<TerminologyCodificationsMasterModel> {
        let url = `/terminologycodificationsmasters/${id}`;
        return super.get<TerminologyCodificationsMasterModel>(url);
    }

    remove(id: string) {
        var path = `/terminologycodificationsmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: TerminologyCodificationsMasterModel): Promise<void> {
        var path = `/terminologycodificationsmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TerminologyCodificationsMasterModel): Promise<void> {
        var path = `/terminologycodificationsmasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/terminologycodificationsmasters", filter, selector, skipDeleted);
    }
}
