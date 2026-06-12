import { CityModel } from "../models/city-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import {
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class CityService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getCitys(
    filter: Filter,
    selectedId: string = "",
    countryId: string = "",
    stateId: string = "",
    districtId: string = ""
  ): Promise<HttpResponse<CityModel>> {
    let url =
      `/citys?selectedId=` +
      selectedId +
      `&countryId=` +
      countryId +
      `&stateId=` +
      stateId +
      `&districtId=` +
      districtId +
      `&` +
      filter.getQueryString();
    return super.getResponse<CityModel>(url);
  }
  getCity(id: string): Promise<CityModel> {
    let url = `/citys/${id}`;
    return super.get<CityModel>(url);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/cities", filter, selector, skipDeleted);
  }

  remove(id: string) {
    var path = `/citys/${id}`;
    return this.delete(path, null);
  }
  update(entity: CityModel): Promise<void> {
    var path = `/citys/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: CityModel): Promise<void> {
    var path = `/citys/`;
    return this.post(path, entity);
  }

}
