import { FacilityModel } from "../models/facility-model";
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
@Injectable()
export class FacilityService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getFacilitys(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<FacilityModel>> {
    let url =
      `/facilitys?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<FacilityModel>(url);
  }

  getFacility(id: string): Promise<FacilityModel> {
    let url = `/facilitys/${id}`;
    return super.get<FacilityModel>(url);
  }

  remove(id: string) {
    var path = `/facilitys/${id}`;
    return this.delete(path, null);
  }
  update(entity: FacilityModel): Promise<void> {
    var path = `/facilitys/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: FacilityModel): Promise<void> {
    var path = `/facilitys/`;
    return this.post(path, entity);
  }

  getspecilitylist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(
      `${/facilityspecilitymasters/}getfacilityspecilitymaster`
    );
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/facilities", filter, selector, skipDeleted);
  }
}
