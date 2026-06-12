import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { from, of } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import { DwbLandingScreenModel } from '../models/dwb-landing-screen-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DwbLandingScreenService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getappoinmetns(filter: Filter,
        selectedId: string = '',
        fromDate: string,
        toDate: string = '',
        facilityId: string = '',
        patientId: string = '',
        departmentId: string = '',
        clinicId: string = '',
        doctorId: string = ""): Promise<HttpResponse<DwbLandingScreenModel>> {
        var url =
            `/appointmentdetail?selectedId=` +
            selectedId +
            `&facilityId=` +
            facilityId +
            `&patientId=` +
            patientId +
            `&departmentId=` +
            departmentId +
            `&clinicId=` +
            clinicId +
            `&doctorId=` +
            doctorId +
            `&fromdate=` +
            new Date(fromDate).toDateString() +
            `&todate=` +
            new Date(toDate).toDateString() +
            `&` +
            filter.getQueryString();
        return super.getResponse<DwbLandingScreenModel>(url);
    }
}