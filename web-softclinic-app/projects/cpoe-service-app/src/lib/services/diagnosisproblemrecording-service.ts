import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisdetailModel } from '../models/diagnosisdetail-model';
import { DiagnosisproblemModel } from '../models/diagnosisproblem-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DiagnosisproblemrecordingService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDiagnosisProblemDetailmasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DiagnosisproblemModel>> {
        let url = `/diagnosisproblemRecording?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DiagnosisproblemModel>(url);
    }

    getDiagnosisProblemDetailmaster(id: string): Promise<DiagnosisproblemModel> {
        let url = `/diagnosisproblemRecording/${id}`;
        return super.get<DiagnosisproblemModel>(url);
    }

    remove(id: string) {
        var path = `/diagnosisproblemRecording/${id}`;
        return this.delete(path, null);
    }

    update(entity: DiagnosisproblemModel): Promise<void> {
        var path = `/diagnosisproblemRecording/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DiagnosisproblemModel): Promise<void> {
        var path = `/diagnosisproblemRecording/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/diagnosisproblemRecordings", filter, selector, skipDeleted);
    }
}
