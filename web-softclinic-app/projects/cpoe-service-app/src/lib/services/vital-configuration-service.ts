import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { VitalConfigurationDTO } from '../models/vital-configuration-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class VitalConfigurationService extends CpoeRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getVitalConfigurations(
    filter: Filter,
    selectedId: string = '',
    patientId: string = '',
    admissionId: string = ''
  ): Promise<HttpResponse<VitalConfigurationDTO[]>> {
    const url =
      `/vitalconfiguration?selectedId=` +
      (selectedId || '') +
      `&patientId=` +
      (patientId || '') +
      `&admissionId=` +
      (admissionId || '') +
      `&` +
      filter.getQueryString();
    return super.getResponse<VitalConfigurationDTO[]>(url);
  }

  getVitalConfigurationById(id: string): Promise<VitalConfigurationDTO> {
    const url = `/vitalconfiguration/${id}`;
    return super.get<VitalConfigurationDTO>(url);
  }

  create(entity: VitalConfigurationDTO): Promise<VitalConfigurationDTO> {
    const path = `/vitalconfiguration/`;
    return super.post<VitalConfigurationDTO>(path, entity);
  }

  update(id: string, entity: VitalConfigurationDTO): Promise<void> {
    const path = `/vitalconfiguration/${id}`;
    return super.put(path, entity);
  }

  remove(id: string): Promise<void> {
    const path = `/vitalconfiguration/${id}`;
    return this.delete(path, null);
  }
}

