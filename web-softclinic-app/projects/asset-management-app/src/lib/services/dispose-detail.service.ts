import { Inject, Injectable } from "@angular/core";
import { AssetRestService } from "./base/asset-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";

@Injectable({
  providedIn: "root",
})
export class DisposeDetailService extends AssetRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAssetdisposalList(
    filter: Filter = new Filter(),
    selectedId: string = "",
    assetId: string = ""
  ): Promise<HttpResponse<any>> {
    const path = `/assetdisposal?assetId=${assetId}&selectedId=${selectedId}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }

  saveAssetDisposal(payload: any): Promise<HttpResponse<any>> {
    const path = `/assetdisposal`;
    return this.post<any>(path, payload);
  }

  updateAssetDisposal(id: string, payload: any): Promise<any> {
    const path = this.environmentData.assetServiceUrl + `/assetdisposal/${id}`;
    return this.http
      .put(path, payload, { headers: { "X-Skip-Interceptor": "true" } })
      .toPromise();
  }

  getAssetDisposal(id: string): Promise<any> {
    var path = `/assetdisposal/${id}`;
    return super.getResponse<any>(path);
  }
}
