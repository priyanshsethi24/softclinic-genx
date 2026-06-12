

import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";

import {
  Filter,
  PagedData,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { CommunicationSetting } from 'common-service-app';

@Injectable()
export class CommunicationSettingService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getcommunicationSettings(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<CommunicationSetting>> {
    let url =
      `/communicationsetting?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<CommunicationSetting>(url);
  }
  getcommunicationSetting(id: string): Promise<CommunicationSetting> {
    let url = `/communicationsetting/${id}`;
    return super.get<CommunicationSetting>(url);
  }

  remove(id: string) {
    var path = `/communicationsetting/${id}`;
    return this.delete(path, null);
  }
  update(entity: CommunicationSetting): Promise<void> {
    var path = `/communicationsetting/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: CommunicationSetting): Promise<void> {
    var path = `/communicationsetting/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/communicationsetting", filter, selector, skipDeleted);
  }
}
