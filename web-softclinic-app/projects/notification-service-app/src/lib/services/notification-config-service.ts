import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { NotificationConfigurationModel } from '../models/notification-configuration-model';

@Injectable()
export class NotificationConfigService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getnotification(): Promise<NotificationConfigurationModel> {
    let url = `/notificationconfig/`;
    return super.get<NotificationConfigurationModel>(url);
  }
  create(entity: NotificationConfigurationModel): Promise<void> {
    var path = `/notificationconfig/`;
    return this.post(path, entity);
  }
}
