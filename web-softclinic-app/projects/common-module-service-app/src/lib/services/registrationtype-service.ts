import { PatientRestService } from "./base/patient-rest-service";
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { RegistrationtypeModel } from "../models/registrationtype-model";

@Injectable()
export class RegistrationtypeService extends PatientRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getFilterUrl(): string {
    return (
      `/RegistrationType/getregistrationtyp?name={value}`
    );
  }
  getRegistrationtypes(
    filter: Filter,
    selectedId: string = "", selectedTypeId: string = ""
  ): Promise<HttpResponse<RegistrationtypeModel>> {
    let url = `/RegistrationType?selectedId=` + selectedId + `&regCategory=` + selectedTypeId + `&` + filter.getQueryString();
    return super.getResponse<RegistrationtypeModel>(url);
  }
  getRegistrationtype(id: string): Promise<RegistrationtypeModel> {
    let url = `/RegistrationType/${id}`;
    return super.get<RegistrationtypeModel>(url);
  }

  remove(id: string) {
    var path = `/RegistrationType/${id}`;
    return this.delete(path, null);
  }
  update(entity: RegistrationtypeModel): Promise<void> {
    var path = `/RegistrationType/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: RegistrationtypeModel): Promise<void> {
    var path = `/RegistrationType/`;
    return this.post(path, entity);
  }

  getregcategorylist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(
      `/registrationtype/registrationcat`
    );
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/registrationtypes", filter, selector, skipDeleted);
  }

  //TODO:
  // getregfacilitylist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/facilities? $select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  // getServicelist(): Promise<CommonDropdownModel[]> {
  //   let url = this.environmentData.commonServiceODataUrl + `/services? $select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

}
