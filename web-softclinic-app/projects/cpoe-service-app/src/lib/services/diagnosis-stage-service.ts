import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisStageModel } from '../models/diagnosis-stage-model';

@Injectable()
export class DiagnosisStageService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDiagnosisStagemasters(filter: Filter, selectedId: string = '', stageId): Promise<HttpResponse<DiagnosisStageModel>> {
        let url = `/diagnosisstage?selectedId=` + selectedId + `&stageType=` + stageId + `&` + filter.getQueryString();
        return super.getResponse<DiagnosisStageModel>(url);
    }

    getDiagnosisStagenmaster(id: string): Promise<DiagnosisStageModel> {
        let url = `/diagnosisstage/${id}`;
        return super.get<DiagnosisStageModel>(url);
    }

    remove(id: string) {
        var path = `/diagnosisstage/${id}`;
        return this.delete(path, null);
    }

    update(entity: DiagnosisStageModel): Promise<void> {
        var path = `/diagnosisstage/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DiagnosisStageModel): Promise<void> {
        var path = `/diagnosisstage/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/diagnosisstage", filter, selector, skipDeleted);
    }
}
