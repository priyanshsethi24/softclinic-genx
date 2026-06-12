import { FeedbackFormModel } from '../models/feedback-form.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { EnvironmentService } from 'pck-api';
import { PrmRestService } from './prm-rest-service';

@Injectable({ providedIn: 'root' })
export class FeedbackFormService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getFeedbackForms(filter: Filter, selectedId: string = ''): Promise<HttpResponse<FeedbackFormModel[]>> {
    const url = `/feedbackform?selectedId=${selectedId}&${filter.getQueryString()}`;
    return super.getResponse<FeedbackFormModel[]>(url);
  }

  getFeedbackForm(id: string): Promise<FeedbackFormModel> {
    return super.get<FeedbackFormModel>(`/feedbackform/${id}`);
  }

  create(entity: FeedbackFormModel): Promise<void> {
    return this.post('/feedbackform', entity);
  }

  update(entity: FeedbackFormModel): Promise<void> {
    return this.put(`/feedbackform/${entity.id}`, entity);
  }

  remove(id: string): Promise<void> {
    return this.delete(`/feedbackform/${id}`, null);
  }
}
