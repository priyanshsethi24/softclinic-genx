import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { DoctorwiseTarrifModel } from '../models/doctor-wise-tarrif-model';

@Injectable()
export class DoctorwiseTarrifService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getServicePerformingLocations(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<DoctorwiseTarrifModel>> {
    let url = `/serviceperforminglocations?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<DoctorwiseTarrifModel>(url);
  }
  getServicePerformingLocation(
    id: string
  ): Promise<DoctorwiseTarrifModel> {
    let url = `/doctorwisetarrifs/${id}`;
    return super.get<DoctorwiseTarrifModel>(url);
  }

  remove(id: string) {
    var path = `/doctorwisetarrifs/${id}`;
    return this.delete(path, null);
  }
  update(entity: DoctorwiseTarrifModel): Promise<void> {
    var path = `/doctorwisetarrifs/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: DoctorwiseTarrifModel): Promise<void> {
    var path = `/doctorwisetarrifs/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/doctorwisetarrifs", filter, selector, skipDeleted);
  }
}
