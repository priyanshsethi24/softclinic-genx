import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import {
  Filter,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { WidgettagModel } from '../models/widgettag-model';

@Injectable()
export class widgettagService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }


  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/cities", filter, selector, skipDeleted);
  }

  remove(id: string) {
    var path = `/widgettag/${id}`;
    return this.delete(path, null);
  }
  update(entity: WidgettagModel): Promise<void> {
    var path = `/widgettag/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: WidgettagModel): Promise<void> {
    var path = `/widgettag/`;
    return this.post(path, entity);
  }

  getWidget(filter: Filter, selectedId: string = ''): Promise<HttpResponse<WidgettagModel>> {
    let url = `/widgettag?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<WidgettagModel>(url);
  }

  getByTenantid(tenantid: string): Promise<WidgettagModel> {
    let url = `/widgettag/findbytenant?tenantid=` + tenantid + ``;
    return super.get<WidgettagModel>(url);
  }

}
