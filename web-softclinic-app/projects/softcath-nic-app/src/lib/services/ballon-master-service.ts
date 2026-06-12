import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel, ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { SoftcathNicRestService } from './base/softcath-nic-rest-service';
import { BallonMasterModel } from '../models/ballon-master-model';
@Injectable()
export class BallonMasterService extends SoftcathNicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getBallonMasters(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<BallonMasterModel>> {
    let url =
      `/BallonMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<BallonMasterModel>(url);
  }
  getBallonMaster(
    id: string
  ): Promise<BallonMasterModel> {
    let url = `/BallonMaster/${id}`;
    return super.get<BallonMasterModel>(url);
  }
  remove(id: string) {
    var path = `/BallonMaster/${id}`;
    return this.delete(path, null);
  }
  update(entity: BallonMasterModel): Promise<void> {
    var path = `/BallonMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: BallonMasterModel): Promise<void> {
    var path = `/BallonMaster/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/BallonMaster", filter, selector, skipDeleted);
  }
}
