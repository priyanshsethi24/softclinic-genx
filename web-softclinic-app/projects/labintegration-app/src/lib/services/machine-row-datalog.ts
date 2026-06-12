import { MachineRowDatalogModel } from './../models/machine-row-datalog';
import { LabintegrationRestService } from './base/labintegration-rest-service';
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";


@Injectable()
export class MachineRowDatalogService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getmachineRowDatalogs(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<MachineRowDatalogModel>> {
        let url =
            `/machinerowdatalog?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<MachineRowDatalogModel>(url);
    }

    getmachineRowDatalog(
        id: string
    ): Promise<MachineRowDatalogModel> {
        let url = `/machinerowdatalog/${id}`;
        return super.get<MachineRowDatalogModel>(url);
    }

    remove(id: string) {
        var path = `/machinerowdatalog/${id}`;
        return this.delete(path, null);
    }
    update(entity: MachineRowDatalogModel): Promise<void> {
        var path = `/machinerowdatalog/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MachineRowDatalogModel): Promise<void> {
        var path = `/machinerowdatalog/`;
        return this.post(path, entity);
    }
}
