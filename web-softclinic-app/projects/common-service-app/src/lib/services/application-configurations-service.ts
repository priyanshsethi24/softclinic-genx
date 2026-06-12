import { GeneralApplicationConfigurationModel } from './../models/general-application-configuration-model';
import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ApplicationConfigurationsService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  create(entity: GeneralApplicationConfigurationModel): Promise<void> {
    var path = `/generalApplicationconfiguration/`;
    return this.post(path, entity);
  }

  getApplicationConfigurations(
    id: string
  ): Promise<GeneralApplicationConfigurationModel> {
    let url = `/generalApplicationconfiguration/${id}`;
    return super.get<GeneralApplicationConfigurationModel>(url);
  }
  remove(id: string) {
    var path = `/generalApplicationconfiguration/${id}`;
    return this.delete(path, null);
  }
  update(entity: GeneralApplicationConfigurationModel): Promise<void> {
    var path = `/generalApplicationconfiguration/${entity.id}`;
    return this.put(path, entity);
  }

  getApplication(filter: Filter, selectedId: string = ''): Promise<HttpResponse<GeneralApplicationConfigurationModel>> {
    let url = `/generalApplicationconfiguration?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<GeneralApplicationConfigurationModel>(url);
  }

}
