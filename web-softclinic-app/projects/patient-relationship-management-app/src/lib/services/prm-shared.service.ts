import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { prmSeedFacilityOdataResponse } from "./prm-seed-store";

@Injectable({ providedIn: "root" })
export class PrmSharedService extends PublicRestService {
  private environmentData: EnvironmentService;

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
  ) {
    super(http);
    this.environmentData = environmentData;
  }

  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    const flagFromEnv = (this.environmentData as any)?.mockPrm === true;
    const flagFromWindow =
      typeof window !== "undefined" ? (window as any)?.appdata?.mockPrm === true : false;
    const commonOdata = this.environmentData.commonServiceODataUrl;
    // Auto-mock when common OData url missing in demo/UI-only environment.
    const mock = flagFromEnv || flagFromWindow || !commonOdata;
    if (mock) {
      return Promise.resolve(prmSeedFacilityOdataResponse());
    }
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }
}
