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
import { MacroDataModel } from '../models/macro-data-model';
@Injectable()
export class MacroDataService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gemacrodatas(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<MacroDataModel>> {
        let url =
            `/macrodata?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<MacroDataModel>(url);
    }
    getmacrodata(
        id: string
    ): Promise<MacroDataModel> {
        let url = `/macrodata/${id}`;
        return super.get<MacroDataModel>(url);
    }
    remove(id: string) {
        var path = `/macrodata/${id}`;
        return this.delete(path, null);
    }
    update(entity: MacroDataModel): Promise<void> {
        var path = `/macrodata/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MacroDataModel): Promise<void> {
        var path = `/macrodata/`;
        return this.post(path, entity);
    }
}
