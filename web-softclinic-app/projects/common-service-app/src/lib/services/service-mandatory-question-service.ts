import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { ServiceMandatoryQuestionModel } from "../models/service-mandatory-question-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceMandatoryQuestionService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceMandatoryQuestions(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceMandatoryQuestionModel>> {
    let url = `/servicemandatoryquestion?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceMandatoryQuestionModel>(url);
  }
  getServiceMandatoryQuestion(
    id: string
  ): Promise<ServiceMandatoryQuestionModel> {
    let url = `/servicemandatoryquestion/${id}`;
    return super.get<ServiceMandatoryQuestionModel>(url);
  }

  remove(id: string) {
    var path = `/servicemandatoryquestion/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceMandatoryQuestionModel): Promise<void> {
    var path = `/servicemandatoryquestion/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceMandatoryQuestionModel): Promise<void> {
    var path = `/servicemandatoryquestion/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/servicemandatoryquestions", filter, selector, skipDeleted);
  }
}
