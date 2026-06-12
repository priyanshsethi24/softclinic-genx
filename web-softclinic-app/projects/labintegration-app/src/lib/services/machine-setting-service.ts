import { MachineSettingModel } from './../models/machine-setting';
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
export class MachineSettingService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getMachinesettings(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<MachineSettingModel>> {
        let url =
            `/machinesetting?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<MachineSettingModel>(url);
    }

    getMachineSetting(
        id: string
    ): Promise<MachineSettingModel> {
        let url = `/machinesetting/${id}`;
        return super.get<MachineSettingModel>(url);
    }

    getSerialPorts(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(
            `${/machinesetting/}getSerialPorts`
        );
    }

    remove(id: string) {
        var path = `/machinesetting/${id}`;
        return this.delete(path, null);
    }
    update(entity: MachineSettingModel): Promise<void> {
        var path = `/machinesetting/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MachineSettingModel): Promise<void> {
        var path = `/machinesetting/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/machinetypes", filter, selector, skipDeleted);
    }
}
