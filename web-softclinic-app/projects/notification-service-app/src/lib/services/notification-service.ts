import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { jsonModel, NotificationModel } from '../models/notification-model';
import { Subject } from 'rxjs';
@Injectable()
export class NotificationService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getnotification(): Promise<jsonModel[]> {
    let url = `/notification/`;
    return super.get<jsonModel[]>(url);
  }
  create(entity: jsonModel[]): Promise<void> {
    var path = `/notification/`;
    return this.post(path, entity);
  }
  getSmtpConfi(): Promise<any> {
    let url = `/notification/getsmtpconfig`;
    return super.get<any>(url);
  }
  // getproviderlist(): Promise<CommonDropdownModel[]> {
  //   return super.get<CommonDropdownModel[]>(`${/notification/}providertypelist`);
  // }
}
