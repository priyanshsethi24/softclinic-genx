import { WardmasterModel } from './../models/wardmaster-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()
export class WardmasterService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getWardMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<WardmasterModel>> {
    let url = `/wardmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<WardmasterModel>(url);
  }

  getWardMaster(id: string): Promise<WardmasterModel> {
    let url = `/wardmaster/${id}`;
    return super.get<WardmasterModel>(url);
  }

  remove(id: string) {
    var path = `/wardmaster/${id}`;
    return this.delete(path, null);
  }

  update(entity: WardmasterModel): Promise<void> {
    var path = `/wardmaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: WardmasterModel): Promise<void> {
    var path = `/wardmaster/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/wardmasters", filter, selector, skipDeleted);
  }
}
