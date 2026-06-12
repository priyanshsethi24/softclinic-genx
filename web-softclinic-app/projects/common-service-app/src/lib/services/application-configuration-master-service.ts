import { ApplicationConfigurationMasterModel } from "../models/application-configuration-master-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import {
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { BehaviorSubject } from "rxjs";

@Injectable()
export class ApplicationConfigurationMasterService extends CommonModuleRestService {
  colorsCode = new BehaviorSubject(null);

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getoutpatientconfiguration(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ApplicationConfigurationMasterModel>> {
    let url =
      `/outpatientconfiguration?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ApplicationConfigurationMasterModel>(url);
  }

  getApplicationConfiguration(
    id: string
  ): Promise<ApplicationConfigurationMasterModel> {
    let url = `/outpatientconfiguration/${id}`;
    return super.get<ApplicationConfigurationMasterModel>(url);
  }

  remove(id: string) {
    var path = `/outpatientconfiguration/${id}`;
    return this.delete(path, null);
  }
  update(entity: ApplicationConfigurationMasterModel): Promise<void> {
    var path = `/outpatientconfiguration/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ApplicationConfigurationMasterModel): Promise<void> {
    var path = `/outpatientconfiguration/`;
    return this.post(path, entity);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      "/outpatientconfigurations",
      filter,
      selector,
      skipDeleted
    );
  }
}
