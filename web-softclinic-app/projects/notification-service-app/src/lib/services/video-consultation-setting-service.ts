import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationRestService } from './base/notification-rest-service';
import { VideoConsultationSettingModel } from '../models/video-consultation-setting-model';
@Injectable()

export class VideoConsultationSettingService extends NotificationRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getvideoconsultations(filter: Filter, selectedId: string = ""): Promise<HttpResponse<VideoConsultationSettingModel>> {
    let url = `/videoconsultation?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<VideoConsultationSettingModel>(url);
  }
  getvideoconsultation(id: string): Promise<VideoConsultationSettingModel> {
    let url = `/videoconsultation/${id}`;
    return super.get<VideoConsultationSettingModel>(url);
  }
  remove(id: string) {
    var path = `/videoconsultation/${id}`;
    return this.delete(path, null);
  }
  update(entity: VideoConsultationSettingModel): Promise<void> {
    var path = `/videoconsultation/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: VideoConsultationSettingModel[]): Promise<void> {
    var path = `/videoconsultation/`;
    return this.post(path, entity);
  }
}
