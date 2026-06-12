import { Inject, Injectable } from "@angular/core";
import { AssetRestService } from "./base/asset-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";

@Injectable({
  providedIn: "root",
})
export class AMCDetailService extends AssetRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAMCDetailsList(
    filter: Filter = new Filter(),
    selectedId: string = "",
    assetId: string = ""
  ): Promise<HttpResponse<any>> {
    const path = `/amcdetails?assetId=${assetId}&selectedId=${selectedId}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }

  saveAMCDetails(payload: any): Promise<HttpResponse<any>> {
    const path = `/amcdetails`;
    return this.post<any>(path, payload);
  }

  updateAMCDetails(id: string, payload: any): Promise<any> {
    const path = this.environmentData.assetServiceUrl + `/amcdetails/${id}`;
    return this.http
      .put(path, payload, { headers: { "X-Skip-Interceptor": "true" } })
      .toPromise();
  }

  getAMCDetailsById(id: string): Promise<any> {
    var path = `/amcdetails/${id}`;
    return super.getResponse<any>(path);
  }
}
