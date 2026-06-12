import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { UtilityRestService } from './base/utility-rest-service';
import { UtilityModel } from '../models/utility-model';
@Injectable()
export class UtilityService extends UtilityRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getaudithistories(filter: Filter, selectedId: string = '', selectedUserId: string = "", selectedTableId: string = "", selectedHistroyId: string = ""): Promise<HttpResponse<UtilityModel>> {
    let url = `/audithistory?selectedId=` + selectedId + `&selectedUserNameId=` + selectedUserId + `&selectedTableId=` + selectedTableId + `&selectedHistroyId=` + selectedHistroyId + `&` + filter.getQueryString();
    return super.getResponse<UtilityModel>(url);
  }

  getaudithistoriesByDateFilter(filter: Filter, selectedId: string = '', selectedUserId: string = "", selectedTableId: string = "", selectedHistroyId: string = "", fromDate: string = "", toDate: string = "", tenantId: string = ""): Promise<HttpResponse<UtilityModel>> {
    let url = `/audithistory?selectedId=` + selectedId + `&selectedUserNameId=` + selectedUserId + `&selectedTableId=` + selectedTableId + `&selectedHistroyId=` + selectedHistroyId + `&fromDate=` + fromDate + `&toDate=` + toDate + `&tenantId=` + tenantId + `&` + filter.getQueryString();
    return super.getResponse<UtilityModel>(url);
  }

  getaudithistory(
    id: string
  ): Promise<UtilityModel> {
    let url = `/audithistory/${id}`;
    return super.get<UtilityModel>(url);
  }
  remove(id: string) {
    var path = `/audithistory/${id}`;
    return this.delete(path, null);
  }
  update(entity: UtilityModel): Promise<void> {
    var path = `/audithistory/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: UtilityModel): Promise<void> {
    var path = `/audithistory/`;
    return this.post(path, entity);
  }

}
