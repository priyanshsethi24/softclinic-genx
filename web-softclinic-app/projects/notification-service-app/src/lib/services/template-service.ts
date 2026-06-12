import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { NotificationTemplateModel } from '../models/notification-template-model';
@Injectable()
export class TemplateService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  gettemplates(filter: Filter, selectedId: string = ""): Promise<HttpResponse<NotificationTemplateModel>> {
    let url = `/template?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<NotificationTemplateModel>(url);
  }
  gettemplate(id: string): Promise<NotificationTemplateModel> {
    let url = `/template/${id}`;
    return super.get<NotificationTemplateModel>(url);
  }
  remove(id: string) {
    var path = `/template/${id}`;
    return this.delete(path, null);
  }
  update(entity: NotificationTemplateModel): Promise<void> {
    var path = `/template/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: NotificationTemplateModel): Promise<void> {
    var path = `/template/`;
    return this.post(path, entity);
  }
}
