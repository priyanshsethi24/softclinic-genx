import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { ServiceModel } from "../models/service-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServicesService extends CommonModuleRestService {
  //Service Type variable 
  ServiceType: string = "";
  AVType: string = "";
  SOVType: boolean = false;
  BloodComponentDisable = false;
  SecurityDipositeDisable = false;
  ServiceDipositeDisable = false;
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServices(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ServiceModel>> {
    let url = `/services?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceModel>(url);
  }
  getService(id: string): Promise<ServiceModel> {
    let url = `/services/${id}`;
    return super.get<ServiceModel>(url);
  }

  remove(id: string) {
    var path = `/services/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceModel): Promise<void> {
    var path = `/services/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceModel): Promise<void> {
    var path = `/services/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/services", filter, selector, skipDeleted);
  }

  fetchOdataservicetypemasters(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/servicetypemasters", filter, selector, skipDeleted);
  }

  getserviceopvisittypelist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/services/getserviceopvisittype`);
  }



  getSOVStatus() {
    if (this.ServiceType != undefined || this.AVType != undefined) {
      if (this.ServiceType.toLowerCase() === 'consultations' && this.AVType.toLowerCase() === 'out patient') {
        this.SOVType = true;
      }
      else { this.SOVType = false; }
    }
    // this.SOVType = false;
  }
}
