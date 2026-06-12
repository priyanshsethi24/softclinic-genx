import { AppointmentCategoryMasterModel } from "../models/appointment-category-master-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { CpoeRestService } from './base/cpoe-rest-service';
//import { PatientRestService } from "../../../../patient-service-app/src/lib/services/base/patient-rest-service";

@Injectable()
export class AppointmentCategoryMasterService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAppointmentCategoryMasterList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<AppointmentCategoryMasterModel>> {
        let url = `/AppointmentCategoryMasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AppointmentCategoryMasterModel>(url);
    }
    getAppointmentCategoryMaster(id: string): Promise<AppointmentCategoryMasterModel> {
        let url = `/AppointmentCategoryMasters/${id}`;
        return super.get<AppointmentCategoryMasterModel>(url);
    }

    remove(id: string) {
        var path = `/AppointmentCategoryMasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: AppointmentCategoryMasterModel): Promise<void> {
        var path = `/AppointmentCategoryMasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AppointmentCategoryMasterModel): Promise<void> {
        var path = `/AppointmentCategoryMasters/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/appointmentcategorymaster", filter, selector, skipDeleted);
    }

    //TODO
    // getgenderlist(): Promise<CommonDropdownModel[]> {
    //     return super.get<CommonDropdownModel[]>(this.environmentData.patientServiceUrl + `/patientprefix/genderlist`);
    // }

    // getServicesList(serviceType: string): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/services?$Filter=type eq '` + serviceType + `'&$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getServicesMasterList(serviceType: string, serviceGroupId: string): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/services?$Filter=type eq '` + serviceType + ` And servicegroupid eq '` + serviceGroupId + ` '&$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }
}
