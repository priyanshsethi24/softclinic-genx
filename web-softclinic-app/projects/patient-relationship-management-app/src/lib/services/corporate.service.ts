import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';

@Injectable({ providedIn: 'root' })
export class CorporateService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  // Corporate Clients
  getCorporateClients(filter: Filter): Promise<HttpResponse<any[]>> {
    return super.getResponse<any[]>(`/corporateclient?${filter.getQueryString()}`);
  }

  getCorporateClientById(id: string): Promise<any> {
    return super.get<any>(`/corporateclient/${id}`);
  }

  createCorporateClient(entity: any): Promise<any> {
    return super.post<any>('/corporateclient', entity);
  }

  updateCorporateClient(id: string, entity: any): Promise<void> {
    return super.put(`/corporateclient/${id}`, entity);
  }

  deleteCorporateClient(id: string): Promise<void> {
    return super.delete(`/corporateclient/${id}`, null);
  }

  // Referral Doctors
  getReferralDoctors(filter: Filter): Promise<HttpResponse<any[]>> {
    return super.getResponse<any[]>(`/referraldoctor?${filter.getQueryString()}`);
  }

  getReferralDoctorById(id: string): Promise<any> {
    return super.get<any>(`/referraldoctor/${id}`);
  }

  createReferralDoctor(entity: any): Promise<any> {
    return super.post<any>('/referraldoctor', entity);
  }

  updateReferralDoctor(id: string, entity: any): Promise<void> {
    return super.put(`/referraldoctor/${id}`, entity);
  }

  deleteReferralDoctor(id: string): Promise<void> {
    return super.delete(`/referraldoctor/${id}`, null);
  }
}
