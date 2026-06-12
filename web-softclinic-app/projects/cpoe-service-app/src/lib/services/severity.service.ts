import { HttpClient, HttpResponse } from '@angular/common/http';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { SeverityModel } from '../models/severity-model';
import { Injectable, Inject } from '@angular/core';

@Injectable()
export class SeverityService extends CpoeRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getSeveritys(filter: Filter, selectedId: string = '', severityId: string = ""): Promise<HttpResponse<SeverityModel>> {
    let url = `/severity?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<SeverityModel>(url);
  }

  getSeverity(id: string): Promise<SeverityModel> {
    let url = `/severity/${id}`;
    return super.get<SeverityModel>(url);
  }

  remove(id: string) {
    var path = `/severity/${id}`;
    return this.delete(path, null);
  }

  update(entity: SeverityModel): Promise<void> {
    var path = `/severity/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: SeverityModel): Promise<void> {
    var path = `/severity/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/severitys", filter, selector, skipDeleted);
  }
}
