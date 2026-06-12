import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
} from "pck-general-components";
import { from, Observable, of } from "rxjs";
import { PatientSearchModel } from "../models/patient-search-model";

@Injectable()
export class PatientInfoService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  // search(term: string): Observable<PatientSearchModel[]> {
  //     if (term === '' || term.length <= 3)// || (term === motherCRNo))
  //     {
  //         return of([]);
  //     }
  //     let url = this.environmentData.patientServiceUrl + `/PatientRegistration/getpatientcodename?filter=` + term;
  //     return from(super.GET<PatientSearchModel[]>(url));
  // }
  search(term: string, patientType: string, admissionStatus: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getpatientcodename?filter=` +
      term +
      `&patientType=` +
      patientType + `&admissionStatus=` + admissionStatus;
    return super.GET<any>(url);
  }

  getPatientregistrationcrno(crNo: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getbycrno?crno=` +
      crNo +
      ``;
    return super.GET<any>(url);
  }

  getregtypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.patientServiceODataUrl +
      `/registrationtypes?$select=displayName,Id`;
    return super.GET<CommonDropdownModel[]>(url);
  }

  getpattypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.patientServiceODataUrl +
      `/patienttypes?$select=displayName,Id`;
    return super.GET<CommonDropdownModel[]>(url);
  }

  getPatientregistrations(
    filter: Filter,
    selectedId: string = "",
    patientTypeId: string = "",
    registrationTypeId: string = ""
  ): Promise<HttpResponse<any>> {
    filter.extraPredicate = "ACTIVE";
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration?selectedId=` +
      selectedId +
      `&patientTypeId=` +
      patientTypeId +
      `&registrationTypeId=` +
      registrationTypeId +
      `&` +
      filter.getQueryString();
    return super.GETRESPONSE<any>(url);
  }


  getPatientregistrationsFacilityWIse(
    filter: Filter,
    selectedId: string = "",
    patientTypeId: string = "",
    registrationTypeId: string = "",
    facilityId: string = ""
  ): Promise<HttpResponse<any>> {
    filter.extraPredicate = "ACTIVE";
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getallpatient?selectedId=` +
      selectedId +
      `&patientTypeId=` +
      patientTypeId +
      `&registrationTypeId=` +
      registrationTypeId +
      `&facilityId=` +
      facilityId +
      `&` +
      filter.getQueryString();
    return super.GETRESPONSE<any>(url);
  }

  // getStateByID(
  //     fieldValue: string = ""
  // ): Promise<any> {
  //     let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=Id eq  ` + fieldValue + `&$select=displayName,Id`;
  //     return super.GET<CommonDropdownModel[]>(url);
  // }

  // getCityByID(
  //     fieldValue: string = ""
  // ): Promise<any> {
  //     let url = this.environmentData.commonServiceODataUrl + `/cities?$Filter=Id eq  ` + fieldValue + `&$select=displayName,Id`;
  //     return super.GET<CommonDropdownModel[]>(url);
  // }

  getCountryByID(fieldValue: string = ""): Promise<any> {
    let url =
      this.environmentData.commonServiceODataUrl +
      `/countries?$Filter=Id eq  ` +
      fieldValue +
      `&$select=displayName,Id`;
    return super.GET<CommonDropdownModel[]>(url);
  }

  getAppointmentListByPatientID(
    patientid: string,
    visittype: string,
    doctorid: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/visitentry/${patientid}/${visittype}/${doctorid}`;
    return super.GET<any>(url);
  }

  getapplicableVisitTypeList(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.patientServiceUrl +
      `/registrationtype/applicableVisitType`;
    return super.GET<CommonDropdownModel[]>(url);
  }

  public fetch_Enum_Gender(enumType: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/${enumType}`;
    return super.GET(url);
  }
}
