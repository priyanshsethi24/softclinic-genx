import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { AllergenmasterModel } from '../models/allergenmaster-model';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { SubjectiveObjectiveModel } from '../models/subjective-objective-model';

@Injectable()
export class SubjectiveObjectiveService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSubjectiveObjective(
        id: string
    ): Promise<SubjectiveObjectiveModel> {
        let url = `/SubjectiveObjective/${id}`;
        return super.get<SubjectiveObjectiveModel>(url);
    }

    getSubjectiveObjectives(filter: Filter, selectedId: string = ''): Promise<HttpResponse<SubjectiveObjectiveModel>> {
        let url = `/SubjectiveObjective?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<SubjectiveObjectiveModel>(url);
    }
    getByPatientIdVisitNumberId(pId: string, appointmentId: string): Promise<SubjectiveObjectiveModel> {
        let url = `/SubjectiveObjective/getbypatientIdvisitNumberId?pId=` + pId + `&appointmentId=` + appointmentId;
        return super.get<SubjectiveObjectiveModel>(url);
    }

    create(entity: SubjectiveObjectiveModel): Promise<any> {
        var path = `/SubjectiveObjective/`;
        return this.post(path, entity);
    }
    update(entity: SubjectiveObjectiveModel): Promise<void> {
        var path = `/SubjectiveObjective/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/SubjectiveObjective/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/SubjectiveObjectives", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<SubjectiveObjectiveModel> {
        let url = `/SubjectiveObjective/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<SubjectiveObjectiveModel>(url);
    }
}
