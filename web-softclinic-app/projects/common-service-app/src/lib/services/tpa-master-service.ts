import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { TpaMasterModel } from "../models/tpa-master-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class TpaMasterService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getTpamasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TpaMasterModel>> {
    let url = `/tpamasters?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<TpaMasterModel>(url);
  }
  getTpamaster(id: string): Promise<TpaMasterModel> {
    let url = `/tpamasters/${id}`;
    return super.get<TpaMasterModel>(url);
  }


  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/tpamasters", filter, selector, skipDeleted);
  }


  remove(id: string) {
    var path = `/tpamasters/${id}`;
    return this.delete(path, null);
  }
  update(entity: TpaMasterModel): Promise<void> {
    var path = `/tpamasters/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: TpaMasterModel): Promise<void> {
    var path = `/tpamasters/`;
    return this.post(path, entity);
  }
}
