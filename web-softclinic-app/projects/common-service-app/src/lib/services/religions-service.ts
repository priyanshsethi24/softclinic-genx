import { ReligionsModel } from "../models/religions-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ReligionsService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getReligionss(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ReligionsModel>> {
    let url =
      `/religions?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ReligionsModel>(url);
  }
  getReligions(id: string): Promise<ReligionsModel> {
    let url = `/religions/${id}`;
    return super.get<ReligionsModel>(url);
  }
  remove(id: string) {
    var path = `/religions/${id}`;
    return this.delete(path, null);
  }
  update(entity: ReligionsModel): Promise<void> {
    var path = `/religions/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ReligionsModel): Promise<void> {
    var path = `/religions/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/religions", filter, selector, skipDeleted);
  }
}
