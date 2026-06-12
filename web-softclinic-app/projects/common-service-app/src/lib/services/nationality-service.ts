import { NationalityModel } from '../models/nationality-model';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class NationalityService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getNationalitys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<NationalityModel>> {

    let url = `/nationalitys?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<NationalityModel>(url);
  }
  getNationality(id: string): Promise<NationalityModel> {

    let url = `/nationalitys/${id}`;
    return super.get<NationalityModel>(url);
  }
  remove(id: string) {
    var path = `/nationalitys/${id}`;
    return this.delete(path, null);
  }
  update(entity: NationalityModel): Promise<void> {
    var path = `/nationalitys/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: NationalityModel): Promise<void> {
    var path = `/nationalitys/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/nationalitys", filter, selector, skipDeleted);
  }
}
