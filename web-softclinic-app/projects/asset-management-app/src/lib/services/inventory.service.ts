import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";

@Injectable({
  providedIn: "root",
})
export class InventoryService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }

  getStaticgeneralmasterlistbyIds(guids: string[]): Promise<any[]> {
    const url =
      this.environmentData.inventoryServiceUrl +
      `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;
    return super.post<any[]>(url, guids);
  }

  getManufacturervendors(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any[]> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/manufacturervendors",
      filter,
      selector,
      skipDeleted
    );
  }

  getpobasedonvendor(vendorId: string): Promise<any> {
    const url =
      this.environmentData.inventoryServiceUrl +
      `/purchaseorder/getpobasedonvendor/` +
      vendorId;
    return super.get<any>(url);
  }

  getcurrencylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted
    );
  }
}
