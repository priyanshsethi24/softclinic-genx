import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel, ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { StandMasterModel } from '../models/stand-master-model';
import { SoftcathNicRestService } from './base/softcath-nic-rest-service';
@Injectable()
export class StandMasterService extends SoftcathNicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getStandMasters(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<StandMasterModel>> {
    let url =
      `/StentMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<StandMasterModel>(url);
  }
  getStandMaster(
    id: string
  ): Promise<StandMasterModel> {
    let url = `/StentMaster/${id}`;
    return super.get<StandMasterModel>(url);
  }
  remove(id: string) {
    var path = `/StentMaster/${id}`;
    return this.delete(path, null);
  }
  update(entity: StandMasterModel): Promise<void> {
    var path = `/StentMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: StandMasterModel): Promise<void> {
    var path = `/StentMaster/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/StentMaster", filter, selector, skipDeleted);
  }
}
