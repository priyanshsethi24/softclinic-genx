import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  Filter,
  QrCodeViewerModel,
  ResourceTranslationService,
} from "pck-general-components";
import { PatientregistrationModel } from "patient-service-app";
@Injectable()
export class SharedService extends PublicRestService {
  private readonly emptyGuid = "00000000-0000-0000-0000-000000000000";
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService,
  ) {
    super(http);
  }

  private uniqueNonEmptyStrings(values: any[] | null | undefined): string[] {
    const list = (values || [])
      .map((x) => (x === null || x === undefined ? "" : String(x).trim()))
      .filter((x) => x.length > 0);
    return Array.from(new Set(list));
  }

  private uniqueCsv(values: any[] | string | null | undefined): string {
    if (values === null || values === undefined) {
      return "";
    }
    if (Array.isArray(values)) {
      return this.uniqueNonEmptyStrings(values).join(",");
    }
    const raw = String(values);
    const parts = raw
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x.length > 0);
    return Array.from(new Set(parts)).join(",");
  }

  private withEmptyGuidFallback(ids: string[]): string[] {
    const unique = this.uniqueNonEmptyStrings(ids);
    return unique.length > 0 ? unique : [this.emptyGuid];
  }

  fetch_Enum_From_CommonService(enumType: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }
  createpatient(entity: PatientregistrationModel): Promise<void> {
    var path = this.environmentData.patientServiceUrl + `/PatientRegistration/`;
    return this.post(path, entity);
  }

  getPatientregistrationcrno(crNo: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getbycrno?crno=` +
      crNo +
      ``;
    return super.GET<any>(url);
  }

  getUOMList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getUOMEqualStartContains(term, uomType): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/uommasters/getUOMDatafilter?filter=` +
      term +
      `&uomType=` +
      uomType;
    return super.get<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.UserPreferences",
        ),
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getSystemSettings(userid).then((response) => {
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

  getSystemSettings(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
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

  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  fetch_RoundOffData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/roundofsettings",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPharmacyLab(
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
  getParentHierarcyName(id: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/locations/getparenthierarcyname?locationId=` +
      id;
    return super.get<any>(url);
  }

  getFacilityInfo(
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

  getStockSearch(term: string, itemIdsCsv?: string) {
    const encoded =
      term == null || term === ""
        ? ""
        : encodeURIComponent(term);
    let url =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/basicinfo?name=` +
      encoded;
    if (itemIdsCsv != null && itemIdsCsv !== "") {
      url += "&itemIds=" + encodeURIComponent(itemIdsCsv);
    }
    return super.get<any>(url);
  }

  getItemStock(
    filter: Filter,
    facilityId: string,
    storeId: string,
    itemId: string,
  ): Promise<any> {
    const fid = encodeURIComponent(facilityId || "");
    const sid = encodeURIComponent(storeId || "");
    const iid = itemId ? encodeURIComponent(itemId) : "";
    const url = `${this.environmentData.inventoryServiceUrl}/Stockledger/GetItemStock?facilityId=${fid}&storeId=${sid}&itemId=${iid}&${filter.getQueryString()}`;
    return super.getResponse<any>(url);
  }

  getByBarcode(barcode: string) {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/barcodeinfo?name=` +
      barcode +
      ``;
    return super.get<any>(url);
  }

  getItemInfo(itemid: string, storeId: string) {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/` +
      itemid +
      `/` +
      storeId;
    return super.get<any>(url);
  }

  getItemNameSearch(filter: string): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/item/getiteminfolist?filter=` +
      filter;
    return super.getResponse<any>(url);
  }

  getAllStockSearch(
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

  getDrugWithChild(filter: string, isGeneric: boolean = false): Promise<any> {
    const encoded =
      filter == null || filter === ""
        ? ""
        : encodeURIComponent(filter);
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/drug/getDrugfilter?filter=` +
      encoded +
      `&isGeneric=` +
      isGeneric;
    return super.get<any>(url);
  }

  getPatPrefixListSingle(id: string): Promise<any> {
    let url = this.environmentData.patientServiceUrl + `/patientprefix/${id}`;
    return super.get<any>(url);
  }

  gettax(id: string, visittype: string, medication: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      "/taxconfiguration/getuniquetaxconfiguration?id=" +
      id +
      "&visittype=" +
      visittype +
      "&medication=" +
      medication;
    return super.get<any>(url);
  }

  getUserPreference(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  invoicemastersfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/invoicemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPatientregistration(id: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
    return super.get<any>(url);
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

  pdfGenerate(
    contentdata: string,
    uniqueid: string,
    htmlHeaderData: string,
    footerstring: string,
    pageCss: string,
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
      pageCss,
    );
  }

  registrationtype(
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

  getDepartmentList(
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

  getlocationList(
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

  getSystemSettingCheck(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getTimeZoneData(id: string): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
    return super.get<any>(url);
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
  geConsultingDoctorList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  fetchOdataDirecation(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.ipdServiceODataUrl,
      "/directadmission",
      filter,
      selector,
      skipDeleted,
    );
  }

  getLocationListExpan(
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

  getLocationList(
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
  geBedClassList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.ipdServiceODataUrl,
      "/bedclass",
      filter,
      selector,
      skipDeleted,
    );
  }

  getPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }

  getPatientListDist(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbulkpatientListData/";
    const csv = this.uniqueCsv(patientIds);
    return super.post<any>(url, csv.length > 0 ? csv : this.emptyGuid);
  }

  getBillingList(entity: any): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl + "/BillingMain/getbillingmain";
    return super.POSTHEADERREQUSET<any>(url, entity);
  }

  fetch_Enum_From_BillingService(enumType: string): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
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

  getInviceCreatedOrNot(
    patientId: string,
    appointmentId: string,
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/getInviceCreatedOrNot?patientId=` +
      patientId +
      `&appointmentId=${appointmentId}`;
    return super.get<any>(url);
  }

  getItemTax(
    facilityId,
    itemId,
    taxType,
    itemCategory,
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/taxconfiguration/getTaxByFacilityId?facilityId=" +
      facilityId +
      "&itemId=" +
      itemId +
      "&applicableTo=" +
      taxType +
      "&itemCategoryId=" +
      itemCategory;
    return super.getResponse<any>(url);
  }

  GetItemTenantMasterById(id: string): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/item/GetItemTenantMasterById/${id}`;
    return super.get<any>(url);
  }

  getdiscounttypelist(): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountMethod`;
    return super.get<any>(url);
  }

  getUser(id: string): Promise<any> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }

  getUserListDistinct(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      "/Users/getUserListByids?filter=" +
      userIds.toString();
    return super.get<any>(url);
  }

  // getPharmacyBillingList(appIds: string[]): Promise<any> {
  //   let url =
  //     this.environmentData.accountingserviceUrl +
  //     "/BillingMain/getbillingmainpharmacy?appointmentIds=" +
  //     appIds.toString();
  //   return super.get<any>(url);
  // }

  getPharmacyBillingList(appIds: string[]): Promise<any> {
    const url =
      this.environmentData.accountingserviceUrl +
      "/BillingMain/getbillingmainpharmacy";
    const payload = (appIds || []).filter(Boolean);
    const unique = Array.from(new Set(payload));
    return super.post<any>(url, this.withEmptyGuidFallback(unique)); // send as JSON body
  }

  getVisitByAppointmentIds(appIds: string[]): Promise<any> {
    const url =
      this.environmentData.cpoeServiceUrl +
      "/VisitEntry/getVisitByAppointmentIds";
    const payload = (appIds || []).filter(Boolean);
    const unique = Array.from(new Set(payload));
    return super.post<any>(url, this.withEmptyGuidFallback(unique)); // send as JSON body
  }

  getAdmissionByAppointmentIds(appIds: string[]): Promise<any> {
    const url =
      this.environmentData.ipdServiceUrl +
      "/DirectAdmission/getAdmissionByAppointmentIds";
    const payload = (appIds || []).filter(Boolean);
    const unique = Array.from(new Set(payload));
    return super.post<any>(url, this.withEmptyGuidFallback(unique)); // send as JSON body
  }

  getUserDetailsByIds(Ids: string[]): Promise<any> {
    const url =
      this.environmentData.UserServiceUrl + "/Users/getUserDetailsByIds";
    return super.post<any>(url, this.withEmptyGuidFallback(Ids)); // send as JSON body
  }

  getDispensDetailsByIds(Ids: string[]): Promise<any> {
    const url =
      this.environmentData.PharmacyServiceUrl +
      "/Requisitionentry/getDispensDetailsByIds";
    return super.post<any>(url, this.withEmptyGuidFallback(Ids)); // send as JSON body
  }

  getRequisitionentryDetailsByIds(Ids: string[]): Promise<any> {
    const url =
      this.environmentData.PharmacyServiceUrl + "/Requisitionentry/FindByIds";
    return super.post<any>(url, this.withEmptyGuidFallback(Ids)); // send as JSON body
  }

  getPharmacyByPatient(patientId): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      "/InvoiceMaster/getInvoiceByPatientId?id=" +
      patientId.toString();
    return super.get<any>(url);
  }

  getPharmacyByPatientData(patientId: string[]): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/InvoiceMaster/getInvoiceByPatientData/`;
    const csv = this.uniqueCsv(patientId);
    return super.post<any>(url, csv.length > 0 ? csv : this.emptyGuid);
  }

  getStoreById(id: string): Promise<any> {
    let url = this.environmentData.inventoryServiceUrl + `/storemaster/` + id;
    return super.get<any>(url);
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

  getDepositPaymentDetailsByPatient(
    patientId: string,
    appointmentId: string,
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/deposit/getRemainingDepositAmount?patientId=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getItemClassByItemId(id: string): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl + `/item/GetItemClassById/` + id;
    return super.get<any>(url);
  }

  gettaxs(): Promise<HttpResponse<any>> {
    let url = this.environmentData.accountingserviceODataUrl + "/taxes";
    return super.getResponse<any>(url);
  }

  getOrderDetailsBasedOnId(orderids: any): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      "/ordermaster/getOrderDetailsBasedOnIds";
    const csv = this.uniqueCsv(orderids);
    return super.post<any>(url, csv.length > 0 ? csv : this.emptyGuid);
  }

  getRoundOffSetting(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/roundofsetting",
      filter,
      selector,
      skipDeleted,
    );
  }

  getbyPatientIds(patientIds: any): Promise<any[]> {
    let url =
      this.environmentData.PharmacyServiceUrl +
      "/WalkinPatientDetails/getbyPatientIds";
    if (Array.isArray(patientIds)) {
      return super.post<any>(url, this.withEmptyGuidFallback(patientIds));
    }
    const csv = this.uniqueCsv(patientIds);
    return super.post<any>(url, csv.length > 0 ? csv : this.emptyGuid);
  }

  getpatientList(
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

  getReportDataByFacility(facilityId: string): Promise<any> {
    const url =
      this.environmentData.commonServiceUrl +
      `/Roundofsettom/getreportDataByFacility?facilityId=${facilityId}&t=${new Date().toISOString()}`;
    return super.get<any>(url);
  }

  getadmissiondata(patientIds: string, admissionid: string) {
    var url = this.environmentData.accountingserviceUrl +
      `/InvoiceMaster/GetApoimtnetData?patientIds=` +
      patientIds +
      `&admissionid=` +
      admissionid;
    return super.get<any>(url);
  }

  getsettlemtndata(id: string) {
    var url = this.environmentData.accountingserviceUrl +
      `/SettlementMaster/${id}`;
    return super.get<any>(url);
  }

  getdiscountdata(id: string) {
    var url = this.environmentData.accountingserviceUrl +
      `/DiscountMaster/Getdoscountdata?id=` + id;
    return super.get<any>(url);
  }

  getdipositdata(id: string) {
    var url = this.environmentData.accountingserviceUrl +
      `/Deposit/Getdipositdata?id=` + id;
    return super.get<any>(url);
  }


  getRoundOffValue(facilityid: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/roundofsettom/getreportdatabyfacility?facilityId=` +
      facilityid;
    return super.get<any>(url);
  }

  getSettlementPaymentdata(patientIds: string, appointmentId: string): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      "/SettlementMaster/getSettlementByPatientIdappointmentId?patientId=" +
      patientIds +
      "&appointmentId=" +
      appointmentId;
    return super.get<any>(url);
  }

}
