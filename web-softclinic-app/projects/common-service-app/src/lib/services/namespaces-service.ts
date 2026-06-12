import { NamespacesModel } from "../models/namespaces-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class NamespacesService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getNamespacess(filter: Filter, selectedId: string = '', versionNameId: string, namespaceTypeId: string): Promise<HttpResponse<NamespacesModel>> {
    let url = `/namespacess?selectedId=` + selectedId + `&versionNameId=` + versionNameId + `&namespaceTypeId=` + namespaceTypeId + `&` + filter.getQueryString();
    return super.getResponse<NamespacesModel>(url);
  }
  getNamespaces(id: string): Promise<NamespacesModel> {
    let url = `/namespacess/${id}`;
    return super.get<NamespacesModel>(url);
  }

  remove(id: string) {
    var path = `/namespacess/${id}`;
    return this.delete(path, null);
  }
  update(entity: NamespacesModel): Promise<void> {
    var path = `/namespacess/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: NamespacesModel): Promise<void> {
    var path = `/namespacess/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/namespacess", filter, selector, skipDeleted);
  }
}
