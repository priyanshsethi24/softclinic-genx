import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { radiologyTemplateDoctorLinkModel } from '../models/radiology-template-doctor-link-model';

@Injectable()
export class RadiologyTemplateDoctorLinkService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAllRadiology(
        filter: Filter,
        selectedId: string = "",
        facilityId: string = '',
        fromDate: string = '',
        toDate: string = '',
        reqstatus: string = '',
        pid: string = ""
    ): Promise<HttpResponse<radiologyTemplateDoctorLinkModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/RadiologyTemplateMaster?selectedId=` +
            selectedId +
            `&facilityId=` + facilityId +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&reqstatus=` + reqstatus +
            `&patientId=` + pid +
            `&` +
            filter.getQueryString();
        return super.getResponse<radiologyTemplateDoctorLinkModel>(url);
    }

    getRadiologyTemplateDoctorLink(filter: Filter, selectedId: string = ''): Promise<HttpResponse<radiologyTemplateDoctorLinkModel>> {
        let url = `/RadiologyTemplateDoctorLink?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<radiologyTemplateDoctorLinkModel>(url);
    }

    getRadiologyTemplateMastersLinkData(id: string): Promise<radiologyTemplateDoctorLinkModel> {
        let url = `/RadiologyTemplateMaster/${id}`;
        return super.get<radiologyTemplateDoctorLinkModel>(url);
    }

    getRadiologyTemplateDoctorLinkData(id: string): Promise<radiologyTemplateDoctorLinkModel> {
        let url = `/RadiologyTemplateDoctorLink/${id}`;
        return super.get<radiologyTemplateDoctorLinkModel>(url);
    }


    remove(id: string) {
        var path = `/RadiologyTemplateDoctorLink/${id}`;
        return this.delete(path, null);
    }

    update(id, entity: radiologyTemplateDoctorLinkModel): Promise<void> {
        var path = `/RadiologyTemplateDoctorLink/${id}`;
        return this.put(path, entity);
    }


    create(entity: radiologyTemplateDoctorLinkModel): Promise<void> {
        var path = `/RadiologyTemplateDoctorLink/`;
        return super.post(path, entity);
    }



}
