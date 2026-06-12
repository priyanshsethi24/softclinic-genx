import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    CommonDropdownModel,
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { radiologyTemplateServiceLinkModel } from '../models/radiology-template-service-link-model';
@Injectable()
export class RadiologyTemplateServiceLinkService extends LabRestService {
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
    ): Promise<HttpResponse<radiologyTemplateServiceLinkModel>> {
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
        return super.getResponse<radiologyTemplateServiceLinkModel>(url);
    }

    getRadiologyTemplateMastersLink(filter: Filter, selectedId: string = ''): Promise<HttpResponse<radiologyTemplateServiceLinkModel>> {
        let url = `/RadiologyTemplateServiceLink?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<radiologyTemplateServiceLinkModel>(url);
    }

    getRadiologyTemplateMastersLinkData(id: string): Promise<radiologyTemplateServiceLinkModel> {
        let url = `/RadiologyTemplateMaster/${id}`;
        return super.get<radiologyTemplateServiceLinkModel>(url);
    }

    getRadiologyTemplateMastersServiceLinkData(id: string): Promise<radiologyTemplateServiceLinkModel> {
        let url = `/RadiologyTemplateServiceLink/${id}`;
        return super.get<radiologyTemplateServiceLinkModel>(url);
    }


    remove(id: string) {
        var path = `/RadiologyTemplateServiceLink/${id}`;
        return this.delete(path, null);
    }

    update(id, entity: radiologyTemplateServiceLinkModel): Promise<void> {
        var path = `/RadiologyTemplateServiceLink/${id}`;
        return this.put(path, entity);
    }


    create(entity: radiologyTemplateServiceLinkModel): Promise<void> {
        var path = `/RadiologyTemplateServiceLink/`;
        return super.post(path, entity);
    }



}
