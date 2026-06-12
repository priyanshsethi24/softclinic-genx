import { Inject, Injectable } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { AssetRestService } from "./base/asset-rest-service";

@Injectable({
  providedIn: 'root',
})
export class AssetRegistrationService extends AssetRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getstaticgeneralmasterlistbyids(ids: string[]): Promise<any> {
    var path = `/staticgeneralmaster/getstaticgeneralmasterlistbyids`;
    return this.post(path, ids);
  }

  assetregistrationcreate(payload): Promise<any> {
    var path = `/asset`;
    return this.post(path, payload);
  }

  getAssetRegistrationList(filter: Filter = new Filter(), selectedId: string = '', startDate: string = '',
    endDate: string = '', statusType: string = '', selectedBranches = 'all', assetId: string = '', assetType: string = '', assetStatus: string = '', company: string = '', department: string = ''): Promise<HttpResponse<any>> {
    const path = `/asset?selectedId=${selectedId}&startDate=${startDate}&endDate=${endDate}&statusType=${statusType}&selectedBranches=${selectedBranches}&assetId=${assetId}&assetType=${assetType}&assetStatus=${assetStatus}&company=${company}&department=${department}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }

  getAssetRegistrationALLDataList(filter): Promise<HttpResponse<any>> {
    const path = `/Asset/AssetList`;
    return super.POST<any>(path, filter);
  }

  getAssetRegistrationById(id: string): Promise<any> {
    var path = `/asset/${id}`;
    return super.getResponse<any>(path);
  }

  assetRegistrationUpdate(id: string, payload): Promise<any> {
    var path = `/asset/${id}`;
    return this.put(path, payload);
  }

  assetSearchByString(searchString: string): Promise<any> {
    var path = `/asset/search?searchTerm=${searchString}`;
    return this.get(path);
  }

  deleteFileById(id): Promise<any> {
    return this.delete(`/filemanager/${id}`, null);
  }
}