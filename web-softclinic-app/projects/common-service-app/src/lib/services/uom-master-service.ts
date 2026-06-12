import { UOMMasterModel } from "../models/uom-master-model";
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
@Injectable()
export class UOMMasterService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getUOMMasters(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<UOMMasterModel>> {
        let url =
            `/uommasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<UOMMasterModel>(url);
    }
    getUOMMaster(id: string): Promise<UOMMasterModel> {
        let url = `/uommasters/${id}`;
        return super.get<UOMMasterModel>(url);
    }

    remove(id: string) {
        var path = `/uommasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: UOMMasterModel): Promise<void> {
        var path = `/uommasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: UOMMasterModel): Promise<void> {
        var path = `/uommasters/`;
        return this.post(path, entity);
    }


    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/uommasters", filter, selector, skipDeleted);
    }
}
