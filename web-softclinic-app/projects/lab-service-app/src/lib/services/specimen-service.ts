import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { SpecimenModel } from '../models/specimen-model';
@Injectable()
export class SpecimenService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gespecimens(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<SpecimenModel>> {
        let url =
            `/specimen?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<SpecimenModel>(url);
    }
    getspecimen(
        id: string
    ): Promise<SpecimenModel> {
        let url = `/specimen/${id}`;
        return super.get<SpecimenModel>(url);
    }
    remove(id: string) {
        var path = `/specimen/${id}`;
        return this.delete(path, null);
    }
    update(entity: SpecimenModel): Promise<void> {
        var path = `/specimen/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SpecimenModel): Promise<void> {
        var path = `/specimen/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/specimens", filter, selector, skipDeleted);
    }
}
