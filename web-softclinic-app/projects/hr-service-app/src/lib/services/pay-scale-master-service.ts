import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from './base/hr-rest-service';
import { PayScaleMaster } from '../models/PayScaleMaster';

@Injectable()
export class PayScaleMasterService extends HrRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPayScaleMaster(filter: Filter, selectedId: string = ''): Promise<HttpResponse<PayScaleMaster>> {
    let url = `/PayScaleMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<PayScaleMaster>(url);
  }

  getPayScaleMasterById(id: string): Promise<PayScaleMaster> {
    let url = `/PayScaleMaster/${id}`;
    return super.get<PayScaleMaster>(url);
  }

  update(entity: PayScaleMaster): Promise<void> {
    var path = `/PayScaleMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: PayScaleMaster): Promise<void> {
    var path = `/PayScaleMaster/`;
    return this.post(path, entity);
  }

}
