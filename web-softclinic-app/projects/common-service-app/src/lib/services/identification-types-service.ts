import { IdentificationTypesModel } from "../models/identification-types-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class IdentificationTypesService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getIdentificationTypess(
    filter: Filter, selectedId: string = '', selectedDisplaySequenceId: string = ''
  ): Promise<HttpResponse<IdentificationTypesModel>> {
    let url = `/identificationtypess?selectedId=` + selectedId + `&selectedDisplaySequenceId=` +
      selectedDisplaySequenceId + `&` + filter.getQueryString();
    return super.getResponse<IdentificationTypesModel>(url);
  }
  getIdentificationTypes(id: string): Promise<IdentificationTypesModel> {
    let url = `/identificationtypess/${id}`;
    return super.get<IdentificationTypesModel>(url);
  }
  remove(id: string) {
    var path = `/identificationtypess/${id}`;
    return this.delete(path, null);
  }
  update(entity: IdentificationTypesModel): Promise<void> {
    var path = `/identificationtypess/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: IdentificationTypesModel): Promise<void> {
    var path = `/identificationtypess/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/identificationtypess", filter, selector, skipDeleted);
  }
}
