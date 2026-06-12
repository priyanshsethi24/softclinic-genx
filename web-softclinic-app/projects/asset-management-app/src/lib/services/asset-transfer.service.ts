import { Inject, Injectable } from "@angular/core";
import { AssetRestService } from "./base/asset-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";

@Injectable({
  providedIn: "root",
})
export class AssetTransferService extends AssetRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAssetTransferList(
    filter: Filter = new Filter(),
    selectedId: string = "",
    assetId: string = ""
  ): Promise<HttpResponse<any>> {
    const path = `/assettransfer?selectedId=${selectedId}&assetId=${assetId}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }

  saveAssetTransfer(payload: any): Promise<HttpResponse<any>> {
    const path = `/assettransfer`;
    return this.post<any>(path, payload);
  }

  getAssetTransferById(id: string): Promise<any> {
    var path = `/assettransfer/${id}`;
    return super.getResponse<any>(path);
  }

  updateAssetTransfer(id: string, payload: any): Promise<any> {
    const path = this.environmentData.assetServiceUrl + `/assettransfer/${id}`;
    return this.http
      .put(path, payload, { headers: { "X-Skip-Interceptor": "true" } })
      .toPromise();
  }
}
