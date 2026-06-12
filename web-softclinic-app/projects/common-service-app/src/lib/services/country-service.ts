import { CountryModel } from "../models/country-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class CountryService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getCountrys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CountryModel>> {

    let url = `/countrys?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<CountryModel>(url);
  }
  getCountry(id: string): Promise<CountryModel> {

    let url = `/countrys/${id}`;
    return super.get<CountryModel>(url);
  }
  remove(id: string) {
    var path = `/countrys/${id}`;
    return this.delete(path, null);
  }
  update(entity: CountryModel): Promise<void> {
    var path = `/countrys/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: CountryModel): Promise<void> {
    var path = `/countrys/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/countries", filter, selector, skipDeleted);
  }
}
