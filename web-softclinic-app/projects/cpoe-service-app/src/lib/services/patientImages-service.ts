import { Inject, Injectable } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { CaptureImages } from '../models/capture-model';
import { HttpClient, HttpResponse } from '@angular/common/http';

@Injectable()
export class PatientImagesService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getpatientImagesmasterss(filter: Filter, selectedId: string = '',): Promise<HttpResponse<CaptureImages>> {
        let url = `/patientimages?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<CaptureImages>(url);
    }

    update(entity: CaptureImages): Promise<void> {
        var path = `/patientimages/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: CaptureImages): Promise<void> {
        var path = `/patientimages/`;
        return this.post(path, entity);
    }

    getPatientImageData(patientId: string, appointmentId: string): Promise<CaptureImages> {
        let url = "/patientimages/getbypatientIvisitNumber?patientId=" + patientId + "&appointmentId=" + appointmentId;
        return super.get<CaptureImages>(url);
    }
}
