import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { DirectAdmission } from "../models/directadmission-model";
import { IpdRestService } from "./base/ipd-rest-service";

@Injectable()
export class DirectAdmissionService extends IpdRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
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
    tpaId: string = "",
    fromDate: string = "",
    toDate: string = ""
  ): Promise<HttpResponse<DirectAdmission>> {
    if (fromDate != "") {
      fromDate = new Date(fromDate).toDateString();
    }
    if (toDate != "") {
      toDate = new Date(toDate).toDateString();
    }
    let url =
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
      `&tpaId=` +
      tpaId +
      `&fromdate=` +
      fromDate +
      `&todate=` +
      toDate +
      `&` +
      filter.getQueryString();
    return super.getResponse<DirectAdmission>(url);
  }

  getDirectAdmissionById(id: string): Promise<DirectAdmission> {
    let url = `/directadmission/${id}`;
    return super.get<DirectAdmission>(url);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata("/directadmission", filter, selector, skipDeleted);
  }

  remove(id: string) {
    var path = `/directadmission/${id}`;
    return this.delete(path, null);
  }
  update(entity: DirectAdmission): Promise<DirectAdmission> {
    var path = `/directadmission/${entity.id}`;
    return this.put(path, entity) as any;
  }

  create(entity: DirectAdmission): Promise<DirectAdmission> {
    var path = `/directadmission/`;
    return this.post(path, entity);
  }

  pdfServiceGenerate(
    entity: string,
    pageType: string,
    actionType: string,
    userId: string,
    defaultPrint?: string,
    groupingFlag: boolean = true
  ): Promise<any> {
    var url =
      `/directadmission/ipdbillingPDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType +
      `&userId=` +
      userId +
      `&defaultPrint=` +
      defaultPrint +
      `&groupingFlag=` +
      groupingFlag;
    return this.get(url);
  }

  pdfServiceGenerateRuningBilling(
    entity: string,
    pageType: string,
    actionType: string,
    userId: string,
    defaultPrint?: string,
    groupingFlag: boolean = true
  ): Promise<any> {
    var url =
      `/directadmission/RuningdetailBllingPDFContent?id=` +
      entity +
      `&pageType=` +
      pageType +
      `&actionType=` +
      actionType +
      `&userId=` +
      userId +
      `&defaultPrint=` +
      defaultPrint +
      `&groupingFlag=` +
      groupingFlag;
    return this.get(url);
  }

  // updateAdmissionStatus(entity: DirectAdmission): Promise<void> {
  //   var path = `/directadmission/updateAdmissionStatus/${entity.id}`;
  //   return this.put(path, entity);
  // }

  updateAdmissionStatus(entity: DirectAdmission): Promise<void> {
    var path = `/directadmission/updateAdmissionStatus/${entity.id}`;
    return this.put(path, entity)
  }

  // updateAdmissionStatus(data: DirectAdmission): Promise<any> {
  //   const url = this.environmentData.ipdServiceUrl + `/directadmission/updateAdmissionStatus/${data.id}`;
  //   return this.http.put(url, data).toPromise()
  //     .catch(error => {
  //       if (error.error && typeof error.error === 'string') {
  //         return Promise.reject(error.error); // This should be your JSON string
  //       }
  //       return Promise.reject(error);
  //     });
  // }
}
