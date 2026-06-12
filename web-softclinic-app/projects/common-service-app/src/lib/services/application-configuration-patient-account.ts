import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { ApplicationConfigurationPatientAccountModel } from '../models/application-configuration-patient-account';

@Injectable()
export class ApplicationConfigurationPatientAccountService extends CommonModuleRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getApplicationConfiguration(id: string): Promise<ApplicationConfigurationPatientAccountModel> {
    let url = `/patientaccountconfiguration/${id}`;
    return super.get<ApplicationConfigurationPatientAccountModel>(url);
  }


  update(entity: ApplicationConfigurationPatientAccountModel): Promise<void> {
    var path = `/patientaccountconfiguration/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ApplicationConfigurationPatientAccountModel): Promise<void> {
    var path = `/patientaccountconfiguration/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/patientaccountconfiguration", filter, selector, skipDeleted);
  }

}
