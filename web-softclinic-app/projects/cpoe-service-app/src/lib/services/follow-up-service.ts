import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CpoeRestService } from './base/cpoe-rest-service';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { FollowUpModel } from '../models/follow-up-model';

@Injectable()
export class FollowUpService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getReviewSystem(
        id: string
    ): Promise<FollowUpModel> {
        let url = `/followup/${id}`;
        return super.get<FollowUpModel>(url);
    }

    getReviewSystems(filter: Filter, selectedId: string = ''): Promise<HttpResponse<FollowUpModel>> {
        let url = `/followup?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FollowUpModel>(url);
    }
    getByPatientIdVisitNumberId(patientId: string, appointmentId: string): Promise<FollowUpModel> {
        let url = `/followup/getbypatientIdvisitNumberId?patientId=` + patientId + `&appointmentId=` + appointmentId;
        return super.get<FollowUpModel>(url);
    }

    create(entity: FollowUpModel): Promise<any> {
        var path = `/followup/`;
        return this.post(path, entity);
    }
    update(entity: FollowUpModel): Promise<void> {
        var path = `/followup/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/followup/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/FollowUp", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<any> {
        let url = `/followup/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<any>(url);
    }
}