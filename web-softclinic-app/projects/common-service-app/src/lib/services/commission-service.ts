import { CommissionModel } from "../models/commission-model";
import { Inject, Injectable } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class CommissionService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getcommissions(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CommissionModel>> {
    let url = `/commissions?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<CommissionModel>(url);
  }
  getCommission(id: string): Promise<CommissionModel> {
    let url = `/commissions/${id}`;
    return super.get<CommissionModel>(url);
  }

  remove(id: string) {
    var path = `/commissions/${id}`;
    return this.delete(path, null);
  }
  update(entity: CommissionModel): Promise<void> {
    var path = `/commissions/${entity.id}`;
    return this.put(path, entity);
  }
  create(entity: CommissionModel): Promise<void> {
    var path = `/commissions/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/commissions", filter, selector, skipDeleted);
  }
}
