import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    CommonDropdownModel,
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { RadiologyRequisitionModel } from '../models/radiology-requisition-model';
@Injectable()
export class RadiologyRequisitionService extends LabRestService {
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
        pid: string = "",
        selectedDoctor: string = "",
        selectedUser: string = ""
    ): Promise<HttpResponse<RadiologyRequisitionModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/RadiologyRequisition?selectedId=` +
            selectedId +
            `&facilityId=` + facilityId +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&reqstatus=` + reqstatus +
            `&patientId=` + pid +
            `&selectedDoctor=` + selectedDoctor +
            `&selectedUser=` + selectedUser +
            `&` +
            filter.getQueryString();
        return super.getResponse<RadiologyRequisitionModel>(url);
    }
    getRadiology(
        id: string
    ): Promise<RadiologyRequisitionModel> {
        let url = `/RadiologyRequisition/${id}`;
        return super.get<RadiologyRequisitionModel>(url);
    }

    getRadiologyTemplateData(serviceId: string, doctorId: string): Promise<any> {
        let url = `/RadiologyTemplateMaster/gettemplateforreport?serviceId=${serviceId}&doctorId=${doctorId}`;
        return super.get(url);
    }

    getRadiologyTemplateMastersLinkData(id: string): Promise<RadiologyRequisitionModel> {
        let url = `/RadiologyTemplateMaster/${id}`;
        return super.get<RadiologyRequisitionModel>(url);
    }

    remove(id: string) {
        var path = `/RadiologyRequisition/${id}`;
        return this.delete(path, null);
    }
    update(entity: RadiologyRequisitionModel) {
        var path = `/RadiologyRequisition/${entity.id}`;
        return super.put(path, entity);
    }

    create(entity: RadiologyRequisitionModel): Promise<void> {
        var path = `/RadiologyRequisition/`;
        return super.post(path, entity);
    }

    public fetch_Enum(enumType: string): Promise<any> {
        return super.GET(`/general/enumsbytype/${enumType}`);
    }
}
