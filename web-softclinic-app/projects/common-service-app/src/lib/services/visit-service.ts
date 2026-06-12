import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { VisitModel } from "../models/visit-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class VisitService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getVisits(filter: Filter, selectedId: string = ''): Promise<HttpResponse<VisitModel>> {
    let url = `/visits?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<VisitModel>(url);
  }
  getVisit(id: string): Promise<VisitModel> {
    let url = `/visits/${id}`;
    return super.get<VisitModel>(url);
  }

  remove(id: string) {
    var path = `/visits/${id}`;
    return this.delete(path, null);
  }
  update(entity: VisitModel): Promise<void> {
    var path = `/visits/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: VisitModel): Promise<void> {
    var path = `/visits/`;
    return this.post(path, entity);
  }
}
