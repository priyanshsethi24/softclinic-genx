import { Filter, ResourceTranslationService } from "pck-general-components";
import { CpoeRestService } from "./base/cpoe-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import { PatientConsultationSoapNotesModel } from "../models/patient-consultation-soap-notes-model";
import { BehaviorSubject, Subject } from "rxjs";

@Injectable()
export class PatientConsultationSoapNotesService extends CpoeRestService {
  sectionDataSubject = new BehaviorSubject(null);
  portletId = new BehaviorSubject(null);
  patientId: string;
  visitNumberId: string;
  visitTypeId: string;
  id: string;
  doctorId: string;
  item: any;
  appointmentId: string;
  getPgetpcsnbyappointmentid: any;
  aiSugessionAllData: any;
  isViewEnableForVisit = new BehaviorSubject(null);
  sendPortletData = new BehaviorSubject(null);
  tableVales = new BehaviorSubject(null);
  isNewHid = new Subject();
  isNewGenrateRounNote = new Subject();
  patientConsultationSeqId: string;
  facilityId: string;
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getpcsn(
    pId: string,
    appointmentId: string
  ): Promise<PatientConsultationSoapNotesModel> {
    let url =
      `/PatientConsultationSoapNotes/getbypatientid?pId=` +
      pId +
      `&appointmentId=` +
      appointmentId;
    return super.get<PatientConsultationSoapNotesModel>(url);
  }
  getPatientConsultationSoapNotes(
    id: string
  ): Promise<PatientConsultationSoapNotesModel> {
    let url = `/PatientConsultationSoapNotes/${id}`;
    return super.get<PatientConsultationSoapNotesModel>(url);
  }

  create(
    entity: PatientConsultationSoapNotesModel
  ): Promise<PatientConsultationSoapNotesModel> {
    // Ensure portletDetails is always an array
    if (entity.portletDetails && !Array.isArray(entity.portletDetails)) {
      entity.portletDetails = [entity.portletDetails];
    }
    var path = `/PatientConsultationSoapNotes/`;
    return this.post(path, entity);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      "/soapnotestamplate",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataSoapNotes(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      "/patientconsultationsoapnotes",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  update(entity: PatientConsultationSoapNotesModel): Promise<void> {
    // Ensure portletDetails is always an array
    if (entity.portletDetails && !Array.isArray(entity.portletDetails)) {
      entity.portletDetails = [entity.portletDetails];
    }
    var path = `/PatientConsultationSoapNotes/${entity.id}`;
    return this.put(path, entity);
  }
  getPatientConsultation(
    filter: Filter,
    selectedId: string = "",
    facilityId: string = "",
    patientId: string = "",
    fromDate: string = "",
    toDate: string = "",
    fromAge: string = "",
    toAge: string = "",
    doctorId: string = "",
    appointmentId: string = "",
    patientTypeId: string = ""
  ): Promise<HttpResponse<PatientConsultationSoapNotesModel>> {
    let url =
      `/PatientConsultationSoapNotes?selectedId=` +
      selectedId +
      `&facilityId=` +
      facilityId +
      `&patientId=` +
      patientId +
      `&fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&fromAge=` +
      fromAge +
      `&toAge=` +
      toAge +
      `&doctorId=` +
      doctorId +
      `&appointmentId=` +
      appointmentId +
      `&patientTypeId=` +
      patientTypeId +
      `&` +
      filter.getQueryString();
    return super.getResponse<PatientConsultationSoapNotesModel>(url);
  }

  pdfGenerate(
    hmtlstring: string,
    uniqueid: string,
    header: string,
    footer: string,
    pageCss: string,
    facilityId: string
  ): Promise<any> {
    var url = `/PatientConsultationSoapNotes/generatePDF`;
    return this.post(
      url,
      hmtlstring +
        "saparate" +
        uniqueid +
        "saparate" +
        header +
        "saparate" +
        footer +
        "saparate" +
        pageCss +
        "saparate" +
        facilityId
    );
  }

  getPDF(id: string): Promise<any> {
    var url = `/PatientConsultationSoapNotes/getpdf?id=` + id;
    return super.get<any>(url);
  }

  getSoapNoteByPatient(patientId: string): Promise<any> {
    var url =
      `/PatientConsultationSoapNotes/getsoapnotebypatient?patientId=` +
      patientId;
    return super.get<any>(url);
  }

  getSoapNoteListByPatient(patientId: string): Promise<any> {
    var url =
      `/PatientConsultationSoapNotes/getsoapnotelistbypatient?patientId=` +
      patientId;
    return super.get<any>(url);
  }

  getPatientPreviousVisitData(
    visitTypeId: string,
    templateId: string,
    portletId: string,
    patientId: string
  ): Promise<any> {
    var url =
      `/PatientConsultationSoapNotes/getPatientPreviousVisitData?visitTypeId=` +
      visitTypeId +
      `&templateId=` +
      templateId +
      `&portletId=` +
      portletId +
      `&patientId=` +
      patientId;
    return super.get<any>(url);
  }

  getpcsnbyappointmentid(
    filter: Filter,
    selectedId: string = "",
    fromDate: string,
    toDate: string = "",
    facilityId: string = "",
    patientId: string = "",
    departmentId: string = "",
    clinicId: string = "",
    doctorId: string = ""
  ): Promise<HttpResponse<any>> {
    var url =
      `/PatientConsultationSoapNotes/getbyappointmentid?selectedId=` +
      selectedId +
      `&facilityId=` +
      facilityId +
      `&patientId=` +
      patientId +
      `&departmentId=` +
      departmentId +
      `&clinicId=` +
      clinicId +
      `&doctorId=` +
      doctorId +
      `&fromdate=` +
      new Date(fromDate).toDateString() +
      `&todate=` +
      new Date(toDate).toDateString() +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getPatAppTemplate(
    pId: string,
    appointmentIds: string[]
  ): Promise<PatientConsultationSoapNotesModel> {
    let url =
      `/PatientConsultationSoapNotes/getbypatientidappId?pId=` +
      pId +
      `&appointmentIds=` +
      appointmentIds;
    return super.get<PatientConsultationSoapNotesModel>(url);
  }

  getPatientConsultationSoapNotesAppId(
    appid: string
  ): Promise<PatientConsultationSoapNotesModel> {
    let url = `/PatientConsultationSoapNotes/appId?id=` + appid;
    return super.get<PatientConsultationSoapNotesModel>(url);
  }

  getPdfGenerationAPI(entity: PatientConsultationSoapNotesModel): Promise<any> {
    var path = `/PatientConsultationSoapNotes/generatePDFContent/`;
    return this.post(path, entity);
  }

  getRoundNotePdfGenerationAPI(
    entity: PatientConsultationSoapNotesModel
  ): Promise<any> {
    var path = `/PatientConsultationSoapNotes/generateRountNotePDFContent/`;
    return this.post(path, entity);
  }

  getportlateDetails(): Promise<any> {
    let url = `/portletDetail`;
    return super.get<any>(url);
  }
  updateportlateDetails(entity: any): Promise<void> {
    var path = `/portletDetail/${entity.id}`;
    return this.put(path, entity);
  }

  getPortletDeatils(consultationId: string[]): Promise<HttpResponse<any>> {
    let url =
      `/PatientConsultationSoapNotes/getbyconsultationids?consultationId=` +
      consultationId.toString();
    return super.getResponse<any>(url);
  }
  getroundnotebycode(
    code: string,
    visitNumberId: string,
    templateId: string
  ): Promise<HttpResponse<any>> {
    let url =
      `/PatientConsultationSoapNotesSeq/getroundnotebycode?code=` +
      code +
      `&visitNumberId=` +
      visitNumberId +
      `&templateId=` +
      templateId;
    return super.getResponse<any>(url);
  }
  getlastmodifiedroundnotebysoapnotetype(
    visitNumberId: string,
    soapNoteType?: string
  ): Promise<HttpResponse<any>> {
    let url =
      `/PatientConsultationSoapNotesSeq/getlastmodifiedroundnotebysoapnotetype?visitNumberId=` +
      visitNumberId +
      `&soapNoteType=` +
      soapNoteType;
    return super.getResponse<any>(url);
  }

  warmupSync(dto: {
    patientId: string;
    appointmentId: string;
    facilityId: string;
    doctorId: string;
    signedBy: any;
  }): Promise<any> {
    return this.post(`/pdfwarmup/warmup-sync`, { dto });
  }

  getAllVisitsByPatientId(patientId: string): Promise<any> {
    let url = `/PatientConsultationSoapNotes/getAllVisitsByPatientId?patientId=` + patientId;
    return super.get<any>(url);
  }
}
