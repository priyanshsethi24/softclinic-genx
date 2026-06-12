
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { DrugModel } from '../models/drug-model';

@Injectable()
export class DrugService extends PharmacyRestService {
    combinationDrug: boolean = false;
    mixtureDrug: boolean = false;
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDrugs(
        filter: Filter,
        selectedId: string = "",
        isforsynchronous = false
    ): Promise<HttpResponse<DrugModel>> {

        let url =
            `/drug?selectedId=` + selectedId + `&isforsynchronous=` + isforsynchronous + `&` + filter.getQueryString();
        return super.getResponse<DrugModel>(url);
    }

    getDrug(id: string): Promise<DrugModel> {
        let url = `/drug/${id}`;
        return super.get<DrugModel>(url);
    }

    remove(id: string) {
        var path = `/drug/${id}`;
        return this.delete(path, null);
    }

    update(entity: string, id): Promise<void> {
        var path = `/drug/${id}`;
        return this.put(path, entity);
    }

    create(entity: string): Promise<void> {
        var path = `/drug/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/drugs", filter, selector, skipDeleted);
    }
}
