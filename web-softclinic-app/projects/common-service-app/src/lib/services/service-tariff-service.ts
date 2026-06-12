import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ServiceTariffModel } from "../models/service-tariff-model";

@Injectable()
export class ServiceTariffService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServicetTariffs(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceTariffModel>> {
    let url = `/servicetariffs?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceTariffModel>(url);
  }
  getServiceTariff(id: string): Promise<ServiceTariffModel> {
    let url = `/servicetariffs/${id}`;
    return super.get<ServiceTariffModel>(url);
  }
  remove(id: string) {
    var path = `/servicetariffs/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceTariffModel): Promise<void> {
    var path = `/servicetariffs/${entity.id}`;
    return this.put(path, entity);
  }
  create(entity: ServiceTariffModel): Promise<void> {
    var path = `/servicetariffs/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/servicetariffs", filter, selector, skipDeleted);
  }
}
