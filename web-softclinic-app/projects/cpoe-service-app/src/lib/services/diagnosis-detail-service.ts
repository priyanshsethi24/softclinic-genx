import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisdetailModel } from '../models/diagnosisdetail-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DiagnosisDetailService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDiagnosisdetailrecordings(filter: Filter, selectedId: string = '', patientId: string = "", visitNumberId: string = ""): Promise<HttpResponse<DiagnosisdetailModel>> {
        let url = `/diagnosisdetailrecording?selectedId=` + selectedId + `&patientId=` + patientId + `&visitNumberId=` + visitNumberId + `&` + filter.getQueryString();
        return super.getResponse<DiagnosisdetailModel>(url);
    }

    getDiagnosisDetails(pId: string, appointmentId?: string, status: string = ""): Promise<DiagnosisdetailModel[]> {
        let url = `/diagnosisdetailrecording/getbypatientIvisitNumber?id=` + pId + `&appointmentId=` + appointmentId + `&status=` + status;
        return super.get<DiagnosisdetailModel[]>(url);
    }

    getDiagnosisdetailrecording(id: string): Promise<DiagnosisdetailModel> {
        let url = `/diagnosisdetailrecording/${id}`;
        return super.get<DiagnosisdetailModel>(url);
    }

    remove(id: string) {
        var path = `/diagnosisdetailrecording/${id}`;
        return this.delete(path, null);
    }

    update(entity: DiagnosisdetailModel): Promise<void> {
        var path = `/diagnosisdetailrecording/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DiagnosisdetailModel): Promise<void> {
        var path = `/diagnosisdetailrecording/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/diagnosisdetailrecordings", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<DiagnosisdetailModel> {
        let url = `/diagnosisdetailrecording/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<DiagnosisdetailModel>(url);
    }
}
