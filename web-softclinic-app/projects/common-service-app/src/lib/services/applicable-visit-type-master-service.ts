import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ApplicableVisitTypeMasterModel } from "../models/applicable-visit-type-master-model";
@Injectable()
export class ApplicableVisitTypeMasterService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getApplicableVisitTypeMasters(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ApplicableVisitTypeMasterModel>> {
    let url =
      `/applicablevisittypemasters?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ApplicableVisitTypeMasterModel>(url);
  }
  getApplicableVisitTypeMaster(
    id: string
  ): Promise<ApplicableVisitTypeMasterModel> {
    let url = `/applicablevisittypemasters/${id}`;
    return super.get<ApplicableVisitTypeMasterModel>(url);
  }
  remove(id: string) {
    var path = `/applicablevisittypemasters/${id}`;
    return this.delete(path, null);
  }
  update(entity: ApplicableVisitTypeMasterModel): Promise<void> {
    var path = `/applicablevisittypemasters/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ApplicableVisitTypeMasterModel): Promise<void> {
    var path = `/applicablevisittypemasters/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/applicablevisittypemasters", filter, selector, skipDeleted);
  }
}
