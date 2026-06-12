import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, PagedData, ResourceTranslationService } from "pck-general-components";
import { ServiceTerminologyAreaModel } from "../models/service-terminology-area-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceTerminologyAreaService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceTerminologyAreas(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceTerminologyAreaModel>> {
    let url = `/serviceterminologyarea?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceTerminologyAreaModel>(url);
  }
  getServiceTerminologyArea(id: string): Promise<ServiceTerminologyAreaModel> {
    let url = `/serviceterminologyarea/${id}`;
    return super.get<ServiceTerminologyAreaModel>(url);
  }

  remove(id: string) {
    var path = `/serviceterminologyarea/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceTerminologyAreaModel): Promise<void> {
    var path = `/serviceterminologyarea/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceTerminologyAreaModel): Promise<void> {
    var path = `/serviceterminologyarea/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/serviceterminologyareas", filter, selector, skipDeleted);
  }
}
