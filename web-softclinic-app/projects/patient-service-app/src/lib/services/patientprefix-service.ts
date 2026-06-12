import { PatientprefixModel } from "../models/patientprefix-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PatientRestService } from "./base/patient-rest-service";
@Injectable()
export class PatientprefixService extends PatientRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPatientprefixs(
    filter: Filter,
    selectedId: string = "",
    selectedTypeId: string = "",
    selectedGenderId: string = "",
  ): Promise<HttpResponse<PatientprefixModel>> {
    let url =
      `/PatientPrefix?selectedId=` + selectedId + `&typeId=` + selectedTypeId + `&genderType=` + selectedGenderId + `&` + filter.getQueryString();
    return super.getResponse<PatientprefixModel>(url);
  }
  getPatientprefix(id: string): Promise<PatientprefixModel> {
    let url = `/PatientPrefix/${id}`;
    return super.get<PatientprefixModel>(url);
  }

  remove(id: string) {
    var path = `/PatientPrefix/${id}`;
    return this.delete(path, null);
  }

  update(entity: PatientprefixModel): Promise<void> {
    var path = `/PatientPrefix/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: PatientprefixModel): Promise<void> {
    var path = `/PatientPrefix/`;
    return this.post(path, entity);
  }


  //TPODO
  // getrelationlist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/relationships?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  getgenderlist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/patientprefix/genderlist`);
  }


  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/patientprefixs", filter, selector, skipDeleted);
  }

  // getpatprefixlist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.patientServiceODataUrl + `/patientprefixs?$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }
}
