import { BaymanagementModel } from '../models/bay-management-model';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
//import { PatientRestService } from "patient-rest-service";
import { Observable, from, of } from 'rxjs';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class BayManagementService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAppointmentDetailList(
        filter: Filter, code: string = "",
        selectedId: string = "", selectedPatientId: string = "", selectedFacilityId: string = "", selectedClinicId: string = "", selectedDoctorId: string = "", selectedServiceId: string = "", selectedDepartmentId: string = "", formdate: string = "", todate: string = ""): Promise<HttpResponse<BaymanagementModel>> {
        let url = `/appointmentdetail?selectedId=` + selectedId + `&patientId=` + selectedPatientId + `&facilityId=` + selectedFacilityId + `&clinicId=` + selectedClinicId + `&doctorId=` + selectedDoctorId + `&serviceId=` + selectedServiceId + `&departmentId=` + selectedDepartmentId + '&fromdate=' + formdate + '&todate=' + todate + '&' + filter.getQueryString();
        return super.getResponse<BaymanagementModel>(url);
    }
    remove(id: string) {
        var path = `/appointmentdetail/${id}`;
        return this.delete(path, null);
    }
    update(entity: BaymanagementModel): Promise<void> {
        var path = `/appointmentdetail/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BaymanagementModel): Promise<void> {
        var path = `/appointmentdetail/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/appointmentdetails", filter, selector, skipDeleted);
    }


    getAppointment(id: string): Promise<BaymanagementModel> {
        let url = `/appointmentdetail/${id}`;
        return super.get<BaymanagementModel>(url);
    }
    //TODO

    // getAppointmentCategoryList(serviceType: string): Promise<any> {
    //     let url = this.environmentData.cpoeServiceODataUrl + `/appointmentcategorymaster?$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getAppointmentStatusList(): Promise<CommonDropdownModel[]> {
    //     return super.get<CommonDropdownModel[]>(
    //         `/appointmentdetail/appointmentstatuslist`
    //     );
    // }


    // getServicesList(): Promise<any> {
    //     //ToDo : add bellow condition
    //     ////service_type_id='Select Id from servicetypemaster Where name='Consultations' and serviceinformationsetting.appointment_required=true
    //     let url = this.environmentData.commonServiceODataUrl + `/services?$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getPatientCondition(): Promise<CommonDropdownModel[]> {
    //     return super.get<CommonDropdownModel[]>(`/appointmentdetail/patientcondition`);
    // }

    // getReferredByList(): Promise<any> {
    //     //ToDo : add bellow condition
    //     ////employeeprofessionaldetail.employee_category ='Select Id from employeecategory Where name='Doctor' 
    //     let url = this.environmentData.HrserviceODataUrl + `/employeemasters?$select=name,id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getStateList(fieldValue: string = ""): Promise<any> {
    //     let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=CountryID eq  ` + fieldValue + `&$select=Name,Id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getStatetViseCityList(fieldValue: string = ""): Promise<CommonDropdownModel[]> {
    //     let url = this.environmentData.commonServiceODataUrl + `/cities?$Filter=stateId eq  ` + fieldValue + `&$select=Name,Id`;
    //     return super.get<CommonDropdownModel[]>(url);
    // }

    // getPatientList(): Observable<CommonDropdownModel[]> {
    //     let term: string = "";
    //     var url = `/PatientRegistration/getpatientreg/?name=` + term;
    //     return from(super.get<CommonDropdownModel[]>(url));
    // }



    // getPatientList(term: string): Observable<CommonDropdownModel[]> {
    //     if (term === '') {
    //         return of([]);
    //     }
    //     var url = this.environmentData.patientServiceUrl + `/PatientRegistration/getpatientreg/?name=` + term;
    //     return from(super.get<CommonDropdownModel[]>(url));
    // }


    getAllAppointmentList(patientId: string = "", facilityId: string = "", clinicId: string = "",
        doctorId: string = "", serviceId: string = ""): Promise<BaymanagementModel[]> {
        var filterModel = new CustomFilterModel("", false);
        if (patientId != "")
            filterModel.addItem("patientid", patientId);
        if (facilityId != "")
            filterModel.addItem("facilityid", facilityId);
        if (clinicId != "")
            filterModel.addItem("clinicid", clinicId);
        if (doctorId != "")
            filterModel.addItem("doctorid", doctorId);
        if (serviceId != "")
            filterModel.addItem("serviceid", serviceId);

        let url = `/appointmentdetail/getappointmentslist?filter=` + JSON.stringify(filterModel);
        return super.get<BaymanagementModel[]>(url);
    }


    getAppointmentList(fromDate: string, toDate: string = "", patientId: string = "", facilityId: string = "", clinicId: string = "",
        doctorId: string = "", serviceId: string = "", departmentId: string = ""): Promise<BaymanagementModel[]> {
        if (fromDate === '') {
            return null;
        }
        var filterModel = new CustomFilterModel("", false);
        filterModel.addItem("fromdate", new Date(fromDate).toDateString());
        filterModel.addItem("todate", new Date(toDate).toDateString());
        if (patientId != "")
            filterModel.addItem("patientid", patientId);
        if (facilityId != "")
            filterModel.addItem("facilityid", facilityId);
        if (clinicId != "")
            filterModel.addItem("clinicid", clinicId);
        if (doctorId != "")
            filterModel.addItem("doctorid", doctorId);
        if (serviceId != "")
            filterModel.addItem("serviceid", serviceId);
        if (departmentId != "")
            filterModel.addItem("departmentid", departmentId);

        let url = `/appointmentdetail/getappointmentslist?filter=` + JSON.stringify(filterModel);
        return super.get<BaymanagementModel[]>(url);
    }

    getPreviousAppointmentList(toDate: string = "", patientId: string = "", facilityId: string = "", clinicId: string = "",
        doctorId: string = "", serviceId: string = ""): Promise<BaymanagementModel[]> {
        if (toDate === '') {
            return null;
        }
        var filterModel = new CustomFilterModel("", false);
        filterModel.addItem("todate", new Date(toDate).toDateString());
        if (patientId != "")
            filterModel.addItem("patientid", patientId);
        if (facilityId != "")
            filterModel.addItem("facilityid", facilityId);
        if (clinicId != "")
            filterModel.addItem("clinicid", clinicId);
        if (doctorId != "")
            filterModel.addItem("doctorid", doctorId);
        if (serviceId != "")
            filterModel.addItem("serviceid", serviceId);

        let url = `/appointmentdetail/getappointmentslist?filter=` + JSON.stringify(filterModel);
        return super.get<BaymanagementModel[]>(url);
    }


    // getPatientListDistinct(patientIds: string[]): Promise<any> {
    //     let url = this.environmentData.patientServiceODataUrl + '/patientregistrations?$select=name,id,displayname &$filter=id in(' + patientIds.toString() + ')';
    //     return super.get<any>(url);
    // }
}
