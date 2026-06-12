import { GeneralApplicationConfigurationModel } from './../models/general-application-configuration-model';
import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabelFieldSelectionModel } from '../models/Label-Print-Setting';
import { ThermalPrinterModel } from '../models/thermal-printer-model';

@Injectable()
export class ThermalPrinterService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    create(entity: ThermalPrinterModel): Promise<void> {
        var path = `/ThermalPrinterSetting/`;
        return this.post(path, entity);
    }

    update(entity: ThermalPrinterModel): Promise<void> {
        var path = `/ThermalPrinterSetting/${entity.id}`;
        return this.put(path, entity);
    }

    getreportDataByFacility(facilityId: string) {
        let path = `/ThermalPrinterSetting/getThermalPrinterDataByFacility?facilityId=` + facilityId;
        return super.get<ThermalPrinterModel[]>(path);
    }

    // fetch_Enum(enumType: string): Promise<any> {
    //     const path = `/general/enumsbytype/${enumType}`;
    //     return super.get<any>(path);
    // }

}
