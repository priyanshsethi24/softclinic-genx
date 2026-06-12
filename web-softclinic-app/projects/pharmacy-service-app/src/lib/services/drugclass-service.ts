import { DrugClassModel } from "../models/drugclass-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';

@Injectable()
export class DrugClassService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDrugClasses(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<DrugClassModel>> {

        let url =
            `/drugclasses?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DrugClassModel>(url);
    }

    getDrugClasse(id: string): Promise<DrugClassModel> {
        let url = `/drugclasses/${id}`;
        return super.get<DrugClassModel>(url);
    }

    remove(id: string) {
        var path = `/drugclasses/${id}`;
        return this.delete(path, null);
    }
    update(entity: DrugClassModel): Promise<void> {
        var path = `/drugclasses/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DrugClassModel): Promise<void> {
        var path = `/drugclasses/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/drugclasses", filter, selector, skipDeleted);
    }
}
