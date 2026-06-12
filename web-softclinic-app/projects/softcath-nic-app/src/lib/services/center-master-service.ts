import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel, ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { SoftcathNicRestService } from './base/softcath-nic-rest-service';
import { CenterMasterModel } from '../models/center-master-model';
@Injectable()
export class CenterMasterService extends SoftcathNicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getCenterMasters(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<CenterMasterModel>> {
    let url =
      `/CenterMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<CenterMasterModel>(url);
  }
  getCenterMaster(
    id: string
  ): Promise<CenterMasterModel> {
    let url = `/CenterMaster/${id}`;
    return super.get<CenterMasterModel>(url);
  }
  remove(id: string) {
    var path = `/CenterMaster/${id}`;
    return this.delete(path, null);
  }
  update(entity: CenterMasterModel): Promise<void> {
    var path = `/CenterMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: CenterMasterModel): Promise<void> {
    var path = `/CenterMaster/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/CenterMaster", filter, selector, skipDeleted);
  }

  getCountryList(): Promise<CommonDropdownModel[]> {
    let url = `/CenterMaster/getcountrylist`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getStateList(): Promise<CommonDropdownModel[]> {
    let url = `/CenterMaster/getstatelist`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getCityList(): Promise<CommonDropdownModel[]> {
    let url = `/CenterMaster/getcitylist`;
    return super.get<CommonDropdownModel[]>(url);
  }
}
