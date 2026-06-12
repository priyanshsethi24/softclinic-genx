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
import { radiologyTemplateMasterModel } from '../models/radiology-template-master-model';
@Injectable()
export class RadiologyRequisitionTemplateMasterService extends LabRestService {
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
    ): Promise<HttpResponse<RadiologyRequisitionModel>> {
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
        return super.getResponse<RadiologyRequisitionModel>(url);
    }

    getRadiologyTemplateMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<radiologyTemplateMasterModel>> {
        let url = `/RadiologyTemplateMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<radiologyTemplateMasterModel>(url);
    }

    getRadiologyTemplateMastersData(id: string): Promise<RadiologyRequisitionModel> {
        let url = `/RadiologyTemplateMaster/${id}`;
        return super.get<RadiologyRequisitionModel>(url);
    }

    remove(id: string) {
        var path = `/RadiologyRequisition/${id}`;
        return this.delete(path, null);
    }

    update(entity: radiologyTemplateMasterModel): Promise<void> {
        var path = `/RadiologyTemplateMaster/${entity.id}`;
        return this.put(path, entity);
    }


    create(entity: radiologyTemplateMasterModel): Promise<void> {
        var path = `/RadiologyTemplateMaster/`;
        return super.post(path, entity);
    }

}
