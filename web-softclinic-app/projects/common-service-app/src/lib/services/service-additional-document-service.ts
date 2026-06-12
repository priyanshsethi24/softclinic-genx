import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { ServiceAdditionalDocumentModel } from "../models/service-additional-document-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceAdditionalDocumentService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceAdditionalDocuments(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceAdditionalDocumentModel>> {
    let url = `/serviceadditionaldocuments?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceAdditionalDocumentModel>(url);
  }
  getServiceAdditionalDocument(
    id: string
  ): Promise<ServiceAdditionalDocumentModel> {
    let url = `/serviceadditionaldocuments/${id}`;
    return super.get<ServiceAdditionalDocumentModel>(url);
  }

  remove(id: string) {
    var path = `/serviceadditionaldocuments/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceAdditionalDocumentModel): Promise<void> {
    var path = `/serviceadditionaldocuments/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceAdditionalDocumentModel): Promise<void> {
    var path = `/serviceadditionaldocuments/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/serviceadditionaldocuments", filter, selector, skipDeleted);
  }
}
