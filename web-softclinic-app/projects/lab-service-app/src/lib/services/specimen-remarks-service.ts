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
import { SpecimenRemarksModel } from '../models/specimen-remarks-model';
@Injectable()
export class SpecimenRemarksService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gespecimenremarkses(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<SpecimenRemarksModel>> {
        let url =
            `/specimenremarks?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<SpecimenRemarksModel>(url);
    }
    getspecimenremarks(
        id: string
    ): Promise<SpecimenRemarksModel> {
        let url = `/specimenremarks/${id}`;
        return super.get<SpecimenRemarksModel>(url);
    }
    remove(id: string) {
        var path = `/specimenremarks/${id}`;
        return this.delete(path, null);
    }
    update(entity: SpecimenRemarksModel): Promise<void> {
        var path = `/specimenremarks/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SpecimenRemarksModel): Promise<void> {
        var path = `/specimenremarks/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/specimenremarks", filter, selector, skipDeleted);
    }
}
