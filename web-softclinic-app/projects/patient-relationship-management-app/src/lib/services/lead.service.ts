import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';
import { LeadModel, LeadFollowUpModel, LeadMetricsModel } from '../models/lead.model';

@Injectable({ providedIn: 'root' })
export class LeadService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getLeads(
    filter: Filter,
    options?: { selectedId?: string; leadSource?: string; leadStage?: string; priority?: string; assignedTo?: string; fromDate?: string; toDate?: string }
  ) {
    let url = `/lead?${filter.getQueryString()}`;
    if (options?.selectedId) url += `&selectedId=${options.selectedId}`;
    if (options?.leadSource) url += `&leadSource=${encodeURIComponent(options.leadSource)}`;
    if (options?.leadStage) url += `&leadStage=${encodeURIComponent(options.leadStage)}`;
    if (options?.priority) url += `&priority=${encodeURIComponent(options.priority)}`;
    if (options?.assignedTo) url += `&assignedTo=${encodeURIComponent(options.assignedTo)}`;
    if (options?.fromDate) url += `&fromDate=${encodeURIComponent(options.fromDate)}`;
    if (options?.toDate) url += `&toDate=${encodeURIComponent(options.toDate)}`;
    return super.getResponse<LeadModel[]>(url);
  }

  getLeadById(id: string): Promise<LeadModel> {
    return super.get<LeadModel>(`/lead/${id}`);
  }

  getMetrics(fromDate?: string, toDate?: string): Promise<LeadMetricsModel> {
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${encodeURIComponent(fromDate)}`);
    if (toDate) params.push(`toDate=${encodeURIComponent(toDate)}`);
    const url = `/lead/metrics${params.length ? '?' + params.join('&') : ''}`;
    return super.get<LeadMetricsModel>(url);
  }

  createLead(entity: LeadModel): Promise<LeadModel> {
    return super.post<LeadModel>('/lead', entity);
  }

  updateLead(id: string, entity: LeadModel): Promise<void> {
    return super.put(`/lead/${id}`, entity);
  }

  assignLead(id: string, assignedTo: string): Promise<LeadModel> {
    return super.post<LeadModel>(`/lead/${id}/assign`, { assignedTo });
  }

  addFollowUp(id: string, followUp: { followUpType: string; followUpAt: string; notes?: string; outcome?: string; nextAction?: string }): Promise<LeadFollowUpModel> {
    return super.post<LeadFollowUpModel>(`/lead/${id}/follow-up`, followUp);
  }

  convertLead(id: string, patientId: string): Promise<LeadModel> {
    return super.post<LeadModel>(`/lead/${id}/convert`, { patientId });
  }

  markLost(id: string, reason: string): Promise<LeadModel> {
    return super.post<LeadModel>(`/lead/${id}/lost`, { reason });
  }

  deleteLead(id: string): Promise<void> {
    return super.delete(`/lead/${id}`, null);
  }
}
