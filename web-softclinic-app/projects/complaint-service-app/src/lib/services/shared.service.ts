import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { CommonDropdownModel } from "pck-general-components";
import { EnvironmentService, PublicRestService } from "pck-api";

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
  getItemNameSearch(term: string): Promise<any> {
    return Promise.resolve({ body: [] });
  }

  getAssetNameFilter(filter: string): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.assetServiceUrl}/asset/getassetnamefilter?filter=` + filter;
    return super.getResponse<any>(url);
  }

  getstaticgeneralmasterlistbyids(guids: string[]): Promise<any[]> {
    const url = this.environmentData.assetServiceUrl + `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;
    return super.post<any[]>(url, guids).catch(error => {
      console.error('Error in getstaticgeneralmasterlistbyids:', error);
      return [];
    });
  }

  getStaticgeneralmasterlistbyIds(
    ids: string[]
  ): Promise<CommonDropdownModel[]> {
    const url = this.environmentData.maintenanceManagementServiceUrl + `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;
    return super.post<any[]>(url, ids).catch(error => {
      console.error('Error in getStaticgeneralmasterlistbyIds:', error);
      return [];
    });
  }

  manufacturervendorsOdata(filter: string, selector: string): Promise<any> {
    return Promise.resolve({ value: [] });
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getTechnicianlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=BIOMEDICALENGINEER`;
    return super.get<any>(url);
  }

  getAssetRegistrationById(id: string): Promise<any> {
    var path = `${this.environmentData.assetServiceUrl}/asset/${id}`;
    return super.getResponse<any>(path);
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

  getFacility(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
    return super.get<any>(url);
  }

  getuserpreferences(userid: string): Promise<any> {
    var url = this.environmentData.UserServiceUrl + `/userpreferences/findbymodname?id=` + userid;
    return super.get<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted,
    );
  }

  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted,
    );
  }
  getStatetViseCityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getEmployeesByIds(ids: string[]): Promise<any> {
    const filter = ids.map(id => `id eq '${id}'`).join(' or ');
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      "id,name,displayName",
      true
    );
  }
}
