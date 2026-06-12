import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';

@Injectable({ providedIn: 'root' })
export class SegmentationService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getSegments(filter: Filter): Promise<HttpResponse<any[]>> {
    return super.getResponse<any[]>(`/patientsegment?${filter.getQueryString()}`);
  }

  getSegmentById(id: string): Promise<any> {
    return super.get<any>(`/patientsegment/${id}`);
  }

  createSegment(entity: any): Promise<any> {
    return super.post<any>('/patientsegment', entity);
  }

  updateSegment(id: string, entity: any): Promise<void> {
    return super.put(`/patientsegment/${id}`, entity);
  }

  deleteSegment(id: string): Promise<void> {
    return super.delete(`/patientsegment/${id}`, null);
  }
}
