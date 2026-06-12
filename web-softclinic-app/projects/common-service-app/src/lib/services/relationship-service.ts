import { RelationshipModel } from "../models/relationship-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class RelationshipService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getRelationships(filter: Filter, selectedId: string = ''): Promise<HttpResponse<RelationshipModel>> {
    let url = `/relationships?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<RelationshipModel>(url);
  }
  getRelationship(id: string): Promise<RelationshipModel> {
    let url = `/relationships/${id}`;
    return super.get<RelationshipModel>(url);
  }
  remove(id: string) {
    var path = `/relationships/${id}`;
    return this.delete(path, null);
  }
  update(entity: RelationshipModel): Promise<void> {
    var path = `/relationships/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: RelationshipModel): Promise<void> {
    var path = `/relationships/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/relationships", filter, selector, skipDeleted);
  }
}
