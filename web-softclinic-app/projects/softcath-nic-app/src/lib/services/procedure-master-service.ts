import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel, ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { SoftcathNicRestService } from './base/softcath-nic-rest-service';
import { ProcedureMasterModel } from '../models/procedure-master-model';

@Injectable()
export class ProcedureMasterService extends SoftcathNicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getProcedureMasters(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ProcedureMasterModel>> {
    let url =
      `/ProcedureMaster?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ProcedureMasterModel>(url);
  }
  getProcedureMaster(
    id: string
  ): Promise<ProcedureMasterModel> {
    let url = `/ProcedureMaster/${id}`;
    return super.get<ProcedureMasterModel>(url);
  }
  remove(id: string) {
    var path = `/ProcedureMaster/${id}`;
    return this.delete(path, null);
  }
  update(entity: ProcedureMasterModel): Promise<void> {
    var path = `/ProcedureMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ProcedureMasterModel): Promise<void> {
    var path = `/ProcedureMaster/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/ProcedureMaster", filter, selector, skipDeleted);
  }
}
