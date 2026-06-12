import { Inject, Injectable } from "@angular/core";
import { CpoeRestService } from "./base/cpoe-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { HttpClient, HttpResponse } from "@angular/common/http";

@Injectable({
  providedIn: "root",
})
export class ReportService extends CpoeRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPatientVitalsTransfusion(
    patientId: string,
    visitTypeId: string,
    templateId: string
  ): Promise<HttpResponse<any>> {
    let url =
      `/PatientConsultationSoapNotes/getPatientPreviousVisitDataByPatientId?` +
      `patientId=${patientId}` +
      `&visitTypeId=${visitTypeId}` +
      `&templateId=${templateId}`;

    return super.getResponse<any>(url);
  }
}
