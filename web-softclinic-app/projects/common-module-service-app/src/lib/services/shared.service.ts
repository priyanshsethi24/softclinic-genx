import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
} from "pck-general-components";
import { from, Observable, of } from "rxjs";

@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  getDistrictList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/districts",
      filter,
      selector,
      skipDeleted
    );
  }

  getCountyList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted
    );
  }
  geRelationList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/relationships",
      filter,
      selector,
      skipDeleted
    );
  }

  getregfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }
  getServicelist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted
    );
  }
  GetDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted
    );
  }

  getdoctorlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }
  getReferralss(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/referrals",
      filter,
      selector,
      skipDeleted
    );
  }

  getApplicableVisitType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/applicablevisittypemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getreligionList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/religions",
      filter,
      selector,
      skipDeleted
    );
  }
  getmaritalstatus(): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl + `/commons/getmaritalstatus`;
    return super.get<any>(url);
  }
  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted
    );
  }

  getRelationship(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/relationships",
      filter,
      selector,
      skipDeleted
    );
  }

  getoccupationlist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/occupationmasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getStaffdetailCode(code: string): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/EmployeeMasters/getbyemployeecode?code=` +
      code +
      ``;
    return super.get<any>(url);
  }
  getIdentificationType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/identificationtypes",
      filter,
      selector,
      skipDeleted
    );
  }

  getstatetvisecityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted
    );
  }

  searchstaffcode(
    term: string,
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = ""
  ): Observable<any> {
    if (term === "") {
      return of([]);
    }

    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("code", term);
    let url =
      this.environmentData.Hrserviceurl +
      `/EmployeeMasters/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return from(super.get<any>(url));
  }

  geConsultingDoctorList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }
  getAllPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }

  getsettlementbyinvoice(appointmentId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/settlementmaster/getsettlementbyinvoice?appointmentId=${appointmentId}`;
    return super.get<any>(url);
  }
  getConsultantPrefix(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getPaientByMobileNo(mobileNo: string, type: string = "") {
    let url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getpatientmobile?filter=" +
      mobileNo.toString() +
      "&type=" +
      type;
    return super.get<any>(url);
  }
  getPaientByMobileNumber(
    mobileNo: string,
    isTenantId: boolean = true,
    patientId?: string
  ) {
    let url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getpatientmobileotp?celllnumber=" +
      mobileNo.toString() +
      "&isTenantId=" +
      isTenantId +
      "&patientId=" +
      patientId?.toString();
    return super.get<any>(url);
  }
  getService(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted
    );
  }

  getgeneralApplicationconfiguration(
    filter: Filter,
    selectedId: string = ""
  ): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/generalApplicationconfiguration?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }
  getUserPreference(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getorganizations(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organizations",
      filter,
      selector,
      skipDeleted
    );
  }

  getSponserType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<CommonDropdownModel[]> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organizationmaster",
      filter,
      selector,
      skipDeleted
    );
  }

  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getOrganisation(id: string): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/organization/${id}`;
    return super.get<any>(url);
  }
  getAdmittedPatientList(): Promise<any> {
    let url =
      this.environmentData.ipdServiceUrl + `/discharge/getAdmittedPatientList`;
    return super.get<any>(url);
  }

  fetchOdataBedData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    const url = this.odataUrl(this.environmentData.ipdServiceODataUrl + '/bedslist');
    return this.post<any>(url, {
      filter: filter || null,
      selector: selector || 'displayname,id,name',
      skipDeleted: skipDeleted,
      expand: null,
      topRecord: 1000
    });
  }

  getByPatientId(patientId: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/PatientConsultationSoapNotes/getbypatientidforpatient?patientId=${patientId}`;
    return super.get<any>(url);
  }
  getPatientAddresses(
    filter: Filter,
    selectedId: string = "",
    patientId: string
  ): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientAddress/?patientId=` +
      patientId +
      `&` +
      filter.getQueryString() +
      `&selectedId=` +
      selectedId;
    return super.get<any>(url);
  }


  getUserById(id: string): Promise<any> {
    var url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }
}
