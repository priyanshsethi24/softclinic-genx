import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CpoeRestService } from './base/cpoe-rest-service';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ReviewSystemModel } from '../models/review-system-model';

@Injectable()
export class ReviewSystemService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getReviewSystem(
        id: string
    ): Promise<ReviewSystemModel> {
        let url = `/ReviewSystem/${id}`;
        return super.get<ReviewSystemModel>(url);
    }

    getReviewSystems(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ReviewSystemModel>> {
        let url = `/ReviewSystem?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ReviewSystemModel>(url);
    }
    getByPatientIdVisitNumberId(pId: string, appointmentId: string): Promise<ReviewSystemModel> {
        let url = `/ReviewSystem/getbypatientIdvisitNumberId?pId=` + pId + `&appointmentId=` + appointmentId;
        return super.get<ReviewSystemModel>(url);
    }

    create(entity: ReviewSystemModel): Promise<any> {
        var path = `/ReviewSystem/`;
        return this.post(path, entity);
    }
    update(entity: ReviewSystemModel): Promise<void> {
        var path = `/ReviewSystem/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/ReviewSystem/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/ReviewSystem", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<ReviewSystemModel> {
        let url = `/ReviewSystem/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<ReviewSystemModel>(url);
    }
}