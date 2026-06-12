import { MachineTypeMappingModel } from './../models/machine-type-mapping';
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
export class MachineTypeMappingService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getMachinetypemappings(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<MachineTypeMappingModel>> {
        let url =
            `/machinetestmapping?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<MachineTypeMappingModel>(url);
    }

    getMachinetypemapping(
        id: string
    ): Promise<MachineTypeMappingModel> {
        let url = `/machinetestmapping/${id}`;
        return super.get<MachineTypeMappingModel>(url);
    }

    getSerialPorts(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(
            `${/machinetestmapping/}getSerialPorts`
        );
    }

    remove(id: string) {
        var path = `/machinetestmapping/${id}`;
        return this.delete(path, null);
    }
    update(entity: MachineTypeMappingModel): Promise<void> {
        var path = `/machinetestmapping/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MachineTypeMappingModel): Promise<void> {
        var path = `/machinetestmapping/`;
        return this.post(path, entity);
    }
}
