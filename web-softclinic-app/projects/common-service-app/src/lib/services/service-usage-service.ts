import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { ServiceUsageModel } from "../models/service-usage-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceUsageService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceusages(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceUsageModel>> {
    let url = `/service-usages?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceUsageModel>(url);
  }
  getServiceusage(id: string): Promise<ServiceUsageModel> {
    let url = `/service-usages/${id}`;
    return super.get<ServiceUsageModel>(url);
  }

  remove(id: string) {
    var path = `/service-usages/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceUsageModel): Promise<void> {
    var path = `/service-usages/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceUsageModel): Promise<void> {
    var path = `/service-usages/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/service-usages", filter, selector, skipDeleted);
  }
}
