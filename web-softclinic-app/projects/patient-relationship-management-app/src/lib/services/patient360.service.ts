import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';
import { Patient360Model } from '../models/patient360.model';

@Injectable({ providedIn: 'root' })
export class Patient360Service extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getPatient360(patientId: string): Promise<Patient360Model> {
    return super.get<Patient360Model>(`/patient360/${patientId}`);
  }
}
