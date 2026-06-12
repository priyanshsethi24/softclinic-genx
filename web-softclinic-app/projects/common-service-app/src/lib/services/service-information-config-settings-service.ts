import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";

@Injectable()
export class ServiceInformationConfigSettingsService extends CommonModuleRestService {
  // constructor(
  //   @Inject(HttpClient) http: HttpClient,
  //   @Inject(EnvironmentService) environmentData: EnvironmentService
  // ) {
  //   super(http, environmentData);
  // }
  // getServiceInformationConfigSettings(
  //   filter: Filter
  // ): Promise<HttpResponse<ServiceInformationConfigSettingsModel>> {
  //   let url = `/serviceinformationconfigsettings?` + filter.getQueryString();
  //   return super.getResponse<ServiceInformationConfigSettingsModel>(url);
  // }
  // getServiceInformationConfigSetting(
  //   id: string
  // ): Promise<ServiceInformationConfigSettingsModel> {
  //   let url = `/serviceinformationconfigsettings/${id}`;
  //   return super.get<ServiceInformationConfigSettingsModel>(url);
  // }
  // remove(id: string) {
  //   var path = `/serviceinformationconfigsettings/${id}`;
  //   return this.delete(path, null);
  // }
  // update(entity: ServiceInformationConfigSettingsModel): Promise<void> {
  //   var path = `/serviceinformationconfigsettings/${entity.id}`;
  //   return this.put(path, entity);
  // }
  // create(entity: ServiceInformationConfigSettingsModel): Promise<void> {
  //   var path = `/serviceinformationconfigsettings/`;
  //   return this.post(path, entity);
  // }
}
