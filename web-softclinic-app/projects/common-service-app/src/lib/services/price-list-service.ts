import { PriceListModel } from "../models/price-list-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, PagedData, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
// import { Filter, PagedData } from "pck-api";

@Injectable()
export class PriceListService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPriceLists(filter: Filter, selectedId: string = ''): Promise<HttpResponse<PriceListModel>> {
    let url = `/pricelist?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<PriceListModel>(url);
  }
  getPricelist(id: string): Promise<PriceListModel> {
    let url = `/pricelist/${id}`;
    return super.get<PriceListModel>(url);
  }

  remove(id: string) {
    var path = `/pricelist/${id}`;
    return this.delete(path, null);
  }
  update(entity: PriceListModel): Promise<void> {
    var path = `/pricelist/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: PriceListModel): Promise<void> {
    var path = `/pricelist/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/pricelists", filter, selector, skipDeleted);
  }
}
