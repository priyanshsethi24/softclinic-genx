import { filter } from 'rxjs/operators';
import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService, PublicRestService } from "pck-api";

@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http);
  }

  getPatientOrderCount(todaysData: string = ""): Promise<any> {
    let url =
      this.environmentData.cpoeServiceODataUrl +
      `/ordermasters?$Filter=OrderDate eq ` +
      todaysData +
      `&$select=displayName,Id`;
    return super.get<any>(url);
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

  getAppointmentDetailsByTenantId(): Promise<any> {
    let url = this.environmentData.cpoeServiceUrl + `/appointmentdetail/GetAppointmentDetailsByTenantId`;
    return super.get<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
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


  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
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



  geConsultingDoctorList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  getBussinessAcctountDetailsByTenantId(tenantId: string) {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/${tenantId}`;
    return super.get<any>(url);
  }

  getAllDataWidget(): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/DashboardWidge/GetAllProductData`;
    return super.get<any>(url);
  }


  getAppointmentCount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AppointmentDetail/getAppointmentDetailCount?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }

  GetPurchaseOrderAmount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/PurchaseOrder/GetPurchaseOrderAmount?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }


  GetGRNCount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/GoodsReceiptNote/GetGRNCount?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }

  GetGRNAmount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/GoodsReceiptNote/GetGRNAmount?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }

  GetPurchaseOrderCount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/PurchaseOrder/GetPurchaseOrderCount?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }


  getBedCount(facilityId?: any) {
    let url =
      this.environmentData.commonServiceUrl +
      `/Locations/getcountTodalBed?facilityId=` + facilityId;
    return super.get<any>(url);
  }

  getAdmittedCount(facilityId?: any) {
    let url =
      this.environmentData.ipdServiceUrl +
      `/Discharge/getAdmmitedDataCount?facilityId=` + facilityId;
    return super.get<any>(url);
  }

  getDischargeCount(facilityId?: any, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.ipdServiceUrl +
      `/Discharge/getDechargeDataCount?facilityId=` + facilityId + `&fromDate=` + fromDate + `&toDate=` + toDate;
    return super.get<any>(url);
  }

  getIPDepositedCount(visitTypeId: string, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/Deposit/getIPDepositCount?visitTypeId=` + visitTypeId + `&fromDate=` + fromDate + `&toDate=` + toDate;
    return super.get<any>(url);
  }

  getIPRefundsCount(visitTypeId: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/Refund/getRefundCount?visitTypeId=` + visitTypeId
    return super.get<any>(url);
  }

  getReceiptsCount(visitTypeId: string, fromDate?: string, toDate?: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/ReceiptList/getIPReceiptsCount?fromDate=` + fromDate + `&toDate=` + toDate + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }


  getBillCount(visitTypeId: string, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/getBillCount?fromDate=` + fromDate + `&toDate=` + toDate + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getBillAmount(visitTypeId: string, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/getBillAmount?fromDate=` + fromDate + `&toDate=` + toDate + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getSettledAmount(visitTypeId: string, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/getSettledAmount?fromDate=` + fromDate + `&toDate=` + toDate + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getUnSettledAmount(visitTypeId: string, fromDate?: string, toDate?: string) {
    let url =
      this.environmentData.accountingserviceUrl +
      `/BillingMain/getUnSettledAmount?fromDate=` + fromDate + `&toDate=` + toDate + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getPharmacyIPCount(visitTypeId: string, facilityId: string) {
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/Requisitionentry/getPharmacyIPCount?facilityId=` + facilityId + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getPharmacyIPAmount(visitTypeId: string, facilityId: string) {
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/Requisitionentry/getPharmacyIPAmount?facilityId=` + facilityId + `&visitTypeId=` +
      visitTypeId;
    return super.get<any>(url);
  }

  getPatientCount(fromDate?: string, toDate?: string, facilityId?: any) {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientType/getpatientCountData?fromDate=` + fromDate + `&toDate=` + toDate + `&facilityId=` + facilityId;
    return super.get<any>(url);
  }


  getInvoiceCount(serviceGroupName: string, fromDate?: string, toDate?: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/InvoiceMaster/getInvioceMaterCount?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&serviceGroupName=` +
      serviceGroupName;
    return super.get<any>(url);
  }


  getfacilitylist(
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
  getBookedAppointmentsData(fromDate?: string, toDate?: string, filterType?: string, facilityId?: string, appointmentstatus?: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AppointmentDetail/getBookAppointmentData?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&filterType=` +
      filterType +
      `&facilityId=` +
      facilityId +
      `&appointmentstatus=` +
      appointmentstatus;
    return super.get<any>(url);
  }

  getDoctorwiseAppointmentData(fromDate?: string, toDate?: string, facilityId?: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AppointmentDetail/getTop_5_DoctorAppointmentData?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&facilityId=` +
      facilityId;
    return super.get<any>(url);
  }

  getAppointmentStatuswiseData(fromDate?: string, toDate?: string, facilityId?: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AppointmentDetail/getAppointmentDetailStatuswiseData?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&facilityId=` +
      facilityId;
    return super.get<any>(url);
  }

  getRefferelsData(fromDate?: string, toDate?: string, facilityId?: string, radioRefferelType?: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AppointmentDetail/getReferralsByData?fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&facilityId=` +
      facilityId +
      `&radioRefferelType=` +
      radioRefferelType;
    return super.get<any>(url);
  }

  getPatientDetailChartData(fromDate: string, toDate: string, filterType: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/PatientType/getPatientDetailChartData?fromDate=` +
      fromDate +
      `&toDate=` + toDate +
      `&filterType=` + filterType;
    return super.getResponse<any>(url);
  }

  getpharmacyLaboratoryData(fromDate: string, toDate: string, filterType: string, serviceGroupName: string): Promise<any> {
    let url = this.environmentData.accountingserviceUrl +
      `/InvoiceMaster/getPharmacy_Laboratory_Data?fromDate=` +
      fromDate + `&toDate=` + toDate +
      `&filterType=` + filterType +
      `&serviceGroupName=` + serviceGroupName;
    return super.getResponse<any>(url);
  }

  getadmitiondischargeData(fromDate: string, toDate: string, filterType: string, facilityId: string): Promise<any> {
    let url = this.environmentData.ipdServiceUrl +
      `/Discharge/getAdmissionDischargeData?fromDate=` +
      fromDate + `&toDate=` + toDate +
      `&filterType=` + filterType +
      `&facilityId=` + facilityId;
    return super.getResponse<any>(url);
  }


  // getInvoiceCount(serviceGroupName: string, fromDate?: string, toDate?: string): Promise<any> {
  //   let url =
  //     this.environmentData.accountingserviceUrl +
  //     `/InvoiceMaster/getInvioceMaterCount?fromDate=` +
  //     fromDate +
  //     `&toDate=` +
  //     toDate +
  //     `&serviceGroupName=` +
  //     serviceGroupName;
  //   return super.get<any>(url);
  // }


  fetchAppointments(
    filter: Filter,
    fromDate: string,
    toDate: string,
    startTime: string,
    endTime: string,
    appoinmentData: string,
    facilityId: string,
    appointmentstatus: string,
    serviceId: string
  ): Promise<any> {

    if (appoinmentData == "ALL") {
      appoinmentData = " ";
    }
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&startTime=${startTime}&endTime=${endTime}&appoinmentData=${appoinmentData}&facilityId=${facilityId}&appointmentstatus=${appointmentstatus}&serviceId=${serviceId}`;
    const url = `${this.environmentData.cpoeServiceUrl}/AppointmentDetail/getALLAppointmentDetailData?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchBookAppointments(
    filter: Filter,
    fromDate: string,
    toDate: string,
    filterType: string,
    facilityId: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&filterType=${filterType}&facilityId=${facilityId}`;
    const url = `${this.environmentData.cpoeServiceUrl}/AppointmentDetail/getAllBookAppointmentDetailData?${queryString}`;
    return super.getResponse<any>(url);
  }


  fetchAdmissionDischargedata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    admissionStatus: string,
    facilityId: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&admissionStatus=${admissionStatus}&facilityId=${facilityId}`;
    const url = `${this.environmentData.ipdServiceUrl}/Discharge/getAllDetailAdmissionDischargeData?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetTotalBeddata(
    filter: Filter,
    facilityId: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&facilityId=${facilityId}`;
    const url = `${this.environmentData.commonServiceUrl}/Locations/getcTodalBedDetail?${queryString}`;
    return super.getResponse<any>(url);
  }


  fetchGetIPOPDepositdata(
    filter: Filter,
    VisitType: string,
    fromDate?: string,
    toDate?: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&VisitType=${VisitType}&fromDate=${fromDate}&toDate=${toDate}`;
    const url = `${this.environmentData.accountingserviceUrl}/Deposit/getAllIPDepositDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetIPOPRefunddata(
    filter: Filter,
    VisitType: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&VisitType=${VisitType}`;
    const url = `${this.environmentData.accountingserviceUrl}/Refund/getAllIPRefundDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetIPOPPharmacyCountDetail(
    filter: Filter,
    VisitType: string,
    facilityId: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&VisitType=${VisitType}&FacilityId=${facilityId}`;
    const url = `${this.environmentData.PharmacyServiceUrl}/Requisitionentry/getPharmacyIPCountDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetIPOPPharmacyAmountDetail(
    filter: Filter,
    VisitType: string,
    facilityId: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&VisitType=${VisitType}&FacilityId=${facilityId}`;
    const url = `${this.environmentData.PharmacyServiceUrl}/Requisitionentry/getPharmacyIPAmountDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetUnsettleddata(
    fromDate: string,
    toDate: string,
    filter: Filter,
    VisitType: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&VisitType=${VisitType}`;
    const url = `${this.environmentData.accountingserviceUrl}/BillingMain/getIPUnSettledAmountDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetIPOPReceipts(
    fromDate: string,
    toDate: string,
    filter: Filter,
    VisitType: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&VisitType=${VisitType}`;
    const url = `${this.environmentData.accountingserviceUrl}/ReceiptList/getAllIPReceiptsDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetAllPurchaseAmount(
    fromDate: string,
    toDate: string,
    filter: Filter,
    FacilityId: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&FacilityId=${FacilityId}`;
    const url = `${this.environmentData.inventoryServiceUrl}/PurchaseOrder/GetAllPurchaseOrderData?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetAllGRNAmount(
    fromDate: string,
    toDate: string,
    filter: Filter,
    FacilityId: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&FacilityId=${FacilityId}`;
    const url = `${this.environmentData.inventoryServiceUrl}/GoodsReceiptNote/GetGRNAllData?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchGetIPBillCount(
    fromDate: string,
    toDate: string,
    filter: Filter,
    VisitType: string,
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&VisitType=${VisitType}`;
    const url = `${this.environmentData.accountingserviceUrl}/BillingMain/getAllIPBillCountDetails?${queryString}`;
    return super.getResponse<any>(url);
  }


  fetchtop5doctorsdata(
    filter: Filter,
    doctorId: string,
    fromDate: string,
    toDate: string,
    facilityId: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&doctorId=${doctorId}&fromDate=${fromDate}&toDate=${toDate}&facilityId=${facilityId}`;
    const url = `${this.environmentData.cpoeServiceUrl}/AppointmentDetail/getSingleDoctorWiseDataQuery?${queryString}`;
    return super.getResponse<any>(url);
  }


  getreferalpatientdetaildata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    referredId: string,
    facilityId: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&referredId=${referredId}&facilityId=${facilityId}`;
    const url = `${this.environmentData.cpoeServiceUrl}/AppointmentDetail/getreferalpatientdetaildata?${queryString}`;
    return super.getResponse<any>(url);
  }

  fetchPatientData(
    filter: Filter,
    fromDate: string,
    toDate: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}`;
    const url = `${this.environmentData.patientServiceUrl}/PatientType/getALLPatientDetailData?${queryString}`;
    return super.getResponse<any>(url);
  }


  fetchServiceGroupData(
    filter: Filter,
    fromDate: string,
    toDate: string,
    serviceGroupName: string
  ): Promise<any> {

    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&serviceGroupName=${serviceGroupName}`;
    const url = `${this.environmentData.accountingserviceUrl}/InvoiceMaster/getLaboratoryDetailData?${queryString}`;
    return super.getResponse<any>(url);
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

  getFacilityBaseService(
    facilityid: string,
    serviceMasterType: string,
    serviceType: string
  ): Promise<any> {
    if (facilityid) {
      let url =
        this.environmentData.commonServiceUrl +
        `/services/serviceList?facilityid=` +
        facilityid +
        `&serviceMasterType=` +
        serviceMasterType +
        `&serviceType=` +
        serviceType;
      return super.get<any>(url);
    }
  }

  getDoctorNamesByIds(ids): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorNamesByIds`;
    return super.post<any>(url, ids);
  }
}
