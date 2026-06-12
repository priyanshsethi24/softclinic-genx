import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";
import { Filter } from "pck-general-components";
import { VehicleRegistrationModel } from "../models/vehicle-registration.model";
import { LocationModel } from "../models/location-model";
import { VendorRegistrationModel } from "../models/vendor-registration.model";

@Injectable({
  providedIn: "root",
})
export class VehicleService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  getdivisionlist(
    filter: Filter = new Filter(),
    selectedId: string = ""
  ): Promise<HttpResponse<VehicleRegistrationModel>> {
    filter.perPage = 100000;
    let url =
      `${this.environmentData.assetServiceUrl}/divisionmaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<VehicleRegistrationModel>(url);
  }

  getdepartmentlist(
    filter: Filter = new Filter(),
    selectedId: string = ""
  ): Promise<HttpResponse<any>> {
    filter.perPage = 100000;
    let url =
      `${this.environmentData.assetServiceUrl}/MstDepartment?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  // getLocations(
  //   filter: Filter,
  //   selectedId: string = "",
  //   selectedTypeId: string = ""
  // ): Promise<HttpResponse<LocationModel>> {
  //   let url =
  //     `${this.environmentData.vehicleserviceUrl}/locations?selectedId=` +
  //     selectedId +
  //     `&selectedTypeId=` +
  //     selectedTypeId +
  //     `&` +
  //     filter.getQueryString();
  //   return super.getResponse<LocationModel>(url);
  // }

  getLocations(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.assetServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getallmasterstatictypelist(
    filter: Filter = new Filter(),
    selectedId: string = ""
  ): Promise<HttpResponse<VehicleRegistrationModel>> {
    filter.perPage = 100000;
    let url =
      `${this.environmentData.assetServiceUrl}/staticgeneralmaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<VehicleRegistrationModel>(url);
  }

  getAllVendors(
    filter: Filter,
    selectedId: string = "",
    vendorType: string = "",
    search: string = "",
    startDate: string = "",
    endDate: string = "",
    selectedStatus: string = ""
  ): Promise<HttpResponse<VendorRegistrationModel>> {
    filter.perPage = 10000;
    let url =
      this.environmentData.assetServiceUrl +
      `/vendor?selectedId=` +
      selectedId +
      `&search=` +
      search +
      `&` +
      `&vendorType=` +
      vendorType +
      `&startDate=` +
      startDate +
      `&endDate=` +
      endDate +
      `&selectedStatus=` +
      selectedStatus +
      `&` +
      filter.getQueryString();
    return super.getResponse<VendorRegistrationModel>(url);
  }

  userListDistinct(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.assetServiceUrl +
      "/users/getuserdetailsbasedonids";
    return super.post<any>(url, userIds.toString());
  }

  getCountryList(filter: Filter, selectedId: string = ""): Promise<any> {
    filter.perPage = 10000;
    var url =
      this.environmentData.assetServiceUrl +
      `/countrys?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.get<any>(url);
  }

  // getCountryList(
  //   filter: string,
  //   selector: string,
  //   skipDeleted = true
  // ): Promise<any[]> {
  //   return super.FETCH_ODATA(
  //     this.environmentData.vehicleserviceODataUrl,
  //     "/countrys",
  //     filter,
  //     selector,
  //     skipDeleted
  //   );
  // }
}
