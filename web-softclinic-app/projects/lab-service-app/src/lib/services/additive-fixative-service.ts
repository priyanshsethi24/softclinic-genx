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
import { AdditiveFixativeModel } from '../models/additive-fixative-model';
@Injectable()
export class AdditiveFixativeService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    geadditivefixatives(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<AdditiveFixativeModel>> {
        let url =
            `/additivefixative?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<AdditiveFixativeModel>(url);
    }
    getAdditiveFixative(
        id: string
    ): Promise<AdditiveFixativeModel> {
        let url = `/additivefixative/${id}`;
        return super.get<AdditiveFixativeModel>(url);
    }
    remove(id: string) {
        var path = `/additivefixative/${id}`;
        return this.delete(path, null);
    }
    update(entity: AdditiveFixativeModel): Promise<void> {
        var path = `/additivefixative/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AdditiveFixativeModel): Promise<void> {
        var path = `/additivefixative/`;
        return this.post(path, entity);
    }
}
