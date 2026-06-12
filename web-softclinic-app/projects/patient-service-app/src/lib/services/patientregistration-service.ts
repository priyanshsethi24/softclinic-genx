import { PatientregistrationModel } from "../models/patientregistration-model";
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
import { PatientRestService } from "./base/patient-rest-service";
import { PatienttypeModel } from "../models/patienttype-model";
import { Observable, from, of } from "rxjs";
import { PatregiModel } from "../models/patregi-model";
import { PatientprefixModel } from "../models/patientprefix-model";
import { RegistrationtypeModel } from "../models/registrationtype-model";

@Injectable()
export class PatientregistrationService extends PatientRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService,
  ) {
    super(http, environmentData, translationService);
  }

  // getDistrictList(
  //   responseField: string = "",
  //   fieldName: string = "",
  //   fieldValue: string = ""
  // ): Promise<CommonDropdownModel[]> {
  //   var filterModel = new CustomFilterModel(responseField, true);
  //   filterModel.addItem(fieldName, fieldValue);

  //   let url = this.environmentData.commonServiceODataUrl + `/districts?$Filter=stateId eq  ` + fieldValue + `&$select=Name,Id`;

  //   return super.get<CommonDropdownModel[]>(url);
  // }
  // ////TODO
  //   GetDepartmentList(): Promise<CommonDropdownModel[]> {
  //     let url = this.environmentData.commonServiceODataUrl + `/departments?$select=name,id`;
  //     return super.get<CommonDropdownModel[]>(url);
  //   }

  // getdoctorlist(): Promise<CommonDropdownModel[]> {
  //   var url = this.environmentData.commonServiceUrl + `/appointments/getdoctor`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getReferralss(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/referrals?$select=name,id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getreligionList(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/religions?$select=name,id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getmaritalstatus(): Promise<CommonDropdownModel[]> {
  //   var url =
  //     this.environmentData.commonServiceUrl + `/commons/getmaritalstatus`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getCountryList(
  //   responseField: string = "",
  //   fieldName: string = "",
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   var filterModel = new CustomFilterModel(responseField, true);
  //   filterModel.addItem(fieldName, fieldValue);

  //   let url = this.environmentData.commonServiceODataUrl + `/countries?$select=name,id`;
  //   return super.get<any>(url);
  // }

  // getStateList(
  //   responseField: string = "",
  //   fieldName: string = "",
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   var filterModel = new CustomFilterModel(responseField, true);
  //   filterModel.addItem(fieldName, fieldValue);

  //   let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=CountryID eq  ` + fieldValue + `&$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getRelationship(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/relationships?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getstatetvisecityList(
  //   responseField: string = "",
  //   fieldName: string = "",
  //   fieldValue: string = ""
  // ): Promise<CommonDropdownModel[]> {
  //   var filterModel = new CustomFilterModel(responseField, true);
  //   filterModel.addItem(fieldName, fieldValue);

  //   let url = this.environmentData.commonServiceODataUrl + `/cities?$Filter=stateId eq  ` + fieldValue + `&$select=Name,Id`;

  //   return super.get<CommonDropdownModel[]>(url);
  // }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      "/registrationtypes",
      filter,
      selector,
      skipDeleted,
    );
  }

  // getregtypelist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.patientServiceODataUrl + `/registrationtypes?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  //// this method call to  patienttype-service.ts files
  // getpattypelist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.patientServiceODataUrl + `/patienttypes?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  getPatTypeListSingle(id: string): Promise<PatienttypeModel> {
    return super.get<PatienttypeModel>(`/patienttype/${id}`);
  }

  getPatPrefixListSingle(id: string): Promise<PatientprefixModel> {
    return super.get<PatientprefixModel>(`/patientprefix/${id}`);
  }

  // getoccupationlist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/occupationmasters?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  getPatientregistrations(
    filter: Filter,
    selectedId: string = "",
    patientTypeId: string = "",
    registrationTypeId: string = "",
    Gender: string = "",
    cityId?: string,
    startDate?: string,
    endDate?: string,
    ismodel: boolean = false,
  ): Promise<HttpResponse<PatregiModel>> {
    if (startDate != "") {
      startDate = new Date(startDate).toDateString();
    }
    if (endDate != "") {
      endDate = new Date(endDate).toDateString();
    }
    let url = "";
    if (ismodel) {
      url =
        `/PatientRegistration?selectedId=` +
        selectedId +
        `&patientTypeId=` +
        patientTypeId +
        `&registrationTypeId=` +
        registrationTypeId +
        `&gender=` +
        Gender +
        `&registrationDate=` +
        new Date().toDateString() +
        `&cityId=` +
        cityId +
        `&startDate=` +
        startDate +
        `&endDate=` +
        endDate +
        `&` +
        filter.getQueryString();
    } else {
      url =
        `/PatientRegistration?selectedId=` +
        selectedId +
        `&patientTypeId=` +
        patientTypeId +
        `&registrationTypeId=` +
        registrationTypeId +
        `&gender=` +
        Gender +
        `&cityId=` +
        cityId +
        `&startDate=` +
        startDate +
        `&endDate=` +
        endDate +
        `&` +
        filter.getQueryString();
    }

    return super.getResponse<PatregiModel>(url);
  }

  getPatientregistrationsFacilityWIse(
    filter: Filter,
    selectedId: string = "",
    patientTypeId: string = "",
    registrationTypeId: string = "",
    Gender: string = "",
    cityId?: string,
    startDate?: string,
    endDate?: string,
    facilityId: string = "",
    ismodel: boolean = false,
    patientIdentificationNo: string = "",
    dob: string = "",
  ): Promise<HttpResponse<PatregiModel>> {
    if (startDate != "") {
      startDate = new Date(startDate).toDateString();
    }
    if (endDate != "") {
      endDate = new Date(endDate).toDateString();
    }
    if (dob != "") {
      dob = new Date(dob).toDateString();
    }
    let url = "";
    if (ismodel) {
      url =
        `/PatientRegistration/getallpatient?selectedId=` +
        selectedId +
        `&patientTypeId=` +
        patientTypeId +
        `&registrationTypeId=` +
        registrationTypeId +
        `&gender=` +
        Gender +
        `&registrationDate=` +
        new Date().toDateString() +
        `&cityId=` +
        cityId +
        `&startDate=` +
        startDate +
        `&endDate=` +
        endDate +
        `&facilityId=` +
        facilityId +
        `&dob=` +
        dob +
        `&` +
        filter.getQueryString();
    } else {
      url =
        `/PatientRegistration/getallpatient?selectedId=` +
        selectedId +
        `&patientTypeId=` +
        patientTypeId +
        `&registrationTypeId=` +
        registrationTypeId +
        `&gender=` +
        Gender +
        `&cityId=` +
        cityId +
        `&startDate=` +
        startDate +
        `&endDate=` +
        endDate +
        `&` +
        `facilityId=` +
        facilityId +
        `&dob=` +
        dob +
        `&` +
        filter.getQueryString();
    }

    return super.getResponse<PatregiModel>(url);
  }

  getPatientregistration(id: string): Promise<PatientregistrationModel> {
    let url = `/PatientRegistration/${id}`;
    return super.get<PatientregistrationModel>(url);
  }

  getpatientreglist(): Promise<CommonDropdownModel[]> {
    var url = `/PatientRegistration/getpatientreg/`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getPatientregistrationcrno(crNo: string): Promise<PatientregistrationModel> {
    let url = `/PatientRegistration/getbycrno?crno=` + crNo + ``;
    return super.get<PatientregistrationModel>(url);
  }
  // getStaffdetailCode(code: string): Promise<any> {

  //   let url = this.environmentData.Hrserviceurl + `/EmployeeMasters/getbyemployeecode?code=` + code + ``;
  //   return super.get<any>(url);
  // }

  // getIdentificationType(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/identificationtypes?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  search(
    term: string,
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = "",
    dobValue: any = "",
  ): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }
    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("code", term);
    filterModel.addItem("gender", "FEMALE");
    var mdob = new Date(dobValue).toDateString();
    // filterModel.addItem("dob",   new Date(dobValue).toDateString());
    let url =
      `/PatientRegistration/basicinfo?filter=` +
      JSON.stringify(filterModel) +
      `&motherdob=` +
      mdob;
    //let url = this.environmentData.patientServiceODataUrl + `/patientregistrations?$select=Name,Id`;

    return from(super.get<CommonDropdownModel[]>(url));
  }

  remove(id: string) {
    var path = `/PatientRegistration/${id}`;
    return this.delete(path, null);
  }
  update(entity: PatientregistrationModel): Promise<void> {
    var path = `/PatientRegistration/${entity.patregi.id}`;
    return this.put(path, entity);
  }

  create(entity: PatientregistrationModel): Promise<void> {
    var path = `/PatientRegistration/`;
    return this.post(path, entity);
  }

  getRegistrationtypeParamInfoSetting(
    id: string,
  ): Promise<RegistrationtypeModel> {
    let url = `/registrationtype/${id}`;
    return super.get<RegistrationtypeModel>(url);
  }

  // getStateByID(
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=Id eq  ` + fieldValue + `&$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getCityByID(
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   let url = this.environmentData.commonServiceODataUrl + `/cities?$Filter=Id eq  ` + fieldValue + `&$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getCountryByID(
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   let url = this.environmentData.commonServiceODataUrl + `/countries?$Filter=Id eq  ` + fieldValue + `&$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }
  getDataByPatientId(
    pId: string,
    appointmentId: string,
    vitalSignChartId?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/patientvitalsignrecordingandreviewing/getbypatientid?pId=` +
      pId +
      `&appointmentId=` +
      appointmentId +
      `&vitalSignChartId=` +
      vitalSignChartId +
      `&startDate=` +
      startDate +
      `&endDate=` +
      endDate;
    return super.get<any>(url);
  }
  updateImage(entity: any): Promise<void> {
    var path = `/PatientRegistration/imageUpdate?id=` + entity.id;
    return this.put(path, entity);
  }

  getPatientSticker(id: string): Promise<any> {
    let url = `/PatientRegistration/getpatientsticker?id=` + id + ``;
    return super.get<any>(url);
  }

  getPatientListDist(patientIds: string[]): Promise<any> {
    var url = "/PatientRegistration/getbulkpatientListData/";
    return super.post<any>(url, patientIds.toString());
  }

  GetPatientByMobileDobName(
    mobileNo: string,
    dob: any,
    firstName: string,
    lastName: string,
  ): Promise<any> {
    let url =
      `/PatientRegistration/getpatientbymobiledobname?mobileNo=` +
      mobileNo +
      `&dob=` +
      dob +
      `&firstName=` +
      firstName +
      `&lastName=` +
      lastName +
      ``;
    return super.get<any>(url);
  }

  getAdminAppointmentDetails(
    filter: Filter,
    fromDate: string,
    toDate: string,
    facilityId: string,
    patientId: string = "",
  ): Promise<HttpResponse<any>> {
    let url =
      `/AdminAppointmentDetails/getAdminAppointmentDetails?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&facilityId=` +
      facilityId +
      `&patientId=` +
      patientId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  /** Same endpoint as getAdminAppointmentDetails but omits date filtering (empty from/to). Use when scoping by patientId only. */
  getAdminAppointmentDetailsByPatient(
    filter: Filter,
    facilityId: string,
    patientId: string,
  ): Promise<HttpResponse<any>> {
    return this.getAdminAppointmentDetails(
      filter,
      "",
      "",
      facilityId,
      patientId,
    );
  }

  registerPatientFromCpoe(id: string): Promise<any> {
    let url = `/PatientRegistration/importpatientfromcpoe/${id}`;
    return super.post<any>(url, {});
  }

  // Get unregistered patients from CPOE service
  getUnregisteredPatientsFromCpoe(
    filter: Filter,
    facilityId: string = "",
    startDate?: string,
    endDate?: string,
  ): Promise<HttpResponse<any>> {
    if (startDate != "") {
      startDate = new Date(startDate).toDateString();
    }
    if (endDate != "") {
      endDate = new Date(endDate).toDateString();
    }
    
    let url = this.environmentData.cpoeServiceUrl +
      `/PatientRegistration/getunregisteredpatients?facilityId=` +
      facilityId +
      `&startDate=` +
      startDate +
      `&endDate=` +
      endDate +
      `&` +
      filter.getQueryString();
    
    return super.getResponse<any>(url);
  }

  // Get patient details from CPOE service by ID
  getPatientFromCpoeById(id: string): Promise<any> {
    let url = this.environmentData.cpoeServiceUrl + `/PatientRegistration/${id}`;
    return super.get<any>(url);
  }
}
