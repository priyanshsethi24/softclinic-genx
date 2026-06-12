import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { PatientVitalSignRecordingAndReviewingModel, VitalSignRecordingModel } from '../models/patient-vital-sign-recording-and-reviewing-model';
import { CpoeRestService } from './base/cpoe-rest-service';
@Injectable()
export class PatientVitalSignRecordingAndReviewingService extends CpoeRestService {
    patientId: string;
    visitNumberId: string;
    appointmentId: string;
    doctorId: string;
    visitTypeId: string;
    id: string;
    crNo: any;
    code: any;
    noKnowAllergies: boolean = true;
    showContent: boolean;
    isDisabled: boolean;
    patientAge: string;
    facilityId: string;

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getPatientVitalSignRecordingList(filter: Filter, selectedId: string = '', terminologyId: string = ''): Promise<HttpResponse<VitalSignRecordingModel>> {
        let url = `/patientvitalsignrecordingandreviewing?selectedId=` + selectedId +
            `&terminologyId=` + terminologyId +

            `&` + filter.getQueryString();
        return super.getResponse<VitalSignRecordingModel>(url);
    }

    getPatientVitalSignRecording(id: string): Promise<PatientVitalSignRecordingAndReviewingModel[]> {
        let url = `/patientvitalsignrecordingandreviewing/${id}`;
        return super.get<PatientVitalSignRecordingAndReviewingModel[]>(url);
    }

    remove(id: string) {
        var path = `/patientvitalsignrecordingandreviewing/${id}`;
        return this.delete(path, null);
    }
    update(entity: PatientVitalSignRecordingAndReviewingModel): Promise<PatientVitalSignRecordingAndReviewingModel> {
        var path = `/patientvitalsignrecordingandreviewing/${entity.id}`;
        return this.putWithResult(path, entity);
    }
    create(entity: PatientVitalSignRecordingAndReviewingModel): Promise<PatientVitalSignRecordingAndReviewingModel> {
        var path = `/patientvitalsignrecordingandreviewing/`;
        return this.post(path, entity);
    }
    getVitalSignChartConfigurations(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/vitalsignchartconfigurations", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<PatientVitalSignRecordingAndReviewingModel> {
        let url = `/patientvitalsignrecordingandreviewing/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<PatientVitalSignRecordingAndReviewingModel>(url);
    }

    // getbyvitalsignsdistinct(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
    //     return super.fetch_Odata("/patientvitalsignrecordingandreviewings", filter, selector, skipDeleted, expand);
    // }
}