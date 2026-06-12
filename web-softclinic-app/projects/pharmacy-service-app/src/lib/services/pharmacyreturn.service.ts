import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { PharmacyReturnModel } from '../models/pharmacy-return-model'
import { Subject } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class PharmacyreturnService extends PharmacyRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  invoicedata = new Subject();
  getInvoiceList(itemId: any, invoiceNo: any, batchNo: any, toDate: any, fromDate: any, patientId: any) {
    var url = `/Requisitionentry/getInvoiceList?itemId=`
      + itemId +
      `&batchNo=` + batchNo +
      `&invoiceId=` + invoiceNo +
      '&fromdate=' + fromDate +
      '&todate=' + toDate +
      '&patientId=' + patientId;
    return super.getResponse<any>(url);
  }

  createPharmacyReturn(entity: PharmacyReturnModel): Promise<any> {
    var path = `/pharmacyreturn/`;
    return this.post(path, entity)
  }

  getItembyId(itemId: any, patientId: any): Promise<any> {
    var url = `/pharmacyreturn/getItembyId?itemId=` + itemId + `&patientId=` + patientId;
    return super.getResponse<any>(url);
  }

  GeneratePharmacyreturngeneratePDFContentPDFContent(entity: string, pageType: string, actionType: string): Promise<any> {
    var url = `/PharmacyReturn/PharmacyReturngeneratePDFContent?id=` + entity + `&pageType=` + pageType + `&actionType=` + actionType;
    return this.get(url);
  }

  getDispEntryList(filter: Filter,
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
    selectedStoreId: string = "",
    invType: string = ""): Promise<any> {
    if (fromdate != '') {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != '') {
      todate = new Date(todate).toDateString();
    }
    var url = `/PharmacyReturn?selectedId=`
      + selectedId +
      `&patientId=` + selectedPatientId +
      `&facilityId=` + selectedFacilityId +
      `&clinicId=` + selectedClinicId +
      `&doctorId=` + selectedDoctorId +
      `&serviceId=` + selectedServiceId +
      `&departmentId=` + selectedDepartmentId +
      '&visitType=' + selectedStatus +
      '&fromdate=' + fromdate +
      '&todate=' + todate +
      '&storeId=' + selectedStoreId +
      '&' + filter.getQueryString();


    return super.getResponse<any>(url);
  }

  getAllRequisitionentry(
    filter: Filter,
    facilityId: string = '',
    fromDate: string = '',
    toDate: string = '',
    pid: string = "",
    requisitionNo: string = '',
    dispenseType: string = ''
  ): Promise<HttpResponse<any>> {
    if (fromDate != '') {
      fromDate = new Date(fromDate).toDateString();
    }
    if (toDate != '') {
      toDate = new Date(toDate).toDateString();
    }

    let url =
      `/requisitionentry/getAllRequisitionentry?facilityId=` + facilityId +
      `&fromdate=` + fromDate +
      `&todate=` + toDate +
      `&patientId=` + pid +
      `&requisitionNo=` + requisitionNo +
      `&dispenseType=` + dispenseType +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }
}
