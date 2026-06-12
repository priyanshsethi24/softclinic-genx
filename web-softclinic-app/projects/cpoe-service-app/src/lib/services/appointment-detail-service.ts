import { AppointmentdetailModel } from "../models/appointmentdetail-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import {
  Filter,
  PagedData,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
//import { PatientRestService } from "patient-rest-service";
import { Observable, Subject, forkJoin, from, of } from "rxjs";
import { CpoeRestService } from "./base/cpoe-rest-service";
import { PrintCaseSheetModel } from "../models/Print-case-sheet-model";
import { catchError, map } from "rxjs/operators";

@Injectable()
export class AppointmentDetailService extends CpoeRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  PatEligibilityData = new Subject();

  getAppointmentDetailList(
    filter: Filter,
    selectedId: string = "",
    selectedPatientId: string = "",
    selectedFacilityId: string = "",
    selectedClinicId: string = "",
    selectedDoctorId: string = "",
    selectedServiceId: string = "",
    selectedDepartmentId: string = "",
    selectedpatientTrackingId: string = "",
    selectedStatus: string = "",
    fromdate: string = "",
    todate: string = ""
  ): Promise<HttpResponse<AppointmentdetailModel>> {
    if (fromdate != "") {
      const fromDateObj = new Date(fromdate);
      if (!isNaN(fromDateObj.getTime())) {
        fromdate = fromDateObj.toDateString();
      } else {
        fromdate = "";
      }
    }
    if (todate != "") {
      const toDateObj = new Date(todate);
      if (!isNaN(toDateObj.getTime())) {
        todate = toDateObj.toDateString();
      } else {
        todate = "";
      }
    }

    let url =
      `/appointmentdetail?selectedId=` +
      selectedId +
      `&patientId=` +
      selectedPatientId +
      `&facilityId=` +
      selectedFacilityId +
      `&clinicId=` +
      selectedClinicId +
      `&doctorId=` +
      selectedDoctorId +
      `&serviceId=` +
      selectedServiceId +
      `&departmentId=` +
      selectedDepartmentId +
      `&patientTrackingId=` +
      selectedpatientTrackingId +
      "&appointmentStatus=" +
      selectedStatus +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate +
      "&" +
      filter.getQueryString();
    return super.getResponse<AppointmentdetailModel>(url);
  }

  remove(id: string) {
    var path = `/appointmentdetail/${id}`;
    return this.delete(path, null);
  }
  update(entity: AppointmentdetailModel): Promise<void> {
    var path = `/appointmentdetail/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: AppointmentdetailModel): Promise<void> {
    var path = `/appointmentdetail/`;
    return this.post(path, entity);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      "/appointmentdetails",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataPatientTrackings(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata("/patienttracking", filter, selector, skipDeleted);
  }

  fetchOdataPatientTracking(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(this.translationService.translate('LocalStorageConstant.PatientTracking'));
      if (response && response != null) {
        resolve(JSON.parse(response));
      }
      else {
        this.fetchOdataPatientTrackings(filter, selector, skipDeleted).then((response) => {
          localStorage.setItem(this.translationService.translate('LocalStorageConstant.PatientTracking'), JSON.stringify(response));
          resolve(response);
        });
      }
    })
  }

  getAppointment(id: string): Promise<AppointmentdetailModel> {
    let url = `/appointmentdetail/${id}`;
    return super.get<AppointmentdetailModel>(url);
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

  getAllAppointmentList(
    patientId: string = "",
    facilityId: string = "",
    clinicId: string = "",
    doctorId: string = "",
    serviceId: string = "",
    patientTrackingId: string = ""
  ): Promise<AppointmentdetailModel[]> {
    var filterModel = new CustomFilterModel("", false);
    if (patientId != "") filterModel.addItem("patientid", patientId);
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    if (clinicId != "") filterModel.addItem("clinicid", clinicId);
    if (doctorId != "") filterModel.addItem("doctorid", doctorId);
    if (serviceId != "") filterModel.addItem("serviceid", serviceId);
    if (patientTrackingId != "")
      filterModel.addItem("patientTrackingId", patientTrackingId);
    let url =
      `/appointmentdetail/getappointmentslist?filter=` +
      JSON.stringify(filterModel);
    return super.get<AppointmentdetailModel[]>(url);
  }

  getAppointmentList(
    fromDate: string,
    toDate: string = "",
    patientId: string = "",
    facilityId: string = "",
    clinicId: string = "",
    doctorId: string = "",
    serviceId: string = "",
    departmentId: string = ""
  ): Promise<AppointmentdetailModel[]> {
    if (fromDate === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);

    const fromDateObj = new Date(fromDate);
    const toDateObj = new Date(toDate);

    if (!isNaN(fromDateObj.getTime())) {
      filterModel.addItem("fromdate", fromDateObj.toDateString());
    }

    if (toDate && !isNaN(toDateObj.getTime())) {
      filterModel.addItem("todate", toDateObj.toDateString());
    }

    if (patientId != "") filterModel.addItem("patientid", patientId);
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    if (clinicId != "") filterModel.addItem("clinicid", clinicId);
    if (doctorId != "") filterModel.addItem("doctorid", doctorId);
    if (serviceId != "") filterModel.addItem("serviceid", serviceId);
    if (departmentId != "") filterModel.addItem("departmentid", departmentId);

    let url =
      `/appointmentdetail/getappointmentslist?filter=` +
      JSON.stringify(filterModel);
    return super.get<AppointmentdetailModel[]>(url);
  }

  getPreviousAppointmentList(
    toDate: string = "",
    patientId: string = "",
    facilityId: string = "",
    clinicId: string = "",
    doctorId: string = "",
    serviceId: string = ""
  ): Promise<AppointmentdetailModel[]> {
    if (toDate === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);
    const toDateObj = new Date(toDate);
    if (!isNaN(toDateObj.getTime())) {
      filterModel.addItem("todate", toDateObj.toDateString());
    }

    if (patientId != "") filterModel.addItem("patientid", patientId);
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    if (clinicId != "") filterModel.addItem("clinicid", clinicId);
    if (doctorId != "") filterModel.addItem("doctorid", doctorId);
    if (serviceId != "") filterModel.addItem("serviceid", serviceId);

    let url =
      `/appointmentdetail/getappointmentslist?filter=` +
      JSON.stringify(filterModel);
    return super.get<AppointmentdetailModel[]>(url);
  }

  // getPatientListDistinct(patientIds: string[]): Promise<any> {
  //     let url = this.environmentData.patientServiceODataUrl + '/patientregistrations?$select=name,id,displayname &$filter=id in(' + patientIds.toString() + ')';
  //     return super.get<any>(url);
  // }

  getPrintCaseSheet(appointmentId: string): Promise<PrintCaseSheetModel> {
    let url =
      `/PatientConsultationSoapNotes/generatePrintCaseSheet?appointmentId=` +
      appointmentId;
    return super.get<PrintCaseSheetModel>(url);
  }

  getStatusColors(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/outpatientConfigurations",
      filter,
      selector,
      skipDeleted
    );
  }

  getAppointmentDetailsByTenantId(): Promise<any> {
    let url = `/appointmentdetail/GetAppointmentDetailsByTenantId`;
    return super.get<any>(url);
  }

  createunRegisterPatient(entity: any): Promise<any> {
    var path = `/PatientRegistration/`;
    return this.post(path, entity);
  }
}
