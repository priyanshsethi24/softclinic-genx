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
import { StainingMethodModel } from '../models/staining-method-model';
@Injectable()
export class StainingMethodService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gestainingmethods(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = ""
    ): Promise<HttpResponse<StainingMethodModel>> {
        let url =
            `/stainingmethod?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<StainingMethodModel>(url);
    }
    getstainingmethod(
        id: string
    ): Promise<StainingMethodModel> {
        let url = `/stainingmethod/${id}`;
        return super.get<StainingMethodModel>(url);
    }
    remove(id: string) {
        var path = `/stainingmethod/${id}`;
        return this.delete(path, null);
    }
    update(entity: StainingMethodModel): Promise<void> {
        var path = `/stainingmethod/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StainingMethodModel): Promise<void> {
        var path = `/stainingmethod/`;
        return this.post(path, entity);
    }
}
