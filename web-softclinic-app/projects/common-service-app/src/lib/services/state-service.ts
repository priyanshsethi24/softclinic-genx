import { StateModel } from "../models/state-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class StateService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getStates(filter: Filter, selectedId: string = '', selectedCountryId: string = ''): Promise<HttpResponse<StateModel>> {
    let url = `/states?selectedId=` + selectedId + `&selectedCountryId=` +
      selectedCountryId + `&` + filter.getQueryString();
    return super.getResponse<StateModel>(url);
  }
  getState(id: string): Promise<StateModel> {
    let url = `/states/${id}`;
    return super.get<StateModel>(url);
  }
  remove(id: string) {
    var path = `/states/${id}`;
    return this.delete(path, null);
  }
  update(entity: StateModel): Promise<void> {
    var path = `/states/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: StateModel): Promise<void> {
    var path = `/states/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/states", filter, selector, skipDeleted);
  }

  // getStateList(
  //   responseField: string = "",
  //   fieldName: string = "",
  //   fieldValue: string = ""
  // ): Promise<any> {
  //   // var filterModel = new CustomFilterModel(responseField, true);
  //   // filterModel.addItem(fieldName, fieldValue);
  //   let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=CountryID eq  ` + fieldValue + `&$select=Name,Id`;
  //   return super.get<CommonDropdownModel[]>(url);
  //   // var filterModel = new CustomFilterModel(responseField, true);
  //   // filterModel.addItem(fieldName, fieldValue);
  //   // let url = this.environmentData.commonServiceODataUrl + `/states?$Filter=CountryID eq  ` + fieldValue + `&$select=Name,Id`;
  //   // return super.get<CommonDropdownModel[]>(url);
  // }
}
