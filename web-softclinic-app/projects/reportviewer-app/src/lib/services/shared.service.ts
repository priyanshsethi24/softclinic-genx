import { Injectable, Inject } from "@angular/core";
import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
} from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { Observable } from "rxjs";
import { catchError, retry } from "rxjs/operators";
import { Filter, QrCodeViewerModel } from "pck-general-components";
import { L10nTranslationService } from "angular-l10n";
@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: L10nTranslationService
  ) {
    super(http);
  }
  getEncodeData(
    moduleId: string,
    reportId: string,
    tenantId: string,
    isdecrpy: string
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

  // getUserDetail(moduleId: string, reportId: string, tenantId: string, isdecrpy: string): Promise<QrCodeViewerModel> {
  //     let url = this.environmentData.UserServiceUrl + `/token/getinternaltoken`;
  //     return super.get<QrCodeViewerModel>(url);
  // }

  getUserDetail(data): Observable<any> {
    let url = this.environmentData.UserServiceUrl + `/token/getinternaltoken`;
    return this.http.post<any>(url, data).pipe(
      retry(0)
      //catchError(this.handleError)
    );
  }

  downlodBillPDF(id: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl + `/invoicemaster/${id}`;
    return super.get<any>(url);
  }

  downlodPresciptionPDF(
    patientid: string,
    appointmentId: string,
    orderStatus: string = ""
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientIvisitNumber?id=` +
      patientid +
      `&appointmentId=` +
      appointmentId +
      `&orderStatus=` +
      orderStatus;
    return super.get<any>(url);
  }

  downlodLabReportPDF(id: string): Promise<any> {
    let url = this.environmentData.labserviceUrl + `/requisitionentry/${id}`;
    return super.get<any>(url);
  }

  fetch_Enum_From_CPOEService(enumType: string): Promise<any> {
    var url =
      this.environmentData.cpoeServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataAllergen(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/allergenmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataReaction(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/reactionsmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataseverity(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/severitys",
      filter,
      selector,
      skipDeleted
    );
  }

  getConsumableFilterList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  fetchOdataNotesquestionnaires(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/notesquestionnaires",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataChiefcomplaints(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/chiefcomplaints",
      filter,
      selector,
      skipDeleted
    );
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

  fetchOdataFrequency(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/frequencymasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDuration(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/durationmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  RouteListFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/routeofadministrations",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDirection(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/directionmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getDrugFormList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugforms",
      filter,
      selector,
      skipDeleted
    );
  }

  getDataByPatientId(
    pId: string,
    appointmentId: string,
    vitalSignChartId?: string,
    startDate?: string,
    endDate?: string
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

  getPatientList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientregistrations",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataChartSection(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/vitalsignchartsections",
      filter,
      selector,
      skipDeleted
    );
  }

  getLabReports(
    filter: Filter,
    selectedId: string = "",
    appointmentId: string = "",
    patientId: string = "",
    status: string = ""
  ): Promise<HttpResponse<any>> {
    var blankResponse: any = [];
    if (
      patientId != "00000000-0000-0000-0000-000000000000" &&
      patientId != undefined &&
      appointmentId != "00000000-0000-0000-0000-000000000000" &&
      appointmentId != undefined
    ) {
      let url =
        this.environmentData.cpoeServiceUrl +
        `/labreport/getbypatientIappointmentId?selectedId=` +
        selectedId +
        `&appointmentId=` +
        appointmentId +
        `&patientId=` +
        patientId +
        `&status=` +
        status +
        `&` +
        filter.getQueryString();
      return super.getResponse<any>(url);
    } else {
      return blankResponse;
    }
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

  getOrderByPatientIdVisitNumber(
    id: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientIvisitNumber?id=` +
      id +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getDrug(id: string): Promise<any> {
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/drug/findbyinventoryid?id=` +
      id;
    return super.get<any>(url);
  }

  getDrugFilterList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted
    );
  }

  getServicelist(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  getbypatientIdAppointmentIdsAllergy(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/patientallergymaster/getbypatientIvisitNumber?id=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsSoapNotesHistory(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/SoapNotesHistory/getbypatientIdvisitNumberId?pid=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsProblem(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/problemdetailrecording/getbypatientIvisitNumber?id=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsDiagnosis(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/diagnosisdetailrecording/getbypatientIvisitNumber?id=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsSubjectiveObjective(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/SubjectiveObjective/getbypatientIdvisitNumberId?pid=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsReviewSystem(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ReviewSystem/getbypatientIdvisitNumberId?pid=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsAnalysisPlan(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/AnalysisPlan/getbypatientIdvisitNumberId?pid=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getbypatientIdAppointmentIdsSoapNoteChiefComplain(
    filter: Filter,
    selectedId: string = "",
    appoinmentId: string = "",
    patientId: string = ""
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/SoapNoteChiefComplain?selectedId=` +
      selectedId +
      `&appoinmentId=` +
      appoinmentId +
      `&patientId=` +
      patientId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getpcsn(pId: string, appointmentId: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/PatientConsultationSoapNotes/getbypatientid?pId=` +
      pId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getServicesList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted
    );
  }

  getDrugGenericList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/druggenerics",
      filter,
      selector,
      skipDeleted
    );
  }

  reportSearch(entity: any): Promise<void> {
    var path =
      this.environmentData.searchEngineUrl + "/searchengine/getmisreport";
    return this.post(path, entity);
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

  getSystemSetting(userid: string): Promise<any> {
    return new Promise((resolve) => {
      var SystemSettingData = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.UserPreferences"
        )
      );
      if (SystemSettingData != null || SystemSettingData != undefined) {
        resolve(JSON.parse(SystemSettingData));
      } else {
        this.getSystemSetting(userid).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.UserPreferences"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }

  /*   getThalassemiaReport(params: any): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/visitEntry` +
      `/GetDynamicSoapnoteReport?` +
      new URLSearchParams(params).toString();
    return super.get<any>(url);
  } */

  getThalassemiaReport(
    filter: Filter,
    fromDate: string,
    toDate: string,
    patientType: string
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&patientType=${patientType}`;
    const url =
      this.environmentData.cpoeServiceUrl +
      `/visitEntry` +
      `/GetDynamicSoapnoteReport?` +
      queryString;
    return super.getResponse<any>(url);
  }
}
