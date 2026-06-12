import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';

@Injectable({ providedIn: 'root' })
export class MembershipService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getMembershipPlans(filter: Filter): Promise<HttpResponse<any[]>> {
    return super.getResponse<any[]>(`/membershipplan?${filter.getQueryString()}`);
  }

  getMembershipPlanById(id: string): Promise<any> {
    return super.get<any>(`/membershipplan/${id}`);
  }

  createMembershipPlan(entity: any): Promise<any> {
    return super.post<any>('/membershipplan', entity);
  }

  updateMembershipPlan(id: string, entity: any): Promise<void> {
    return super.put(`/membershipplan/${id}`, entity);
  }

  deleteMembershipPlan(id: string): Promise<void> {
    return super.delete(`/membershipplan/${id}`, null);
  }

  getPatientMemberships(filter: Filter): Promise<HttpResponse<any[]>> {
    return super.getResponse<any[]>(`/patientmembership?${filter.getQueryString()}`);
  }

  enrollPatient(entity: any): Promise<any> {
    return super.post<any>('/patientmembership', entity);
  }

  awardPoints(id: string, points: number, reason: string): Promise<any> {
    return super.post<any>(`/patientmembership/${id}/award-points`, { points, reason });
  }

  redeemPoints(id: string, points: number, reason: string): Promise<any> {
    return super.post<any>(`/patientmembership/${id}/redeem-points`, { points, reason });
  }

  renewMembership(id: string): Promise<any> {
    return super.post<any>(`/patientmembership/${id}/renew`, {});
  }
}
