import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { TemplateSettingModel } from '../models/template-setting-model';
@Injectable()
export class TemplateSettingService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  gettemplatesettings(filter: Filter, selectedId: string = ""): Promise<HttpResponse<TemplateSettingModel>> {
    let url = `/templatesetting?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<TemplateSettingModel>(url);
  }
  gettemplatesetting(id: string): Promise<TemplateSettingModel> {
    let url = `/templatesetting/${id}`;
    return super.get<TemplateSettingModel>(url);
  }
  remove(id: string) {
    var path = `/templatesetting/${id}`;
    return this.delete(path, null);
  }
  update(entity: TemplateSettingModel): Promise<void> {
    var path = `/templatesetting/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: TemplateSettingModel): Promise<void> {
    var path = `/templatesetting/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/templates", filter, selector, skipDeleted);
  }
}
