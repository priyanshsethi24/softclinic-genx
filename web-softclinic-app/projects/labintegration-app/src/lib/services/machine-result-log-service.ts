import { MachineResultLogModel } from './../models/Machine-Result-Log';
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
export class MachineResultLogService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getmachineResultLogs(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<MachineResultLogModel>> {
        let url =
            `/machineresultlog?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<MachineResultLogModel>(url);
    }

    getmachineResultLog(
        id: string
    ): Promise<MachineResultLogModel> {
        let url = `/machineresultlog/${id}`;
        return super.get<MachineResultLogModel>(url);
    }

    remove(id: string) {
        var path = `/machineresultlog/${id}`;
        return this.delete(path, null);
    }
    update(entity: MachineResultLogModel): Promise<void> {
        var path = `/machineresultlog/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MachineResultLogModel): Promise<void> {
        var path = `/machineresultlog/`;
        return this.post(path, entity);
    }
}
