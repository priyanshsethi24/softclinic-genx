import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { CommonDropdownModel, Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ReportTemplateConfig } from '../models/report-template-config-model';
import { DischargeSummaryConfig } from '../models/discharge-summary-model';

@Injectable()
export class DischargeSummaryService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    update(entity: DischargeSummaryConfig, data): Promise<void> {
        var path = `/DischargeSummaryHeadingConfiguration/${data.id}`;
        return this.put(path, entity);
    }

    create(entity: DischargeSummaryConfig): Promise<void> {
        var path = `/DischargeSummaryHeadingConfiguration/`;
        return this.post(path, entity);
    }

    /*    getAllDataOfSummary(filter: Filter, selectedId: string = '', facilityId: string) {
           let path = `/DischargeSummaryHeadingConfiguration?facilityId=` + facilityId;
           return super.get<DischargeSummaryConfig[]>(path);
       } */

    getAllDataOfSummary(filter: Filter, selectedId: string = '', facilityId): Promise<HttpResponse<DischargeSummaryConfig>> {
        let url = `/DischargeSummaryHeadingConfiguration?selectedId=` + selectedId + `&` + `facilityId=` + facilityId + `&` + filter.getQueryString();
        return super.getResponse<DischargeSummaryConfig>(url);
    }



}
