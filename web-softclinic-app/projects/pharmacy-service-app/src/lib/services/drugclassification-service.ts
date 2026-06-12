import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { DrugClassificationModel } from '../models/drugclassification-model';

@Injectable()
export class DrugClassificationService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDrugClassifications(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<DrugClassificationModel>> {

        let url =
            `/DrugClassifications?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DrugClassificationModel>(url);
    }
    getDrugClassification(id: string): Promise<DrugClassificationModel> {
        let url = `/DrugClassifications/${id}`;
        return super.get<DrugClassificationModel>(url);
    }

    remove(id: string) {
        var path = `/DrugClassifications/${id}`;
        return this.delete(path, null);
    }
    update(entity: DrugClassificationModel): Promise<void> {
        var path = `/DrugClassifications/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DrugClassificationModel): Promise<void> {
        var path = `/DrugClassifications/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/drugclassifications", filter, selector, skipDeleted);
    }

    getDrugClassificationForGeneric(): Promise<any> {
        // let url = `/drugClassification/GetDrugClassificationListForDrug`;
        let url = `/drugClassification/GetDrugClassificationListForDrug`;
        return super.get<any>(url);
    }
}
