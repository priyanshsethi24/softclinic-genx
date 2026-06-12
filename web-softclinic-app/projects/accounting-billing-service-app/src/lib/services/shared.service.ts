import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ServiceModel, SessionMasterDataCacheService } from "common-service-app";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
  QrCodeViewerModel,
} from "pck-general-components";
import { from, Observable, of } from "rxjs";

import { AppointmentdetailModel } from "../models/appointmentdetail-model";
import { UserMastersModel } from "../models/user-masters-model";
import { BaseRateplanDetailsModel } from "../models/baserateplan-model";
import { OrganisationRatePlanDetails } from "../models/organisation-rateplan-definition-model";
import { ClassMasterModel } from "../models/classmaster-model";
import { L10nTranslationService } from "angular-l10n";

@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: L10nTranslationService,
    private masterDataCache: SessionMasterDataCacheService,
  ) {
    super(http);
  }

  fetchOdataPatientTrackings(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/patienttracking",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchOdataPatientTracking(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.PatientTracking",
        ),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.fetchOdataPatientTrackings(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.PatientTracking",
              ),
              JSON.stringify(response),
            );
            resolve(response);
          },
        );
      }
    });
  }

  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted,
    );
  }

  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted,
    );
  }
  getStatetViseCityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted,
    );
  }
  getAppointmentList(
    filter: Filter,
    selectedId: string = "",
    fromDate: string,
    toDate: string = "",
    facilityId: string = "",
  ): Promise<AppointmentdetailModel[]> {
    if (fromDate === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);
    filterModel.addItem("fromdate", new Date(fromDate).toDateString());
    filterModel.addItem("todate", new Date(toDate).toDateString());
    filterModel.addItem("isfrombilling", "true");
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    let url =
      this.environmentData.cpoeServiceUrl +
      `/appointmentdetail/getappointmentslist?filter=` +
      JSON.stringify(filterModel);
    return super.get<AppointmentdetailModel[]>(url);
  }

  getPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }

  getitemlist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted,
    );
  }

  getserviceslist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
    );
  }

  getServices(filter: Filter, type: string = ""): Promise<any> {
    let url = `/services?type=` + type + `&` + filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getspecialitylist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted,
    );
  }

  geaccoutingList(type: string): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=` +
      type;
    return super.get<CommonDropdownModel[]>(url);
  }

  getAppointmentListByPatientID(id: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/appointmentdetail/getbypatient?id=` +
      id;
    return super.GET<any>(url);
  }

  getuserlist(
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = "",
  ): Promise<CommonDropdownModel[]> {
    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);

    let url =
      this.environmentData.UserServiceUrl +
      `/users/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return super.get<CommonDropdownModel[]>(url);
  }

  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getStoreList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/storemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getcurrencylist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted,
    );
  }
  getService(id: string): Promise<ServiceModel> {
    let url = this.environmentData.commonServiceUrl + `/services/${id}`;
    return super.get<ServiceModel>(url);
  }
  getInvestigationList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      "/investigations",
      filter,
      selector,
      skipDeleted,
    );
  }
  getOrderByPatientIdVisitNumber(
    patientid: string,
    appointmentId: string,
    status: string = "",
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
  getPatientregistration(id: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
    return super.get<any>(url);
  }
  getpatientlist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientregistrations",
      filter,
      selector,
      skipDeleted,
    );
  }
  // search(term: string): Observable<CommonDropdownModel[]> {
  //     if (term === '') {
  //         return of([]);
  //     }
  //     let url = this.environmentData.patientServiceUrl + `/PatientRegistration/getpatientreg/?name=` + term;
  //     return from(super.get<CommonDropdownModel[]>(url));
  // }
  search(
    term: string,
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = "",
  ): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }

    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("code", term);
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return from(super.GET<CommonDropdownModel[]>(url));
  }
  getregistartiontype(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/registrationtypes",
      filter,
      selector,
      skipDeleted,
    );
  }
  getregistartiontypebyservice(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientRegistrationFeeDetails",
      filter,
      selector,
      skipDeleted,
    );
  }
  getRegistrationtype(id: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/RegistrationType/${id}`;
    return super.get<any>(url);
  }
  getAppointment(id: string): Promise<AppointmentdetailModel> {
    let url = this.environmentData.cpoeServiceUrl + `/appointmentdetail/${id}`;
    return super.get<AppointmentdetailModel>(url);
  }
  getDecryptPatientInfo(crno: string): Promise<AppointmentdetailModel> {
    let url = this.environmentData.patientServiceUrl + `/getbycrno/${crno}`;
    return super.get<any>(url);
  }

  geCompanyList(): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/Organization/getOrgnisation`;
    return super.get<any>(url);
  }

  getFacility(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
    return super.get<any>(url);
  }

  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  visittypenumber(visittype: string, patientid: string): Promise<any> {
    const queryString = `visittype=${visittype}&patientid=${patientid}`;
    const url = `${this.environmentData.accountingserviceUrl}/BillingMain/visitTypeNumber?${queryString}`;
    return super.getResponse<any>(url);
  }

  admissiontypenumber(patientid: string): Promise<any> {
    const url = `${this.environmentData.accountingserviceUrl}/PreInvoice/admissionTypeData?patientid=${patientid}`;
    return super.getResponse<any>(url);
  }

  getprefix(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientprefixs",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPacentList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientregistrations",
      filter,
      selector,
      skipDeleted,
    );
  }
  getAllPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }
  getDepartmentLists(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted,
    );
  }

  getSectionMasterList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/sectionMaster",
      filter,
      selector,
      skipDeleted,
    );
  }

  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.DepartmentList",
        ),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getDepartmentLists(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.DepartmentList",
              ),
              JSON.stringify(response),
            );
            resolve(response);
          },
        );
      }
    });
  }

  getUser(id: string): Promise<UserMastersModel> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<UserMastersModel>(url);
  }
  geConsultingDoctorLists(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  geConsultingDoctorList(): Promise<any> {
    return new Promise((resolve) => {
      var response = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.AllDoctors"),
      );
      if (response != null || response != undefined) {
        resolve(JSON.parse(response));
      } else {
        this.geConsultingDoctorList().then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.AllDoctors",
            ),
            JSON.stringify(response),
          );
          resolve(response);
        });
      }
    });
  }

  getservicesgroupname(): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl + `/Services/GetServiceGroupName`;
    return super.get<any>(url);
  }

  getservicesgroupname1(filter: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/Services/GetServiceGroupName?filter=${encodeURIComponent(filter)}`;
    return super.get<any>(url);
  }

  getdiscounttypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountType`;
    return super.get<CommonDropdownModel[]>(url);
  }
  getdiscountmethodlist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountMethod`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getroundOffValuelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/RoundOffvalue`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getfilterValuelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/FilterValue`;
    return super.get<CommonDropdownModel[]>(url);
  }

  fetchOPDTransacttionData(
    filter: Filter,
    fromDate: string,
    toDate: string,
    serviceGroupid: string,
    facilityid: string,
    doctorId: string,
    organisationid: string,
    visittype: string,
    filterby: string = '',
  ): Promise<any> {
    const requestBody = {
      Filter: {
        Page: filter.page.toString(),
        PerPage: filter.perPage.toString(),
      },
      fromDate: fromDate,
      toDate: toDate,
      serviceGroupid: serviceGroupid,
      facilityid: facilityid,
      doctorId: doctorId,
      organisationid: organisationid,
      visittype: visittype,
      filterby: filterby,
    };
    const url = `${this.environmentData.accountingserviceUrl}/InvoiceMaster/getOPDTransactionReport`;
    return super.POSTHEADERREQUSET(url, requestBody);
  }

  servicedata(
    filter: Filter,
    serviceIds: string,
    selectedFilter: string,
  ): Promise<any> {
    const requestBody = {
      Filter: {
        Page: filter.page.toString(),
        PerPage: filter.perPage.toString(),
      },
      selectedFilter: selectedFilter,
      serviceIds: serviceIds,
    };

    const url = `${this.environmentData.commonServiceUrl}/Services/servicefiltervalue`;

    return super.POSTHEADERREQUSET(url, requestBody);
  }

  getReferredByList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getappointmentList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/appointmentdetail",
      filter,
      selector,
      skipDeleted,
    );
  }

  getEncodeData(
    moduleId: string,
    reportId: string,
    tenantId: string,
    isdecrpy: string,
  ): Promise<QrCodeViewerModel> {
    let url =
      this.environmentData.commonServiceUrl +
      `/QRcodeViewer/getqrcodeviewer/${moduleId}/${reportId}/${tenantId}/${isdecrpy}`;
    return super.get<QrCodeViewerModel>(url);
  }

  getEncodeDatareportdata(
    moduleId: string,
    reportId: string,
    tenantId: string,
    isdecrpy: string,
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

  // getQrencodedata(qrjson: string, isdecrpy: string): Promise<any> {
  //     var url = this.environmentData.commonServiceUrl + `/QRcodeViewer/getqrcode/?qrjson=`
  //         + qrjson +
  //         `&decryptdata=` + isdecrpy;
  //     return super.get<any>(url);
  // }
  fetctOdataServicesTenantMaster(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetenantmaster",
      filter,
      selector,
      skipDeleted,
      expand,
    );
  }
  fetchOdataServices(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchOdataServiceTypeMasters(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetypemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getDashboardWidget(): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/getbillingwidgetdata`;
    return super.GET<any>(url);
  }

  getAppointmentDetailList(
    filter: Filter,
    selectedId: string = "",
    selectedPatientId: string = "",
    selectedFacilityId: string = "",
    selectedClinicId: string = "",
    selectedDoctorId: string = "",
    selectedServiceId: string = "",
    selectedDepartmentId: string = "",
    formdate: string = "",
    todate: string = "",
  ): Promise<HttpResponse<AppointmentdetailModel>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/appointmentdetail/appointmentdetailforbill?selectedId=` +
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
      "&fromdate=" +
      formdate +
      "&todate=" +
      todate +
      "&" +
      filter.getQueryString();
    return super.getResponse<AppointmentdetailModel>(url);
  }

  getVisitEntry(id: string): Promise<AppointmentdetailModel> {
    let url = this.environmentData.cpoeServiceUrl + `/visitEntry/${id}`;
    return super.get<AppointmentdetailModel>(url);
  }
  getVisitEntryOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/visitentries",
      filter,
      selector,
      skipDeleted,
    );
  }
  getVisitData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/visitentries",
      filter,
      selector,
      skipDeleted,
    );
  }
  getVisitList(
    filter: Filter,
    selectedId: string = "",
    selectedPatientId: string = "",
    selectedFacilityId: string = "",
    selectedClinicId: string = "",
    selectedDoctorId: string = "",
    selectedServiceId: string = "",
    selectedDepartmentId: string = "",
    selectedStatus: string = "",
    fromdate: string = "",
    todate: string = "",
  ): Promise<HttpResponse<any>> {
    if (fromdate != "") {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != "") {
      todate = new Date(todate).toDateString();
    }
    var url =
      this.environmentData.cpoeServiceUrl +
      `/visitentry?selectedId=` +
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
      "&visitType=" +
      selectedStatus +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate +
      "&" +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getConsumableFilterList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord,
    );
  }
  getInvestigationOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      "/investigations",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord,
    );
  }
  getServicelist(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord,
    );
  }

  createOtherOrder(entity: any): Promise<void> {
    var path = this.environmentData.cpoeServiceUrl + `/ordermaster/`;
    return this.post(path, entity);
  }

  updateOtherOrder(entity: any): Promise<void> {
    var path =
      this.environmentData.cpoeServiceUrl + `/ordermaster/${entity.id} `;
    return this.put(path, entity);
  }

  getLaboratoryList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
    );
  }
  getEmployee(id: string): Promise<any> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return super.get<any>(url);
  }
  fetchOdataDesignation(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeedesignations",
      filter,
      selector,
      skipDeleted,
    );
  }
  fetchOdataDirecation(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.ipdServiceODataUrl,
      "/directadmission",
      filter,
      selector,
      skipDeleted,
      expand,
    );
  }
  getLocationListExpans(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
      expand,
    );
  }

  getLocationListExpan(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.WardMaster"),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getLocationListExpans(filter, selector, skipDeleted, expand).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.WardMaster",
              ),
              JSON.stringify(response),
            );
            resolve(response);
          },
        );
      }
    });
  }

  getLocationLists(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getLocationList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.RoomMaster"),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getLocationListExpans(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.RoomMaster",
              ),
              JSON.stringify(response),
            );
            resolve(response);
          },
        );
      }
    });
  }

  fetchOdataBedData(
    filter: string,
    selector: string,
    skipDeleted = true,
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

  getReferralss(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/referrals",
      filter,
      selector,
      skipDeleted,
    );
  }

  getSystemSettings(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getRoundOffValue(facilityid: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/roundofsettom/getreportdatabyfacility?facilityId=` +
      facilityid;
    return super.get<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    return new Promise((resolve) => {
      var SystemSettingData = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.UserPreferences",
        ),
      );
      if (SystemSettingData != null || SystemSettingData != undefined) {
        resolve(JSON.parse(SystemSettingData));
      } else {
        this.getSystemSetting(userid).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.UserPreferences",
            ),
            JSON.stringify(response),
          );
          resolve(response);
        });
      }
    });
  }

  getItem(id: string): Promise<any> {
    let url = this.environmentData.inventoryServiceUrl + `/item/${id}`;
    return super.get<any>(url);
  }

  updateitemclosingstock(entity: any): Promise<void> {
    var path =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/accounting/`;
    return this.put(path, entity);
  }

  deleteVisitEntry(id: string) {
    var path = this.environmentData.cpoeServiceUrl + `/visitEntry/${id}`;
    return this.delete(path, null);
  }
  getPatientregistrationcrno(crNo: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getbycrno?crno=` +
      crNo +
      ``;
    return super.GET<any>(url);
  }

  getBaseCurrencyList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getLocationName(ids: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/clinics/getLocationName?ids=` +
      ids;
    return super.get<any>(url);
  }
  investigationsearchOtherOrderData(term): Promise<any> {
    let url =
      this.environmentData.labserviceUrl +
      `/Investigation/getotherordersearch?filter=` +
      term;
    return super.get<any>(url);
  }
  servicesearchOtherOrderData(term): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getotherordersearch?filter=` +
      term;
    return super.get<any>(url);
  }

  getFacilityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getappointmentdetailByFacilityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/appointmentdetail",
      filter,
      selector,
      skipDeleted,
    );
  }

  getOrganizationType(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<CommonDropdownModel[]> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organizationmaster",
      filter,
      selector,
      skipDeleted,
    );
  }

  getdoctorlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  getbyPatientIdAppointmentIdForAdjustment(
    patientId: string,
    appointmentId: string,
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillAdjustment/getbyPatientIdAppointmentId?patientId=` +
      patientId +
      `&appointmentId=${appointmentId}`;
    return super.get<any>(url);
  }

  getRequisitionStatus(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      "/requisitionstatus",
      filter,
      selector,
      skipDeleted,
    );
  }

  depositUtilizedByInvoiceId(invoiceId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/depositAdjustment/depositUtilizedDetails?invoiceId=` +
      invoiceId;
    return super.get<any>(url);
  }

  getUserListDistinct(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      "/Users/getUserListByids?filter=" +
      userIds.toString();
    return super.get<any>(url);
  }

  fetch_Enum_From_accountService(enumType: string): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  fetch_Enum_From_Pharmacy_Invoice_Type(enumType: string): Promise<any> {
    var url =
      this.environmentData.PharmacyServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  serviceSearchForIPD(term): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getServiceSearchIPD?filter=` +
      term;
    return super.get<any>(url);
  }

  // fetchOPDTransacttionData
  getServiceByFilter(
    selectedFilter: string = "",
    filterValue: string,
  ): Promise<BaseRateplanDetailsModel> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/servicefilter?selectedFilter=` +
      selectedFilter +
      `&filterValue=` +
      filterValue;
    return super.get<BaseRateplanDetailsModel>(url);
  }

  // getbaseRateplan(filter: StringMap, selectedId: string = ''): Promise<HttpResponse<BaseRateplanModel>> {
  //     let url = `/BaseRatePlan?selectedId=` + selectedId + `&` + filter.getQueryString();
  //     return super.getResponse<BaseRateplanModel>(url);
  //     return.super.fetch_Odata()
  // }

  // getRatePlans(filter: string, selectedId: string = ''): Promise<HttpResponse<RatePlanDefinitionModel>> {
  //     let url = `/RatePlan?selectedId=` + selectedId + `&` + filter.getQueryString();
  //     return super.getResponse<RatePlanDefinitionModel>(url);
  // }

  getApplicableVisitType(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/applicablevisittypemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getbaseRateplan(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/baserateplan",
      filter,
      selector,
      skipDeleted,
    );
  }

  getRatePlans(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organisationrateplans",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPreAuthSubmissionFormat(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/PreAuthorizationSubmissionFormat`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getClaimSubmissionFormat(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/ClaimSubmissionFormat`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getGroupCompanyList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.insuranceServiceODataUrl,
      "/groupcompanies",
      filter,
      selector,
      skipDeleted,
    );
  }

  getApplicationConfigurationData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/outpatientConfigurations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getEmployeeList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getUserListData(): Promise<any> {
    let url = this.environmentData.UserServiceUrl + "/Users/GetAllEmployeeData";
    return super.get<any>(url);
  }

  getApplicationConfiguration(id: string): Promise<any> {
    let url = `/outpatientconfiguration/${id}`;
    return super.get<any>(url);
  }

  fetchOdataDepartment(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted,
    );
  }

  getClinicList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getClinicRC(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted,
    );
  }

  getDoctoreList(id: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorName?id=` + id;
    return super.get<any>(url);
  }

  getorganizations(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organizations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPatientListDist(patientIds: string[]): Promise<void> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbulkpatientListData/";
    return super.post<any>(url, patientIds.toString());
  }

  getIdentificationTypes(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/identificationtypes",
      filter,
      selector,
      skipDeleted,
    );
  }

  getIdentificationType(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.IdentificationType",
        ),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getIdentificationTypes(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.IdentificationType",
              ),
              JSON.stringify(response),
            );
            resolve(response);
          },
        );
      }
    });
  }

  getApplicationConfigurationList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/generalapplicationconfigurations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getTimeZoneData(id: string): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
    return super.get<any>(url);
  }

  getAllDiscountMaster(filter: Filter, selectedId: string = ""): Promise<any> {
    // return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/discountmaster", filter, selector, skipDeleted);
    let url =
      this.environmentData.accountingserviceUrl +
      `/DiscountMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getOrderByPatientId(patientid: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatient?id=` +
      patientid;
    return super.get<any>(url);
  }

  getbypatientDateFilter(
    patientid: string,
    fromdate: string,
    todate: string,
  ): Promise<any> {
    if (fromdate != "") {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != "") {
      todate = new Date(todate).toDateString();
    }
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientDateFilter?patientId=` +
      patientid +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate;
    return super.get<any>(url);
  }
  getBaseRatePlanDetails(
    baseRateId: string,
    selectedFilter: string,
    selectedValue: string,
  ): Promise<OrganisationRatePlanDetails> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/BaseRatePlan/servicebyBaserate?baseRateId=` +
      baseRateId +
      `&selectedFilter=` +
      selectedFilter +
      `&selectedValue=` +
      selectedValue;
    return super.GET<any>(url);
  }
  getBaseRatePlan(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.accountingserviceODataUrl,
      "/BaseRatePlan",
      filter,
      selector,
      skipDeleted,
    );
  }
  fetch_Enum_From_InsuranceService(enumType: string): Promise<any> {
    var url =
      this.environmentData.insuranceServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  GetAllServiceSearch(term, filtervalue): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getAllServiceSearch?filter=` +
      term +
      "&filtervalue=" +
      filtervalue;
    return super.get<any>(url);
  }

  getBedclasses(
    filter: Filter,
    selectedId: string = " ",
    selectedWardId: string = "",
  ): Promise<HttpResponse<ClassMasterModel>> {
    let url =
      this.environmentData.ipdServiceUrl +
      `/bedclass?selectedId=` +
      selectedId +
      `&selectedWardId=` +
      selectedWardId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ClassMasterModel>(url);
  }

  getBedclass(id: string): Promise<ClassMasterModel> {
    let url = this.environmentData.ipdServiceUrl + `/bedClass/${id}`;
    return super.get<ClassMasterModel>(url);
  }

  removeBedclass(id: string) {
    var path = this.environmentData.ipdServiceUrl + `/bedClass/${id}`;
    return this.delete(path, null);
  }

  updateBedclass(entity: ClassMasterModel): Promise<void> {
    var path = this.environmentData.ipdServiceUrl + `/bedClass/${entity.id}`;
    return this.put(path, entity);
  }

  createBedclass(entity: ClassMasterModel): Promise<void> {
    var path = this.environmentData.ipdServiceUrl + `/bedclass/`;
    return this.post(path, entity);
  }
  BedclassOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.ipdServiceODataUrl,
      "/bedclass",
      filter,
      selector,
      skipDeleted,
    );
  }
  getServiceInformation(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/services/${id}`;
    return super.get<any>(url);
  }

  getDoctorTypeList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeetypes",
      filter,
      selector,
      skipDeleted,
    );
  }

  serviceForDoctorShareRewards(): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getServicesForDoctorShare`;
    return super.get<any>(url);
  }

  fetchOdataBedClass(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.ipdServiceODataUrl,
      "/bedClass",
      filter,
      selector,
      skipDeleted,
    );
  }

  getBussinessAcctountDetailsByTenantId(tenantId: string) {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/${tenantId}`;
    return super.get<any>(url);
  }
  getRetePlanByFacilityId(facilityId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/OrganisationRatePlan/getbyFacilityId?facilityId=` +
      facilityId;
    return this.get<any>(url);
  }

  getclassByIds(classIds: string[]): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/bedClass/getclassByIds`;
    return super.post<any>(url, classIds);
  }

  getorganisationById(organisationId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/organization/${organisationId}`;
    return this.get<any>(url);
  }

  getAdmissionById(id: string): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/directadmission/${id}`;
    return super.get<any>(url);
  }

  getServiceList(serviceIds: string[]): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl + "/services/bulkserviceList/";
    return super.post<any>(url, serviceIds.toString());
  }

  getSelectedServices(admissionIds: string): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      "/Requisitionentry/getselectedservice/";
    return super.post<any>(url, admissionIds);
  }

  getTpiodata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.insuranceServiceODataUrl,
      "/tpiMaster",
      filter,
      selector,
      skipDeleted,
    );
  }

  getInvestigationData(id): Promise<any> {
    let url = this.environmentData.labserviceUrl + `/Investigation/` + id;
    return super.get<any>(url);
  }

  createBillingEstiment(entity: any): Promise<void> {
    var path = this.environmentData.accountingserviceUrl + `/BillingAsstiment/`;
    return this.post(path, entity);
  }

  getPatientwiseBillingEstimateHistory(
    filter: Filter,
    selectedId: string = "",
    patientId: string = "",
    fromDate: string = "",
    toDate: string = "",
  ): Promise<HttpResponse<any>> {
    var path =
      this.environmentData.accountingserviceUrl +
      `/BillingAsstiment?patientId=` +
      patientId +
      "&" +
      filter.getQueryString() +
      `&selectedId=` +
      selectedId +
      `&fromDate=` +
      fromDate +
      `&toDate=` +
      toDate;
    return super.getResponse<any>(path);
  }

  getPackageMasterOData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<CommonDropdownModel[]> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/packagemodule",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPackageDetail(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/packagemodule/${id}`;
    return super.get<any>(url);
  }

  getDirectAdmissionById(id: string): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/directadmission/${id}`;
    return super.get<any>(url);
  }

  getServiceById(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/services/${id}`;
    return super.get<any>(url);
  }

  getPackageDetailsByIds(ids: string[]): Promise<any[]> {
    const url =
      this.environmentData.commonServiceUrl +
      "/PackageModule/getPackageDetailsByIds";
    return super.post<any[]>(url, ids);
  }

  pharmacypdfserive(entity: string, pageType: string, actionType: string): Promise<any> {
    var url = this.environmentData.PharmacyServiceUrl + `/requisitionentry/generatePDFContent?id=` + entity + `&pageType=` + pageType + `&actionType=` + actionType;
    return this.get(url);
  }

  pdfServiceGenerate(
    entity: string,
    pageType: string,
    actionType: string,
    userId: string,
  ): Promise<any> {
    var url =
      this.environmentData.ipdServiceUrl +
      `/directadmission/ipdbillingPDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType +
      `&userId=` +
      userId;
    return this.get(url);
  }

  getSystemUserId(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getUserDetailsBasedOnIds(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl + "/Users/getUserDetailsBasedOnIds/";
    return super.post<any>(url, userIds.toString());
  }

  getbyPatientIds(patientIds: any): Promise<any[]> {
    let url =
      this.environmentData.PharmacyServiceUrl +
      "/WalkinPatientDetails/getbyPatientIds";
    return super.post<any>(url, patientIds);
  }

  getGroupwiseReport(
    fromDate: string,
    toDate: string,
    page: number,
    perPage: number,
    serviceTypeId: string = "",
    sectionMasterId: string = "",
    serviceGroupId: string = "",
    facilityId: string = "",
  ): Promise<any> {
    const requestBody = {
      Filter: {
        Page: page.toString(),
        PerPage: perPage.toString(),
      },
      fromDate: fromDate,
      toDate: toDate,
      serviceTypeId: serviceTypeId,
      sectionMasterId: sectionMasterId,
      serviceGroupId: serviceGroupId,
      facilityId: facilityId,
    };
    const url = `${this.environmentData.accountingserviceUrl}/InvoiceMaster/getGroupwiseBillingReport`;
    return super.POSTHEADERREQUSET(url, requestBody);
  }

  saveCustomFieldConfig(payload: any): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/saveCustomFieldConfig`;
    return super.post<any>(url, payload);
  }

  getbankFetchodata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/banks",
      filter,
      selector,
      skipDeleted,
    );
  }

  getReportDataByFacility(facilityId: string): Promise<any> {
    const url =
      this.environmentData.commonServiceUrl +
      `/Roundofsettom/getreportDataByFacility?facilityId=${facilityId}&t=${new Date().toISOString()}`;
    return super.get<any>(url);
  }

  getDoctorShareReport(
    filter: Filter,
    facilityId: string = "",
    fromDate: string = "",
    toDate: string = "",
    visitType: string = "",
    docId: string = "",
    patientId: string = "",
    serviceId: string = "",
  ): Promise<any> {
    const filterObj = {
      Page: (filter?.page || 1).toString(),
      PerPage: (filter?.perPage || 10).toString(),
      OrderBy: (filter as any)?.orderBy || "Id",
      Direction: (filter as any)?.direction || "desc",
    };
    const url = `${this.environmentData.accountingserviceUrl}/DoctorShareRewardMaster/getDoctorShareReport?filter=${encodeURIComponent(
      JSON.stringify(filterObj),
    )}&facilityId=${facilityId}&fromDate=${fromDate}&toDate=${toDate}&visitType=${visitType}&docId=${docId}&patientId=${patientId}&serviceId=${serviceId}`;
    return super.getResponse<any>(url);
  }

  getDepositDetails(
    filter: Filter,
    facilityId: string = '',
    fromDate: string = '',
    toDate: string = '',
    visitType: string = '',
    docId: string = '',
    patientId: string = '',
    mobileNo: string = ''
  ): Promise<any> {
    const url = `${this.environmentData.accountingserviceUrl}/Deposit/getDepositDetails?${filter.getQueryString()}&facilityId=${facilityId}&fromDate=${fromDate}&toDate=${toDate}&visitType=${visitType}&docId=${docId}&patientId=${patientId}&mobileNo=${mobileNo}`;
    return super.getResponse<any>(url);
  }
}
