import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { DrugFormModel } from '../models/drugform-model';

@Injectable()
export class DrugFormService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDrugForms(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<DrugFormModel>> {

        let url =
            `/drugforms?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DrugFormModel>(url);
    }
    getDrugForm(id: string): Promise<DrugFormModel> {
        let url = `/drugforms/${id}`;
        return super.get<DrugFormModel>(url);
    }

    remove(id: string) {
        var path = `/drugforms/${id}`;
        return this.delete(path, null);
    }
    update(entity: DrugFormModel): Promise<void> {
        var path = `/drugforms/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DrugFormModel): Promise<void> {
        var path = `/drugforms/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/drugforms", filter, selector, skipDeleted);
    }

    getDrugName(term: string): Promise<any> {
        var url = `/drugforms/getDrugNamefilter/?filter=` + term;
        return super.get<any>(url);
    }
}
