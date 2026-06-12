import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService, CommonDropdownModel } from 'pck-general-components';
import { RefractionModel } from '../models/refraction-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class RefractionCorrectionService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getRefractionData(patientId: string, appointmentId: string): Promise<RefractionModel> {
        let url = "/RefractionCorrection/getbypatientIvisitNumber?patientId=" + patientId + "&appointmentId=" + appointmentId;
        return super.get<RefractionModel>(url);
    }

    update(entity: RefractionModel): Promise<void> {
        var path = "/RefractionCorrection/" + entity[0].id;
        return this.put(path, entity);
    }

    create(entity: RefractionModel): Promise<void> {
        var path = `/RefractionCorrection/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/RefractionCorrection", filter, selector, skipDeleted);
    }

    getRefractionCorrectionList(): Promise<CommonDropdownModel[]> {
        let url = `/general/enumsbytype/RefractionCorrection`;
        return super.get<CommonDropdownModel[]>(url);
    }

}
