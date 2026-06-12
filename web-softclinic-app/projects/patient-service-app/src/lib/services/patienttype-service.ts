import { PatienttypeModel } from "../models/patienttype-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PatientRestService } from "./base/patient-rest-service";

@Injectable()
export class PatienttypeService extends PatientRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getPatienttypes(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<PatienttypeModel>> {
    let url =
      `/PatientType?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<PatienttypeModel>(url);
  }
  getPatienttype(id: string): Promise<PatienttypeModel> {
    let url = `/PatientType/${id}`;
    return super.get<PatienttypeModel>(url);
  }

  remove(id: string) {
    var path = `/PatientType/${id}`;
    return this.delete(path, null);
  }
  update(entity: PatienttypeModel): Promise<void> {
    var path = `/PatientType/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: PatienttypeModel): Promise<void> {
    var path = `/PatientType/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/patienttypes", filter, selector, skipDeleted);
  }

}
