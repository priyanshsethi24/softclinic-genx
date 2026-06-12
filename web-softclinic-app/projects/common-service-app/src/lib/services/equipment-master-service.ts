import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { EquipmentMasterModel } from '../models/equipment-master-model';
@Injectable()
export class EquipmentMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEquipmentMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<EquipmentMasterModel>> {

        //filter.extraPredicate="Equipment";
        let url = `/equipmentmasters?selectedId=` + selectedId + `&` + filter.getQueryString() + `&type=` + filter.extraPredicate;
        return super.getResponse<EquipmentMasterModel>(url);
    }
    getEquipmentMaster(id: string): Promise<EquipmentMasterModel> {
        let url = `/equipmentmasters/${id}`;
        return super.get<EquipmentMasterModel>(url);
    }
    getequipmentmasterlist(type: string): Promise<CommonDropdownModel[]> {
        var url = `/equipmentmasters/getequipmentmasterlist/?type=` + type;
        return super.get<CommonDropdownModel[]>(url);
    }
    remove(id: string) {
        var path = `/equipmentmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: EquipmentMasterModel): Promise<void> {
        var path = `/equipmentmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EquipmentMasterModel): Promise<void> {
        var path = `/equipmentmasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/equipmentmasters", filter, selector, skipDeleted);
    }

}
