import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ReportTemplateConfig } from '../models/report-template-config-model';
import { RoundOFFModel } from '../models/round-type-model';

@Injectable()
export class ReportTemplateConfigService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getPaperPrintLists(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ReportTemplateConfig>> {
        let url = `/reporttemplateconfig?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ReportTemplateConfig>(url);
    }

    getPaperPrintDetail(id: string): Promise<ReportTemplateConfig> {
        let url = `/reporttemplateconfig/${id}`;
        return super.get<ReportTemplateConfig>(url);
    }

    remove(id: string) {
        var path = `/reporttemplateconfig/${id}`;
        return this.delete(path, null);
    }

    update(entity: ReportTemplateConfig): Promise<void> {
        var path = `/reporttemplateconfig/${entity.id}`;
        return this.put(path, entity);
    }

    Roundupdate(entity: RoundOFFModel): Promise<void> {
        var path = `/Roundofsettom/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ReportTemplateConfig): Promise<void> {
        var path = `/reporttemplateconfig/`;
        return this.post(path, entity);
    }

    Roundcreate(entity: RoundOFFModel): Promise<void> {
        var path = `/Roundofsettom/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/reportTemplateConfig", filter, selector, skipDeleted);
    }


    getReportConfigsForFacilityOData(facilityId: string): Promise<ReportTemplateConfig[]> {
        const filter = `facilityId eq ${facilityId}`;
        return this.fetchOdata(filter, "*")
            .then((res: any) => {
                const v = res?.value;
                return Array.isArray(v) ? (v as ReportTemplateConfig[]) : [];
            })
            .catch(() => [] as ReportTemplateConfig[]);
    }

    getReportConfigsForFacilityAndReportName(facilityId: string, reportName: string): Promise<ReportTemplateConfig[]> {
        const esc = (reportName || "").replace(/'/g, "''");
        const filter = `facilityId eq ${facilityId} and reportName eq '${esc}'`;
        return this.fetchOdata(filter, "*")
            .then((res: any) => {
                const v = res?.value;
                return Array.isArray(v) ? (v as ReportTemplateConfig[]) : [];
            })
            .catch(() => [] as ReportTemplateConfig[]);
    }

    getreportDataByFacility(facilityId: string, doctorId: string = "") {
        let path = `/reporttemplateconfig/getreportDataByFacility?facilityId=` + facilityId;
        if (doctorId && doctorId !== "00000000-0000-0000-0000-000000000000") {
            path += `&doctorId=` + encodeURIComponent(doctorId);
        }
        return super.get<ReportTemplateConfig[]>(path);
    }

    getAllConfigsByFacilityAndReport(facilityId: string, reportName: string): Promise<ReportTemplateConfig[]> {
        const path =
            `/reporttemplateconfig/getAllConfigsByFacilityAndReport?facilityId=` +
            encodeURIComponent(facilityId) +
            `&reportName=` +
            encodeURIComponent(reportName);
        return super.get<ReportTemplateConfig[]>(path);
    }

    getreportDataByFacility1(facilityId: string) {
        let path = `/Roundofsettom/getreportDataByFacility?facilityId=` + facilityId;
        return super.get<RoundOFFModel[]>(path);
    }
}
