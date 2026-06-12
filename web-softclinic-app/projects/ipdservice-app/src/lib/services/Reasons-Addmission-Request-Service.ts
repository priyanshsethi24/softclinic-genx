import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ReasonsAddmissionRequestModel } from '../models/ReasonsA-ddmission-Request-Model';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()
export class ReasonsAddmissionRequestService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getReasonsAddmissionRequests(filter: Filter, selectedId: string = ' ', selectedWardId: string = ''): Promise<HttpResponse<ReasonsAddmissionRequestModel>> {
    let url = `/reasonsaddmissionrequest?selectedId=` + selectedId + `&selectedWardId=` +
      selectedWardId + `&` + filter.getQueryString();
    return super.getResponse<ReasonsAddmissionRequestModel>(url);
  }

  getReasonsAddmissionRequest(id: string): Promise<ReasonsAddmissionRequestModel> {
    let url = `/reasonsaddmissionrequest/${id}`;
    return super.get<ReasonsAddmissionRequestModel>(url);
  }

  remove(id: string) {
    var path = `/reasonsaddmissionrequest/${id}`;
    return this.delete(path, null);
  }

  update(entity: ReasonsAddmissionRequestModel): Promise<void> {
    var path = `/reasonsaddmissionrequest/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ReasonsAddmissionRequestModel): Promise<void> {
    var path = `/reasonsaddmissionrequest/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/reasonsaddmissionrequests", filter, selector, skipDeleted);
  }
}
