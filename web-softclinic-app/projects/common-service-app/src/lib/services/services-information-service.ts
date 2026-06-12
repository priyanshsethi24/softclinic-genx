import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { ServicesInformationModel } from "../models/services-information-model";
import { EnvironmentService } from "pck-api";
@Injectable()
export class ServicesInformationService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceInformations(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServicesInformationModel>> {
    let url = `/serviceinformations?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServicesInformationModel>(url);
  }
  getServiceInformation(id: string): Promise<ServicesInformationModel> {
    let url = `/serviceinformations/${id}`;
    return super.get<ServicesInformationModel>(url);
  }
  remove(id: string) {
    var path = `/serviceinformations/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServicesInformationModel): Promise<void> {
    var path = `/serviceinformations/${entity.id}`;
    return this.put(path, entity);
  }
  create(entity: ServicesInformationModel): Promise<void> {
    var path = `/serviceinformations/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/serviceinformations", filter, selector, skipDeleted);
  }
}
