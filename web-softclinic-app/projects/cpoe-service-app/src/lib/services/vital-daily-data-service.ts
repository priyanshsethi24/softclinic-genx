import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { VitalDailyDataDTO } from '../models/vital-daily-data-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class VitalDailyDataService extends CpoeRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getVitalDailyData(
    filter: Filter,
    selectedId: string = '',
    patientId: string = '',
    admissionId: string = ''
  ): Promise<HttpResponse<VitalDailyDataDTO[]>> {
    const url =
      `/vitaldailydata?selectedId=` +
      (selectedId || '') +
      `&patientId=` +
      (patientId || '') +
      `&admissionId=` +
      (admissionId || '') +
      `&` +
      filter.getQueryString();
    return super.getResponse<VitalDailyDataDTO[]>(url);
  }

  getById(id: string): Promise<VitalDailyDataDTO> {
    const url = `/vitaldailydata/${id}`;
    return super.get<VitalDailyDataDTO>(url);
  }

  create(entity: VitalDailyDataDTO): Promise<VitalDailyDataDTO> {
    const path = `/vitaldailydata/`;
    return super.post<VitalDailyDataDTO>(path, entity);
  }

  update(id: string, entity: VitalDailyDataDTO): Promise<void> {
    const path = `/vitaldailydata/${id}`;
    return super.put(path, entity);
  }

  remove(id: string): Promise<void> {
    const path = `/vitaldailydata/${id}`;
    return this.delete(path, null);
  }
}

