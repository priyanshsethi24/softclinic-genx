import { filter } from "rxjs/operators";
import { Inject, Injectable } from "@angular/core";
import { AssetListModel } from "../models/assetList.model";
import { EnvironmentService, PublicRestService } from "pck-api";
import { HttpClient } from "@angular/common/http";

@Injectable({
  providedIn: "root",
})
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  getStaticgeneralmaster(filter): Promise<any> {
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

  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getLocationLists(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getLocationByDepartmentAndType(departmentid: string, lacationtypeid: string): Promise<any[]> {
    const url =
      this.environmentData.commonServiceUrl +
      `/locations/getspecificareaname?departmentid=${departmentid}&lacationtypeid=${lacationtypeid}`;
    return super.get<any>(url);
  }
  // http://localhost:16005/generalmaster/api/locations/getspecificareaname?departmentid=a0047abf-11b6-4c92-be85-41cb20a14711&lacationtypeid=SPECIFICAREA


  getDepartmentListFacilityId(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted
    );
  }

  locationhierarchy(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locationhierarchy",
      filter,
      selector,
      skipDeleted
    );
  }

  getMaintenanceStaticgeneralmasterlistbyIds(guids: string[]): Promise<any[]> {
    const url =
      this.environmentData.maintenanceManagementServiceUrl +
      `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;
    return super.post<any[]>(url, guids);
  }

  // getManufacturervendor(
  //   filter: string,
  //   selector: string,
  //   skipDeleted = true
  // ): Promise<any> {
  //   return super.FETCH_ODATA(
  //     this.environmentData.InventoryServiceODataUrl,
  //     "/Manufacturervendor",
  //     filter,
  //     selector,
  //     skipDeleted
  //   );
  // }
}
