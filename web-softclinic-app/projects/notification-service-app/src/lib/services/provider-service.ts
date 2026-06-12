import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { jsonModel, ProviderModel } from '../models/provider-model';

@Injectable()
export class ProviderService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getproviders(filter: Filter, selectedId: string = "", typeId: string = ""): Promise<HttpResponse<ProviderModel>> {
    let url = `/provider?selectedId=` + selectedId + `&type=` + typeId + `&` + filter.getQueryString();
    return super.getResponse<ProviderModel>(url);
  }
  getprovider(id: string): Promise<ProviderModel> {
    let url = `/provider/${id}`;
    return super.get<ProviderModel>(url);
  }
  remove(id: string) {
    var path = `/provider/${id}`;
    return this.delete(path, null);
  }
  update(entity: jsonModel): Promise<void> {
    var path = `/provider/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: jsonModel): Promise<void> {
    var path = `/provider/`;
    return this.post(path, entity);
  }
}
