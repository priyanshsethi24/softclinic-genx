import { RejectioncommentsModel } from '../models/rejectioncomments-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()
export class RejectioncommentsService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getRejectionComments(filter: Filter, selectedId: string = ' ', selectedWardId: string = ''): Promise<HttpResponse<RejectioncommentsModel>> {
    let url = `/rejectioncomments?selectedId=` + selectedId + `&selectedWardId=` +
      selectedWardId + `&` + filter.getQueryString();
    return super.getResponse<RejectioncommentsModel>(url);
  }

  getRejectionComment(id: string): Promise<RejectioncommentsModel> {
    let url = `/rejectioncomments/${id}`;
    return super.get<RejectioncommentsModel>(url);
  }

  remove(id: string) {
    var path = `/rejectioncomments/${id}`;
    return this.delete(path, null);
  }

  update(entity: RejectioncommentsModel): Promise<void> {
    var path = `/rejectioncomments/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: RejectioncommentsModel): Promise<void> {
    var path = `/rejectioncomments/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/rejectioncomments", filter, selector, skipDeleted);
  }
}
