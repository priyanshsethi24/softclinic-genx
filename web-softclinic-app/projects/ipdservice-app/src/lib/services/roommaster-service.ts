import { RoommasterModel } from './../models/roommaster-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()
export class RoommasterService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getRoomMasters(filter: Filter, selectedId: string = ' ', selectedWardId: string = ''): Promise<HttpResponse<RoommasterModel>> {
    let url = `/roommaster?selectedId=` + selectedId + `&selectedWardId=` +
      selectedWardId + `&` + filter.getQueryString();
    return super.getResponse<RoommasterModel>(url);
  }

  getRoomMaster(id: string): Promise<RoommasterModel> {
    let url = `/roommaster/${id}`;
    return super.get<RoommasterModel>(url);
  }

  remove(id: string) {
    var path = `/roommaster/${id}`;
    return this.delete(path, null);
  }

  update(entity: RoommasterModel): Promise<void> {
    var path = `/roommaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: RoommasterModel): Promise<void> {
    var path = `/roommaster/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/roommasters", filter, selector, skipDeleted);
  }
}
