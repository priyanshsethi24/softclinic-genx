import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { StoremasterModel } from '../models/storemaster-model.model';
import { InventoryRestService } from './base/inventory-rest-service';

@Injectable()
export class StoremasterService extends InventoryRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getStoreMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<StoremasterModel>> {
    let url = `/storemaster?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<StoremasterModel>(url);
  }

  getStoreMaster(id: string): Promise<StoremasterModel> {
    let url = `/storemaster/${id}`;
    return super.get<StoremasterModel>(url);
  }

  remove(id: string) {
    var path = `/storemaster/${id}`;
    return this.delete(path, null);
  }

  update(entity: StoremasterModel): Promise<void> {
    var path = `/storemaster/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: StoremasterModel): Promise<void> {
    var path = `/storemaster/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/storemasters", filter, selector, skipDeleted);
  }
}
