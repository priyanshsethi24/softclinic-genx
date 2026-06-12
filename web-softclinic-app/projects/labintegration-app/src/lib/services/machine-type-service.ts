import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { MachineTypeModel } from '../models/machine-type';
import { LabintegrationRestService } from './base/labintegration-rest-service';
@Injectable()
export class MachineTypeService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gemachinetype(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<MachineTypeModel>> {
        let url =
            `/machinetype?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<MachineTypeModel>(url);
    }
    getMachineType(
        id: string
    ): Promise<MachineTypeModel> {
        let url = `/machinetype/${id}`;
        return super.get<MachineTypeModel>(url);
    }
    remove(id: string) {
        var path = `/machinetype/${id}`;
        return this.delete(path, null);
    }
    update(entity: MachineTypeModel): Promise<void> {
        var path = `/machinetype/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MachineTypeModel): Promise<void> {
        var path = `/machinetype/`;
        return this.post(path, entity);
    }
}
