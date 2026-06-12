import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { AppointmentSlotTypeModel } from '../models/appointment-slot-type-model';
import { ClinicModel } from '../models/clinic-model';
import { CpoeRestService } from './base/cpoe-rest-service';
//import { PatientRestService } from './base/patient-rest-service';

@Injectable()
export class ClinicService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getClinicPageList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<ClinicModel>> {
        let url = `/Clinics?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ClinicModel>(url);
    }

    getById(id: string): Promise<any> {
        let url = `/Clinics/${id}`;
        return super.get<any>(url);
    }

    remove(id: string) {
        var path = `/Clinics/${id}`;
        return this.delete(path, null);
    }
    update(entity: any): Promise<void> {
        var path = `/Clinics`;
        return this.put(path, entity);
    }

    create(entity: ClinicModel): Promise<void> {
        var path = `/Clinics/`;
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
        return super.fetch_Odata("/Clinics", filter, selector, skipDeleted);
    }

    // getFacilityList(): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/facilities?$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getDepartmentList(): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/departments?$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getClinicList(): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/locations?$Filter=locationtypeId  eq 'Laboretory'&$select=Name,Id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getConsultantList(): Promise<any> {
    //     //let url = this.environmentData.HrserviceODataUrl + `/employeemasters?$select=name,id`;
    //     let url = this.environmentData.Hrserviceurl + `/employeemasters/getemployeebytype`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    getAppointmentSlotTypeList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<AppointmentSlotTypeModel>> {
        let url = `/AppointmentSlotTypes?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AppointmentSlotTypeModel>(url);
    }
}
