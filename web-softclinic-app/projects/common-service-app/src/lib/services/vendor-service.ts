import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { VendorModel } from "../models/vendor-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class VendorService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getVendors(filter: Filter, selectedId: string = ''): Promise<HttpResponse<VendorModel>> {
    let url = `/vendors?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<VendorModel>(url);
  }
  getVendor(id: string): Promise<VendorModel> {
    let url = `/vendors/${id}`;
    return super.get<VendorModel>(url);
  }

  remove(id: string) {
    var path = `/vendors/${id}`;
    return this.delete(path, null);
  }
  update(entity: VendorModel): Promise<void> {
    var path = `/vendors/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: VendorModel): Promise<void> {
    var path = `/vendors/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/vendors", filter, selector, skipDeleted);
  }
}
