import { GeneralApplicationConfigurationModel } from './../models/general-application-configuration-model';
import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabelFieldSelectionModel } from '../models/Label-Print-Setting';

@Injectable()
export class LabelPrintSettingService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    create(entity: LabelFieldSelectionModel): Promise<void> {
        var path = `/labelprintsetting/`;
        return this.post(path, entity);
    }

    update(entity: LabelFieldSelectionModel): Promise<void> {
        var path = `/labelprintsetting/${entity.id}`;
        return this.put(path, entity);
    }

    getreportDataByFacility(facilityId: string, stickertype: string, printertype: string) {
        const pt = printertype != null && printertype !== "" ? printertype : "General";
        let path =
            `/labelprintsetting/getreportdatabyfacility?facilityId=` +
            encodeURIComponent(facilityId) +
            `&stickertype=` +
            encodeURIComponent(stickertype) +
            `&printertype=` +
            encodeURIComponent(pt);
        return super.get<LabelFieldSelectionModel[]>(path);
    }

    fetch_Enum(enumType: string): Promise<any> {
        const path = `/general/enumsbytype/${enumType}`;
        return super.get<any>(path);
    }

}
