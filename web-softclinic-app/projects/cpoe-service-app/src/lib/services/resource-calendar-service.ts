import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { ResourceCalendar } from "../models/resource-calendar";
import { AppointmentSlotTypeModel } from '../models/appointment-slot-type-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class ResourceCalendarService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getResourceCalenderList(
        filter: Filter,
        selectedId: string = "", selectedCalendarId: string = "", selectedFacilityId: string = "", selectedDepartmentId: string = "", selectedDoctorId: string = ""
    ): Promise<HttpResponse<ResourceCalendar>> {
        let url = `/ResourceCalendar?selectedId=` + selectedId +
            `&selectedCalendarId=` +
            selectedCalendarId +
            `&selectedFacilityId=` +
            selectedFacilityId +
            `&selectedDepartmentId=` +
            selectedDepartmentId + `&selectedDoctorId=` + selectedDoctorId +
            `&` + filter.getQueryString();
        return super.getResponse<ResourceCalendar>(url);
    }
    getResourceCalendar(id: string): Promise<ResourceCalendar> {
        let url = `/ResourceCalendar/${id}`;
        return super.get<ResourceCalendar>(url);
    }

    remove(id: string) {
        var path = `/ResourceCalendar/${id}`;
        return this.delete(path, null);
    }
    update(entity: ResourceCalendar): Promise<void> {
        var path = `/ResourceCalendar/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ResourceCalendar): Promise<void> {
        var path = `/ResourceCalendar/`;
        return this.post(path, entity);
    }

    getFacilityList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/facilities?$select=displayName,id`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getDepartmentList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/departments?$select=displayName,id`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getClinicList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/locations?$Filter=locationtypeId  eq 'LABORETORY'&$select=displayName,Id`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getConsultantList(): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getemployeebytype?type=DOCTOR`;
        return super.get<CommonDropdownModel[]>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/resourcecalendars", filter, selector, skipDeleted);
    }

    getAppointmentSlotTypeList(
        filter: Filter,
        selectedId: string = "",
        StatusFilter: string = "ACTIVE"
    ): Promise<HttpResponse<AppointmentSlotTypeModel>> {
        let url = `/AppointmentSlotTypes?selectedId=` + selectedId + `&statusFilter=` + StatusFilter + `&` + filter.getQueryString();
        return super.getResponse<AppointmentSlotTypeModel>(url);
    }

    // getservicelist(
    //     fieldName: string = ""
    // ): Promise<any> {
    //     let url = "";
    //     if (fieldName != "") {
    //         url = this.environmentData.commonServiceODataUrl + `/services?$Filter=type eq  '` + fieldName + `'&$select=displayName,id`;
    //     }
    //     else {//`/uommasters?$Filter=uomTypeId eq  '` + fieldValue + `'&$select=name,id`;
    //         url = this.environmentData.commonServiceODataUrl + `/services?$select=displayName,id`;
    //     }
    //     return super.get<any>(url);
    // }


}
