import { Inject, Injectable } from "@angular/core";
import { AssetRestService } from "./base/asset-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";

@Injectable({
  providedIn: "root",
})
export class AssetFinancialTransactionService extends AssetRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAssetFinancialTransactionList(
    filter: Filter = new Filter(),
    selectedId: string = "",
    assetId = ""
  ): Promise<HttpResponse<any>> {
    const path = `/assetfinancialtransaction?selectedId=${selectedId}&assetId=${assetId}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }

  createAssetFinancialTransaction(payload: any): Promise<HttpResponse<any>> {
    const path = `/assetfinancialtransaction`;
    return this.post<any>(path, payload);
  }

  updateAssetFinancialTransaction(id: string, payload: any): Promise<any> {
    const path =
      this.environmentData.assetServiceUrl + `/assetfinancialtransaction/${id}`;
    return this.http
      .put(path, payload, { headers: { "X-Skip-Interceptor": "true" } })
      .toPromise();
  }

  getAssetFinancialTransactionById(id: string): Promise<any> {
    var path = `/assetfinancialtransaction/${id}`;
    return super.getResponse<any>(path);
  }
}
