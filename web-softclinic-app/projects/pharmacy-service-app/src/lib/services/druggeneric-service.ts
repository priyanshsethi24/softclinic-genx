import { DrugGenericModel } from "../models/druggeneric-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';


@Injectable()
export class DrugGenericService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDrugGenerics(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<DrugGenericModel>> {

        let url =
            `/druggenerics?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DrugGenericModel>(url);
    }

    getDrugGeneric(id: string): Promise<DrugGenericModel> {
        let url = `/druggenerics/${id}`;
        return super.get<DrugGenericModel>(url);
    }

    remove(id: string) {
        var path = `/druggenerics/${id}`;
        return this.delete(path, null);
    }


    create(entity: DrugGenericModel): Promise<void> {

        var path = `/druggenerics/`;
        return this.post(path, entity);
    }

    update(entity: string, id): Promise<void> {
        var path = `/druggenerics/${id}`;
        return this.put(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/druggenerics", filter, selector, skipDeleted);
    }


}
