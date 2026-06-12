import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';
import { InteractionModel, InteractionNoteModel } from '../models/interaction.model';

@Injectable({ providedIn: 'root' })
export class InteractionService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getInteractions(
    filter: Filter,
    options?: { selectedId?: string; patientId?: string; channel?: string; interactionType?: string; fromDate?: string; toDate?: string }
  ) {
    let url = `/patientinteraction?${filter.getQueryString()}`;
    if (options?.selectedId) url += `&selectedId=${options.selectedId}`;
    if (options?.patientId) url += `&patientId=${options.patientId}`;
    if (options?.channel) url += `&channel=${encodeURIComponent(options.channel)}`;
    if (options?.interactionType) url += `&interactionType=${encodeURIComponent(options.interactionType)}`;
    if (options?.fromDate) url += `&fromDate=${encodeURIComponent(options.fromDate)}`;
    if (options?.toDate) url += `&toDate=${encodeURIComponent(options.toDate)}`;
    return super.getResponse<InteractionModel[]>(url);
  }

  getInteractionById(id: string): Promise<InteractionModel> {
    return super.get<InteractionModel>(`/patientinteraction/${id}`);
  }

  getByPatientId(patientId: string, fromDate?: string, toDate?: string): Promise<InteractionModel[]> {
    let url = `/patientinteraction/patient/${patientId}`;
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${encodeURIComponent(fromDate)}`);
    if (toDate) params.push(`toDate=${encodeURIComponent(toDate)}`);
    if (params.length) url += `?${params.join('&')}`;
    return super.get<InteractionModel[]>(url);
  }

  createInteraction(entity: InteractionModel): Promise<InteractionModel> {
    return super.post<InteractionModel>('/patientinteraction', entity);
  }

  updateInteraction(id: string, entity: InteractionModel): Promise<void> {
    return super.put(`/patientinteraction/${id}`, entity);
  }

  addNote(interactionId: string, noteText: string): Promise<InteractionNoteModel> {
    return super.post<InteractionNoteModel>(`/patientinteraction/${interactionId}/notes`, { noteText });
  }

  deleteInteraction(id: string): Promise<void> {
    return super.delete(`/patientinteraction/${id}`, null);
  }
}
