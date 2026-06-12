import { BedmasterModel } from '../models/bedmaster-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()

export class BedmasterService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getBedmasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BedmasterModel>> {
    let url = `/bedslist?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<BedmasterModel>(url);
  }

  getBedmaster(id: string): Promise<BedmasterModel> {
    let url = `/bedslist/${id}`;
    return super.get<BedmasterModel>(url);
  }

  remove(id: string) {
    var path = `/bedslist/${id}`;
    return this.delete(path, null);
  }

  update(entity: BedmasterModel): Promise<void> {
    var path = `/bedslist/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: BedmasterModel): Promise<void> {
    var path = `/bedslist/`;
    return this.post(path, entity);

  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetchOdataByPost("/bedslist", filter, selector, skipDeleted);
  }

  getBedListStatus(filter: Filter, selectedBedId: string = ''): Promise<HttpResponse<BedmasterModel>> {
    let url = `/bedMasterStatus?selectedBedId=` + selectedBedId + `&` + filter.getQueryString();
    return super.getResponse<BedmasterModel>(url);
  }
}