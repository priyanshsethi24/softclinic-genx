import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";

@Injectable({
  providedIn: "root",
})
export class StaticGeneralMasterService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  getAssetsmanagement(filter?): Promise<any> {
    var path =
      this.environmentData.assetServiceUrl +
      `/staticgeneralmaster?Page=${filter?.Page}&PerPage=${filter?.PerPage}`;
    return this.getResponse(path);
  }

  getstaticgeneralmasterlistbyids(ids: string[]): Promise<any> {
    var path =
      this.environmentData.assetServiceUrl +
      `/staticgeneralmaster/getstaticgeneralmasterlistbyids`;
    return this.post(path, ids);
  }

  staticgeneralmastercreate(payload): Promise<any> {
    var path = this.environmentData.assetServiceUrl + `/staticgeneralmaster`;
    return this.post(path, payload);
  }

  getStaticgeneralmasterById(id: string): Promise<any> {
    var path =
      this.environmentData.assetServiceUrl + `/staticgeneralmaster/${id}`;
    return this.getResponse(path);
  }

  updateStaticgeneralmaster(
    id: string,
    payload
  ): Promise<any> {
    var path =
      this.environmentData.assetServiceUrl + `/staticgeneralmaster/${id}`;
    return this.http.put(path, payload, { headers: { 'X-Skip-Interceptor': 'true' } }).toPromise();
  }
}
