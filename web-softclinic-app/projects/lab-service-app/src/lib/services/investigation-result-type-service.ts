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
import { InvestigationResultTypeModel } from '../models/investigation-result-type-model';
@Injectable()
export class InvestigationResultTypeService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    geinvestigationresulttypes(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<InvestigationResultTypeModel>> {
        let url =
            `/investigationresulttypevalue?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<InvestigationResultTypeModel>(url);
    }
    getinvestigationresulttype(
        id: string
    ): Promise<InvestigationResultTypeModel> {
        let url = `/investigationresulttypevalue/${id}`;
        return super.get<InvestigationResultTypeModel>(url);
    }
    remove(id: string) {
        var path = `/investigationresulttypevalue/${id}`;
        return this.delete(path, null);
    }
    update(entity: InvestigationResultTypeModel): Promise<void> {
        var path = `/investigationresulttypevalue/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: InvestigationResultTypeModel): Promise<void> {
        var path = `/investigationresulttypevalue/`;
        return this.post(path, entity);
    }

}
