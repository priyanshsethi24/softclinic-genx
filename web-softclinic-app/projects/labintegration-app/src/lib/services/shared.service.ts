import { Injectable, Inject } from '@angular/core';
import { EnvironmentService, PublicRestService } from "pck-api";
import { HttpClient } from "@angular/common/http";
import { from, Observable, of } from 'rxjs';
import { CommonDropdownModel, CustomFilterModel } from 'pck-general-components';

@Injectable({
  providedIn: 'root'
})
export class SharedService extends PublicRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService
  ) {
    super(http);
  }
  getMachineTypeList(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(this.environmentData.labintegrationserviceODataUrl, "/machinetypes", filter, selector, skipDeleted);
  }

  investigationsFetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(this.environmentData.labserviceODataUrl, "/investigations", filter, selector, skipDeleted);
  }

  machineSettingfetchodata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(this.environmentData.labintegrationserviceODataUrl, "/machinesettings", filter, selector, skipDeleted);
  }
  getMachineResultLogfetchodata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(this.environmentData.labintegrationserviceODataUrl, "/machineresultlog", filter, selector, skipDeleted);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(this.environmentData.InventoryServiceODataUrl, "/manufacturervendors", filter, selector, skipDeleted);
  }

}
