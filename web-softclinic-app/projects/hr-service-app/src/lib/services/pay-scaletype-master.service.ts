import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { PayScaletypeMaster } from '../models/pay-scaletype-master';

@Injectable()
export class PayScaletypeMasterService extends HrRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPayScaletypemaster(filter: Filter, selectedId: string = ''): Promise<HttpResponse<PayScaletypeMaster>> {
    let url = `/PayScaletypeMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<PayScaletypeMaster>(url);
  }

  getPayScaletypemasterById(id: string): Promise<PayScaletypeMaster> {
    let url = `/PayScaletypeMaster/${id}`;
    return super.get<PayScaletypeMaster>(url);
  }

  update(entity: PayScaletypeMaster): Promise<void> {
    var path = `/PayScaletypeMaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: PayScaletypeMaster): Promise<void> {
    var path = `/PayScaletypeMaster/`;
    return this.post(path, entity);
  }

}
