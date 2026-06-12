import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { CpoeRestService } from './base/cpoe-rest-service';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { AnalysisPlanModel } from '../models/analysis-plan-model';
import { Inject, Injectable } from '@angular/core';

@Injectable()
export class AnalysisPlanService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAnalysisPlan(
        id: string
    ): Promise<AnalysisPlanModel> {
        let url = `/AnalysisPlan/${id}`;
        return super.get<AnalysisPlanModel>(url);
    }

    getAnalysisPlans(filter: Filter, selectedId: string = ''): Promise<HttpResponse<AnalysisPlanModel>> {
        let url = `/AnalysisPlan?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AnalysisPlanModel>(url);
    }
    getByPatientIdVisitNumberId(pId: string, appointmentId: string): Promise<AnalysisPlanModel> {
        let url = `/AnalysisPlan/getbypatientIdvisitNumberId?pId=` + pId + `&appointmentId=` + appointmentId;
        return super.get<AnalysisPlanModel>(url);
    }

    create(entity: AnalysisPlanModel): Promise<any> {
        var path = `/AnalysisPlan/`;
        return this.post(path, entity);
    }
    update(entity: AnalysisPlanModel): Promise<void> {
        var path = `/AnalysisPlan/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/AnalysisPlan/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/AnalysisPlans", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<AnalysisPlanModel> {
        let url = `/AnalysisPlan/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<AnalysisPlanModel>(url);
    }
}