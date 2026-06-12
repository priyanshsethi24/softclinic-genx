import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { LabReportModel } from '../models/lab-report-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class LabReportService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getLab(filter: Filter, selectedId: string = '', appointmentId: string = '', patientId: string = '', status: string = ''): Promise<HttpResponse<LabReportModel[]>> {
        let url = `/labreport?selectedId=` + selectedId + `&appointmentId=` + appointmentId + `&patientId=` + patientId + `&status=` + status + `&` + filter.getQueryString();
        return super.getResponse<LabReportModel[]>(url);
    }

    getLabreport(id: string): Promise<LabReportModel> {
        let url = `/labreport/${id}`;
        return super.get<LabReportModel>(url);
    }

    remove(id: string) {
        var path = `/labreport/${id}`;
        return this.delete(path, null);
    }

    update(entity: LabReportModel): Promise<void> {
        var path = `/labreport/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: LabReportModel): Promise<void> {
        var path = `/labreport/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/labreports", filter, selector, skipDeleted);
    }

    getLabReports(filter: Filter, selectedId: string = '', appointmentId: string = '', patientId: string = '', status: string = ''): Promise<HttpResponse<LabReportModel[]>> {
        var blankResponse: any = [];
        if ((patientId != "00000000-0000-0000-0000-000000000000" && patientId != undefined) && (appointmentId != "00000000-0000-0000-0000-000000000000" && appointmentId != undefined)) {
            let url = `/labreport/getbypatientIappointmentId?selectedId=` + selectedId + `&appointmentId=` + appointmentId + `&patientId=` + patientId + `&status=` + status + `&` + filter.getQueryString();
            return super.getResponse<LabReportModel[]>(url);
        }
        else {
            return blankResponse;
        }
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<LabReportModel> {
        let url = `/labreport/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<LabReportModel>(url);
    }
}
