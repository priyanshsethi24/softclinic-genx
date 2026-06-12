import { BillingReprintReportModel } from "../models/billing-reprint-report-model";
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from "./base/accounting-billing-rest-service";

import { AppointmentdetailModel } from "../models/appointmentdetail-model";
import { InvoiceMaster } from "../models/invoice-master";
import { ReceiptList } from "../models/receipt-list";
import { generatePdfModel } from "../models/generatePdf-model";
import { PackageTypeModel } from "../models/packagetype-model";
import { ApplyDiscountModel } from "../models/apply-discount-model";
import { BillAmendmentModel } from "../models/bill-amendment-model";
@Injectable()
export class BillingService extends AccountingBillingRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService,
  ) {
    super(http, environmentData, translationService);
  }

  remove(id: string) {
    var path = `/invoicemaster/${id}`;
    return this.delete(path, null);
  }

  update(entity: InvoiceMaster, id: string): Promise<void> {
    var path = `/invoicemaster/${id}`;
    return this.put(path, entity);
  }

  updatedata(entity: InvoiceMaster): Promise<void> {
    var path = `/invoicemaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: InvoiceMaster): Promise<any> {
    var url = `/invoicemaster/`;
    return this.post(url, entity);
  }

  getInvoiceAll(
    filter: Filter,
    selectedId: string = "",
  ): Promise<HttpResponse<InvoiceMaster>> {
    let url =
      `/invoicemaster?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<InvoiceMaster>(url);
  }

  getInvoice(id: string): Promise<InvoiceMaster> {
    let url = `/invoicemaster/${id}`;
    return super.get<InvoiceMaster>(url);
  }

  getAppoimentdata(id: string): Promise<any> {
    let url = `/invoicemaster/getsettlementbyinvoice?appointmentId=` + id;
    return super.get<any>(url);
  }

  getappoinmetns(
    filter: Filter,
    selectedId: string = "",
    fromDate: string,
    toDate: string = "",
    facilityId: string = "",
    patientId: string = "",
    statusType: string = "",
    visitType: string = "",
  ): Promise<HttpResponse<AppointmentdetailModel>> {
    if (fromDate === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);
    filterModel.addItem("fromdate", new Date(fromDate).toDateString());
    filterModel.addItem("todate", new Date(toDate).toDateString());
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    if (selectedId != "") filterModel.addItem("selectedId", selectedId);
    if (patientId != "") filterModel.addItem("patientId", patientId);
    filterModel.addItem("statusType", statusType);
    filterModel.addItem("visitType", visitType);
    let url =
      `/billingmain/?filter=` +
      JSON.stringify(filterModel) +
      `&` +
      filter.getQueryString();
    return super.getResponse<AppointmentdetailModel>(url);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata("/invoicemasters", filter, selector, skipDeleted);
  }

  pdfGenerate(entity: generatePdfModel): Promise<any> {
    var url = `/invoicemaster/generatePDF`;
    return this.post(url, entity);
  }

  pdfServiceGenerate(
    entity: string,
    pageType: string,
    actionType: string,
    printType: string,
  ): Promise<any> {
    var url =
      `/invoicemaster/generatePDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType +
      `&printType=` +
      printType;
    return this.get(url);
  }

  billingEstimentpdfServiceGenerate(
    entity: string,
    pageType: string,
    actionType: string,
  ): Promise<any> {
    var url =
      `/billingasstiment/generatePDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType;
    return this.get(url);
  }

  // // getvisittypelist(): Promise<CommonDropdownModel[]> {
  // //     return super.get<CommonDropdownModel[]>(`${/billingmain/}visittypelist`);
  // // }
  // // getstatustypelist(): Promise<CommonDropdownModel[]> {
  // //     return super.get<CommonDropdownModel[]>(`${/billingmain/}statustypelist`);
  // // }
  // let url = `/ordermaster?selectedId=` + selectedId + `&patientId=` + pateintId + `&doctorId=` + doctorId + `&` + filter.getQueryString();

  getinvoicedata(
    filter: Filter,
    selectedId: string = "",
    firstNameId: string = "",
    frmdt: string = "",
    todt: string = "",
    fid: string = "",
    docId: string,
    pid: string = "",
    PreparedBy: string = "",
    visittyp: string = "",
    ststyp: string = "",
  ): Promise<HttpResponse<BillingReprintReportModel>> {
    if (frmdt === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);
    filterModel.addItem("fromdate", new Date(frmdt).toDateString());
    filterModel.addItem("todate", new Date(todt).toDateString());

    if (selectedId != "") {
      filterModel.addItem("selectedId", selectedId);
    }
    if (firstNameId != "") {
      filterModel.addItem("firstNameId", firstNameId);
    }
    if (fid != "") filterModel.addItem("facilityid", fid);
    if (docId != "") filterModel.addItem("doctorid", docId);
    if (pid != "") filterModel.addItem("patientId", pid);
    if (PreparedBy != "") filterModel.addItem("preparedby", PreparedBy);
    filterModel.addItem("statusType", ststyp);
    filterModel.addItem("visitType", visittyp);

    let url =
      `/BillingMain/getbillingreprintreport?filter=` +
      JSON.stringify(filterModel) +
      `&` +
      filter.getQueryString();

    //  var url = `/BillinMgain/getbillingreprintreport?selectedId=` + selectedId + `&firstNameId=` + firstNameId + `&` + filter.getQueryString();
    return super.getResponse<BillingReprintReportModel>(url);
  }

  getinvoicengreceiptreportdata(
    filter: Filter,
    selectedId: string,
    firstNameId: string,
    selectedinoviceCodeId: string,
    selectedvisitNoId: string,
  ): Promise<HttpResponse<ReceiptList>> {
    var url =
      `/BillingMain/getbillingreceiptreport?selectedId=` +
      selectedId +
      `&firstNameId=` +
      firstNameId +
      `&selectedinoviceCodeId=` +
      selectedinoviceCodeId +
      `&selectedvisitNoId=` +
      selectedvisitNoId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ReceiptList>(url);
  }
  getBillingList(entity: any): Promise<HttpResponse<any>> {
    var url = `/BillingMain/getbillingmain`;
    return super.POSTHEADERREQUSET<any>(url, entity);
  }

  getBillingMainList(entity: any): Promise<HttpResponse<any>> {
    var url = `/BillingMain/getbillingmainDetails`;
    return super.POSTHEADERREQUSET<any>(url, entity);
  }

  getBillinSummaryList(entity: any) {
    var url = `/BillingMain/getbillingmainsummary`;
    return this.post(url, entity);
  }

  getReceiptListData(
    filter: Filter,
    selectedId: string,
    fromdate: string = "",
    todate: string = "",
    visitType: string = "",
    paymentType: string = "",
    consultant: string = "",
    facilityId: string = "",
  ): Promise<HttpResponse<ReceiptList>> {
    if (fromdate != "") {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != "") {
      todate = new Date(todate).toDateString();
    }
    let url =
      `/receiptlist?selectedId=` +
      selectedId +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate +
      "&visitType=" +
      visitType +
      "&paymentType=" +
      paymentType +
      "&consultant=" +
      consultant +
      "&facilityId=" +
      facilityId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ReceiptList>(url);
  }

  // getPatientOS(filter: Filter, fromDate: string, toDate: string, visitType: string, selectedId: string, patientId: string, organizationId: string): Promise<HttpResponse<any>> {
  //     if (fromDate != '') {
  //         fromDate = new Date(fromDate).toDateString();
  //     }
  //     if (toDate != '') {
  //         toDate = new Date(toDate).toDateString();
  //     }
  //     console.log("fromDateServiceWali", fromDate)
  //     console.log("toDateServiceWali", toDate)
  //     let url = `/invoicemaster/patientreportcsvfile?selectedId=` + selectedId + `&patientId=` + patientId + `&organizationId=` + organizationId + `&visitType=` + visitType + `&fromDate=` + fromDate + `&toDate=` + toDate + `&` + filter.getQueryString();
  //     return super.getResponse<any>(url);
  // }

  getPatientOS(
    filter: Filter,
    fromDate: string,
    toDate: string,
    visittype: string,
  ): Promise<any> {
    const fromParam = fromDate ? `&fromDate=${fromDate}` : "";
    const toParam = toDate ? `&toDate=${toDate}` : "";
    const queryString = `${filter.getQueryString()}${fromParam}${toParam}&visittype=${visittype}`;
    const url = `/InvoiceMaster/patientreportcsvfile1?${queryString}`;
    return super.getResponse<any>(url);
  }

  getDeposit(
    patientid: string,
    visitNumber: string,
    visitType: string,
  ): Promise<any> {
    const queryString = `patientid=${patientid}&visitNumber=${visitNumber}&visitType=${visitType}`;
    const url = `/BillingMain/depositrreport?${queryString}`;
    return super.getResponse<any>(url);
  }

  getRefund(patientid: string): Promise<any> {
    const queryString = `patientid=${patientid}`;
    const url = `/BillingMain/refundrreport?${queryString}`;
    return super.getResponse<any>(url);
  }

  getsettlementdata(
    patientid: string,
    visitNumber: string,
    visitType: string,
  ): Promise<any> {
    const queryString = `patientid=${patientid}&visitNumber=${visitNumber}&visitType=${visitType}`;
    const url = `/SettlementMaster/settlementreport?${queryString}`;
    return super.getResponse<any>(url);
  }

  getchildsettlementdata(settlmentid: string): Promise<any> {
    const queryString = `settlmentid=${settlmentid}`;
    const url = `/SettlementMaster/settlementDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getPatientLedger(filter: Filter): Promise<HttpResponse<any>> {
    let url = `/billingmain/patientledgerreport?` + filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getPatientLedger2(
    filter: Filter,
    patientid?: string | null,
    visittype?: string | null,
    visitNumber?: string | null,
    BilledType?: string | null,
  ): Promise<any> {
    const queryParams = new URLSearchParams(filter.getQueryString());

    if (patientid) {
      queryParams.append("patientid", patientid);
    }
    if (visittype) {
      queryParams.append("visittype", visittype);
    }
    if (visitNumber) {
      queryParams.append("visitNumber", visitNumber);
    }
    if (BilledType) {
      queryParams.append("BilledType", BilledType);
    }

    const url = `/billingmain/patientledgerreport1?${queryParams.toString()}`;
    return super.getResponse<any>(url);
  }

  getPatientLedger1(): Promise<HttpResponse<any>> {
    let url = `/billingmain/patientledgerreport`;
    return super.getResponse<any>(url);
  }

  applyDiscount(dto: ApplyDiscountModel): Promise<any> {
    var url = `/invoicemaster/applyDiscount`;
    return this.post(url, dto);
  }
  getPackageTypeMasters(
    filter: Filter,
    selectedId: string = "",
  ): Promise<HttpResponse<any>> {
    let url =
      `/PackageTypeMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getPackageTypeMasterById(id: string): Promise<PackageTypeModel> {
    let url = `/PackageTypeMaster/${id}`;
    return super.get<PackageTypeModel>(url);
  }

  createPackageTypeMaster(entity: PackageTypeModel): Promise<void> {
    var path = `/PackageTypeMaster/`;
    return this.post(path, entity);
  }

  updatePackageTypeMaster(entity: PackageTypeModel): Promise<void> {
    var path = `/PackageTypeMaster/${entity.id}`;
    return this.put(path, entity);
  }

  billAmendment(item: BillAmendmentModel): Promise<any> {
    var url = `/invoicemaster/billAmendment`;
    return this.post(url, item);
  }

  getInvoiceMaterData(
    filter: Filter,
    patientId: string,
    fromDate: string,
    toDate: string,
  ): Promise<any> {
    let url =
      `/InvoiceMaster/getInvoiceMaterData?patientId=` +
      patientId +
      `&fromDate=` +
      fromDate +
      "&toDate=" +
      toDate +
      `&` +
      filter.getQueryString();
    return super.get<any>(url);
  }

  getRefundList(
    filter: Filter,
    facilityId: string,
    fromDate: string,
    toDate: string,
    visittyp: string = '',
    docId: string = '',
    orderNumber: string = '',
    patientId: string = '',
    mobileNo: string = '',
  ): Promise<any> {
    let url =
      `/RefundList/getRefundList?facilityId=${facilityId}&fromDate=${fromDate}&toDate=${toDate}&visitType=${visittyp === 'ALL' ? '' : visittyp}&docId=${docId}&orderNumber=${orderNumber}&patientId=${patientId}&mobileNo=${mobileNo}&${filter.getQueryString()}`;
    return super.getResponse<any>(url);
  }

  // http://localhost:16013/accounts/api/RefundList/RefundList?page=1&perpage=1&facilityId=1698ce5f-c567-435a-98fe-deee15afcafe&fromDate=2026-02-01&toDate=2026-02-13
}
