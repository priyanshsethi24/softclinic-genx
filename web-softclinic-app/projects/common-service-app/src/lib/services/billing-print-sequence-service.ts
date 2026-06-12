import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { CommonDropdownModel, Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ReportTemplateConfig } from '../models/report-template-config-model';
import { DischargeSummaryConfig } from '../models/discharge-summary-model';
import { BillingPrintSequence } from '../models/Billing-Print-Sequence';

@Injectable()
export class BillingPrintSequenceService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    update(entity: BillingPrintSequence, data): Promise<void> {
        var path = `/BillingPrintSeqConfiguration/${data.id}`;
        return this.put(path, entity);
    }

    create(entity: BillingPrintSequence): Promise<void> {
        var path = `/BillingPrintSeqConfiguration/`;
        return this.post(path, entity);
    }

    /*    getAllDataOfSummary(filter: Filter, selectedId: string = '', facilityId: string) {
           let path = `/DischargeSummaryHeadingConfiguration?facilityId=` + facilityId;
           return super.get<DischargeSummaryConfig[]>(path);
       } */

    getAllDataOfSummary(filter: Filter, selectedId: string = '', facilityId): Promise<HttpResponse<BillingPrintSequence>> {
        let url = `/BillingPrintSeqConfiguration?selectedId=` + selectedId + `&` + `facilityId=` + facilityId + `&` + filter.getQueryString();
        return super.getResponse<BillingPrintSequence>(url);
    }

    getdataBytenantAndFacility(facilityId: string, tenantId: string): Promise<BillingPrintSequence[]> {
        let path = `/BillingPrintSeqConfiguration/GetBillingprintSeqConfigDetails?facilityId=` + facilityId + `&tenantId=` + tenantId;
        return this.get<BillingPrintSequence[]>(path);
    }

}
