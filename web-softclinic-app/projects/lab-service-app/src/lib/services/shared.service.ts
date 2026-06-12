import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";
import { from, Observable, of, Subject } from "rxjs";
import { map } from "rxjs/operators";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
  QrCodeViewerModel,
} from "pck-general-components";
import { ServiceMasterModel } from "../models/service-master-model";
import { FileManagerModel } from "../models/file-manager-model";
@Injectable()
export class SharedService extends PublicRestService {
  [x: string]: any;
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  disablefield = new Subject();
  // // getDepartmentList(filter: string, selector: string, skipDeleted = true): Promise<any> {
  // //     return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
  // // }

  getSpecialityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }

  getSectionList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/sectionMaster",
      filter,
      selector,
      skipDeleted
    );
  }

  getAdditiveFixativeList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/additivefixatives",
      filter,
      selector,
      skipDeleted
    );
  }

  getServiceTypeList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetypemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getPreparationTimeUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getServices(
    serviceName: string,
    serviceTypeId: string,
    serviceGroupId: string
  ): Promise<any> {
    // var url = this.environmentData.commonServiceODataUrl + `/services?$filter=serviceGroup eq  'laboratory' & serviceType eq  'investigation'  &$select=name,code,serviceTypeId,id`;
    var url =
      this.environmentData.commonServiceUrl +
      `/services/getbyserviceName?serviceSynonymName=` +
      serviceName +
      `&serviceTypeId=` +
      serviceTypeId +
      `&serviceGroupId=` +
      serviceGroupId;
    return super.get<any>(url);
  }
  getInvestigationResultFilePath(id: string): string {
    var url =
      this.environmentData.labserviceUrl +
      +`/investigationresulttypevalue/GetImageById/` +
      id;
    return url;
  }
  getInvestigationTypeList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any[]> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/investigationresulttypevalues",
      filter,
      selector,
      skipDeleted
    );
  }

  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getUserRightsByUserId(userId: string, moduleId: string, subModuleCode: string) {
    let url = this.environmentData.UserServiceUrl + '/users/GetUserRightsByUserId?userId=' + userId + "&moduleId=" + moduleId + "&submoduleCode=" + subModuleCode;
    return super.get<any>(url);
  }

  getApplicationConfigurationList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/generalapplicationconfigurations",
      filter,
      selector,
      skipDeleted
    );
  }

  getTimeZoneData(id: string): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
    return super.get<any>(url);
  }

  search(
    term: string,
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = ""
  ): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }

    var filterModel = new CustomFilterModel(responseField, false);
    // Only add extra filter when a value is provided (avoids empty filters like name="" that can return no rows)
    if (fieldName && fieldValue !== undefined && fieldValue !== null && String(fieldValue).trim() !== "") {
      filterModel.addItem(fieldName, fieldValue);
    }
    filterModel.addItem("name", term);
    let filterJson = JSON.stringify(filterModel);
    let encodedFilter = encodeURIComponent(filterJson);

    let url =
      this.environmentData.commonServiceUrl +
      `/services/basicinfo?filter=` +
      encodedFilter;

    // Backend sometimes returns:
    // - array of rows
    // - { value: [...] }
    // - single object row
    // NgbTypeahead requires an array to open the popup.
    return from(super.get<any>(url)).pipe(
      map((res: any): CommonDropdownModel[] => {
        if (!res) return [];
        if (Array.isArray(res)) return res;
        if (Array.isArray(res.value)) return res.value;
        if (typeof res === "object") return [res];
        return [];
      }),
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

  getDurationUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any[]> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getService(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/services/${id}`;
    return super.get<any>(url);
  }

  getFacilityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchFacilityOdata(
    filter: string,
    selector: string,
    skipDeleted?: boolean,
    expand?: string
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  getFacilityListn(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    let url = this.environmentData.commonServiceODataUrl + `/facilities`;
    return super.get<CommonDropdownModel[]>(url);
  }
  /*getDepartmentList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/departments", filter, selector, skipDeleted);
    }*/
  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    let url =
      this.environmentData.commonServiceODataUrl +
      `/departments?$select=displayName,id`;
    return super.get<CommonDropdownModel[]>(url);
  }

  fetchOdataDepartment(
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

  getClinicList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getClinicRC(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted
    );
  }

  getPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }
  geConsultingDoctorList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }
  getAllInvestigationListDistinct(investigationIds: string[]): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      "/investigation/getinvestigationlist?filter=" +
      investigationIds.toString();
    return super.get<any>(url);
  }
  getInvestigationResultList(
    investigationIds: string[],
    requisitionEntryId: string
  ): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      `/resultentry/getinvestigationresultlist?filter=` +
      investigationIds.toString() +
      `&requisitionEntryId=` +
      requisitionEntryId;
    return super.get<any>(url);
  }
  getPatientregistration(id: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
    return super.get<any>(url);
  }
  getAppointment(id: string): Promise<any> {
    let url = this.environmentData.cpoeServiceUrl + `/appointmentdetail/${id}`;
    return super.get<any>(url);
  }
  getFacility(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
    return super.get<any>(url);
  }
  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted
    );
  }
  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted
    );
  }
  getStatetViseCityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted
    );
  }
  getEmployee(id: string): Promise<any> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return super.get<any>(url);
  }
  getprefix(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientprefixs",
      filter,
      selector,
      skipDeleted
    );
  }


  fetch_Enum_From_CPOEService(enumType: string): Promise<any> {
    var url =
      this.environmentData.cpoeServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }
  getuserlist(
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = ""
  ): Promise<CommonDropdownModel[]> {
    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);

    let url =
      this.environmentData.UserServiceUrl +
      `/users/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return super.get<CommonDropdownModel[]>(url);
  }
  fetchOdataDesignation(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeedesignations",
      filter,
      selector,
      skipDeleted
    );
  }
  fetctOdataspecialityData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }

  geaccoutingList(type: string): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=` +
      type;
    return super.get<CommonDropdownModel[]>(url);
  }
  geTechList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=LABORATORYTECHNICIAN`;
    return super.get<any>(url);
  }

  invoicemastersfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/invoicemasters",
      filter,
      selector,
      skipDeleted
    );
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
  getdoctorlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }
  fetctOdataServicesTenantMaster(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetenantmaster",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }
  fetctOdataServices(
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
  fetchOdataFacilty(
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
  getcurrencylistfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted
    );
  }
  employeemasterodata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }
  pdfGenerate(
    contentdata: string,
    uniqueid: string,
    htmlHeaderData: string,
    footerstring: string,
    pageCss: string
  ): Promise<any> {
    var url = this.environmentData.labserviceUrl + `/resultentry/generatePDF`;
    return this.post(
      url,
      contentdata +
      "saparate" +
      uniqueid +
      "saparate" +
      htmlHeaderData +
      "saparate" +
      footerstring +
      "saparate" +
      pageCss
    );
  }

  pdfServiceGenerate(
    entity: string,
    pageType: string,
    actionType: string
  ): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/generatePDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType;
    return this.get(url);
  }

  getLocation(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }
  registrationtype(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/registrationtypes",
      filter,
      selector,
      skipDeleted
    );
  }

  fetch_Enum_Item(enumType: string): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getEncodeDatareportdata(
    moduleId: string,
    reportId: string,
    tenantId: string,
    isdecrpy: string
  ): Promise<QrCodeViewerModel> {
    var url =
      this.environmentData.commonServiceUrl +
      `/QRcodeViewer/getqrcodeviewer/?modulename=` +
      moduleId +
      `&uniquerecordid=` +
      reportId +
      `&tenantid=` +
      tenantId +
      `&decryptdata=` +
      isdecrpy;
    return super.get<QrCodeViewerModel>(url);
  }

  getInvestigationList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      "/investigations",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  getRequisitionStatus(requisitionIds, topRecord) {
    if (requisitionIds != "") {
      return super.FETCH_ODATA(
        this.environmentData.labserviceODataUrl,
        "/requisitionstatus",
        "requisitionentryId in (" + requisitionIds + ")",
        "*",
        false,
        "",
        topRecord
      );
    }
  }

  getInvestigationData(id): Promise<any> {
    let url =
      this.environmentData.labserviceUrl +
      `/Investigation/InvestigationAndInvestigationTenent?strIds=` +
      id;
    return super.get<any>(url);
  }

  getReferredByList(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeewithprefix`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getAllPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }

  getpatientprefixsList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientprefixs",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  getOrderByPatientIdVisitNumber(
    patientid: string,
    appointmentId: string,
    status: string = ""
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientIvisitNumber?id=` +
      patientid +
      `&appointmentId=` +
      appointmentId +
      `&orderStatus=` +
      status;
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

  getAllDiscountMaster(filter: Filter, selectedId: string = ""): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/DiscountMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getInvestigationById(id: string): Promise<any> {
    let url =
      this.environmentData.labintegrationserviceUrl + `/investigation/${id}`;
    return super.get<any>(url);
  }

  getInvoiceByAppointmentId(appointmentIds: string[]): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/getByAppointmentId/`;
    return super.post<any>(url, appointmentIds.toString());
  }

  getInvoiceByVisitNumber(visitNumber: string[]): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/getByVisitNumber/`;
    return super.post<any>(url, visitNumber.toString());
  }

  getLaboratoryApplicationConfiguration(id: string): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/laboratoryapplicationconfiguration/${id}`;
    return super.get<any>(url);
  }

  getBussinessAcctountDetailsByTenantId(tenantId: string) {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/${tenantId}`;
    return super.get<any>(url);
  }

  fetchOdataServices(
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

  fetchTemplatedataServices(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/radiologytemplatemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDoctor(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDoctorLinkData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/radiologytemplatedoctorlinks",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataServiceLinkData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/radiologytemplateservicelinks",
      filter,
      selector,
      skipDeleted
    );
  }

  createService(entity: ServiceMasterModel): Promise<void> {
    var path = this.environmentData.commonServiceUrl + `/services/`;
    return super.post(path, entity);
  }

  fetch_Enum_Service(enumType: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getPatientListDist(patientIds: string[]): Promise<void> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbulkpatientListData/";
    return super.post<any>(url, patientIds.toString());
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getTechnicianlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=LABORATORYTECHNICIAN`;
    return super.get<any>(url);
  }

  fetchOdataResultEntryData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/resultentries",
      filter,
      selector,
      skipDeleted
    );
  }

  getDirectAdmission(
    filter: Filter,
    selectedId: string = "",
    selectedDoctorId: string = "",
    selectedPatientId: string = "",
    admissionStatus: string = "",
    facilityId: string = "",
    wardId: string = "",
    consultantId: string = "",
    admissionType: string = "",
    bedId: string = "",
    fromDate: string = "",
    toDate: string = ""
  ): Promise<any> {
    if (fromDate != "") {
      fromDate = new Date(fromDate).toDateString();
    }
    if (toDate != "") {
      toDate = new Date(toDate).toDateString();
    }
    let url =
      this.environmentData.ipdServiceUrl +
      `/directadmission?selectedId=` +
      selectedId +
      `&doctorId=` +
      selectedDoctorId +
      `&patientId=` +
      selectedPatientId +
      `&admissionStatus=` +
      admissionStatus +
      `&facilityId=` +
      facilityId +
      `&admittingConsultantId=` +
      consultantId +
      `&wardId=` +
      wardId +
      `&admissionType=` +
      admissionType +
      `&bedId=` +
      bedId +
      `&fromdate=` +
      fromDate +
      `&todate=` +
      toDate +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getBedmaster(id: string): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/bedslist/${id}`;
    return super.get<any>(url);
  }

  getreportDataByFacility(facilityId: string) {
    let path =
      this.environmentData.commonServiceUrl +
      `/reporttemplateconfig/getreportDataByFacility?facilityId=` +
      facilityId;
    return super.get<any[]>(path);
  }

  fileUpload(entity: FileManagerModel): Promise<void> {
    var path = `${this.environmentData.patientServiceUrl}/filemanager/`;
    return this.post(path, entity);
  }

  getfilemanagers(
    filter: Filter,
    patientId?: string
  ): Promise<HttpResponse<FileManagerModel>> {
    let url =
      `${this.environmentData.patientServiceUrl}/filemanager?patientId=` + patientId + `&` + filter.getQueryString();
    return super.getResponse<FileManagerModel>(url);
  }
}
