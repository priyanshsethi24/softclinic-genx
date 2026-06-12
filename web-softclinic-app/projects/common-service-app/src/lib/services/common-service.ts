import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient } from "@angular/common/http";
import { CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";

@Injectable()
export class CommonService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getmaritalstatus(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/commons/getmaritalstatus`);
  }

  getemployeestatus(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/commons/getemployeestatus`);
  }
  getterminologytypes(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/commons/getterminologytypes`);
  }
}
