import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, PagedData, ResourceTranslationService } from "pck-general-components";
import { ServiceRequisitionRestrictionModel } from "../models/service-requisition-restriction-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceRequisitionRestrictionService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceRequisitionRestrictions(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceRequisitionRestrictionModel>> {
    let url = `/servicerequisitionrestrictions?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceRequisitionRestrictionModel>(url);
  }

  getServiceRequisitionRestriction(
    id: string
  ): Promise<ServiceRequisitionRestrictionModel> {
    let url = `/servicerequisitionrestrictions/${id}`;
    return super.get<ServiceRequisitionRestrictionModel>(url);
  }

  remove(id: string) {
    var path = `/servicerequisitionrestrictions/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceRequisitionRestrictionModel): Promise<void> {
    var path = `/servicerequisitionrestrictions/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceRequisitionRestrictionModel): Promise<void> {
    var path = `/servicerequisitionrestrictions/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/servicerequisitionrestrictions", filter, selector, skipDeleted);
  }
}
