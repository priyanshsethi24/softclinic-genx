import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { ServicePerformingLocationModel } from "../models/service-performing-location-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServicePerformingLocationService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getServicePerformingLocations(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServicePerformingLocationModel>> {
    let url = `/serviceperforminglocations?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServicePerformingLocationModel>(url);
  }
  getServicePerformingLocation(
    id: string
  ): Promise<ServicePerformingLocationModel> {
    let url = `/serviceperforminglocations/${id}`;
    return super.get<ServicePerformingLocationModel>(url);
  }

  remove(id: string) {
    var path = `/serviceperforminglocations/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServicePerformingLocationModel): Promise<void> {
    var path = `/serviceperforminglocations/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServicePerformingLocationModel): Promise<void> {
    var path = `/serviceperforminglocations/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/serviceperforminglocations", filter, selector, skipDeleted);
  }
}
