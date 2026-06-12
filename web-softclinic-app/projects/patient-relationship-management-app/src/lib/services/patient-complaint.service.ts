import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';

export interface PatientComplaintModel {
  id?: string;
  name?: string;
  code?: string;
  complaintStatus?: string;
  patientId?: string;
  uhid?: string;
  mrn?: string;
  visitId?: string;
  appointmentId?: string;
  encounterId?: string;
  admissionId?: string;
  complaintAt?: string;
  complaintSource?: string;
  categoryId?: string;
  subcategoryId?: string;
  priority?: string;
  departmentId?: string;
  assignedUserId?: string;
  description?: string;
  resolutionSummary?: string;
  rootCause?: string;
  slaDueAt?: string;
  escalationLevel?: number;
  closedAt?: string;
  closedBy?: string;
  reopenReason?: string;
  history?: any[];
  investigationNotes?: any[];
  resolutionActions?: any[];
  attachments?: any[];
}

@Injectable({ providedIn: 'root' })
export class PatientComplaintService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  list(
    filter: Filter,
    params?: {
      fromDate?: string;
      toDate?: string;
      complaintStatus?: string;
      categoryId?: string;
      subcategoryId?: string;
      departmentId?: string;
      priority?: string;
      assignedUserId?: string;
      escalatedOnly?: boolean;
      slaBreachedOnly?: boolean;
      patientSearch?: string;
      codeSearch?: string;
      uhid?: string;
      facilityId?: string;
    }
  ): Promise<HttpResponse<PatientComplaintModel[]>> {
    let url = `/patientcomplaint?${filter.getQueryString()}`;
    const p = params || {};
    if (p.fromDate) url += `&fromDate=${encodeURIComponent(p.fromDate)}`;
    if (p.toDate) url += `&toDate=${encodeURIComponent(p.toDate)}`;
    if (p.complaintStatus) url += `&complaintStatus=${encodeURIComponent(p.complaintStatus)}`;
    if (p.categoryId) url += `&categoryId=${encodeURIComponent(p.categoryId)}`;
    if (p.subcategoryId) url += `&subcategoryId=${encodeURIComponent(p.subcategoryId)}`;
    if (p.departmentId) url += `&departmentId=${encodeURIComponent(p.departmentId)}`;
    if (p.priority) url += `&priority=${encodeURIComponent(p.priority)}`;
    if (p.assignedUserId) url += `&assignedUserId=${encodeURIComponent(p.assignedUserId)}`;
    if (p.escalatedOnly === true) url += `&escalatedOnly=true`;
    if (p.slaBreachedOnly === true) url += `&slaBreachedOnly=true`;
    if (p.patientSearch) url += `&patientSearch=${encodeURIComponent(p.patientSearch)}`;
    if (p.codeSearch) url += `&codeSearch=${encodeURIComponent(p.codeSearch)}`;
    if (p.uhid) url += `&uhid=${encodeURIComponent(p.uhid)}`;
    if (p.facilityId) url += `&facilityId=${encodeURIComponent(p.facilityId)}`;
    return super.getResponse<PatientComplaintModel[]>(url);
  }

  getById(id: string): Promise<PatientComplaintModel> {
    return super.get<PatientComplaintModel>(`/patientcomplaint/${id}`);
  }

  register(payload: PatientComplaintModel): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>('/patientcomplaint', payload);
  }

  update(id: string, payload: PatientComplaintModel): Promise<void> {
    return super.put(`/patientcomplaint/${id}`, payload);
  }

  categorize(id: string, categoryId: string, subcategoryId: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/categorize`, { categoryId, subcategoryId });
  }

  assign(id: string, departmentId: string | null, assignedUserId: string | null): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/assign`, { departmentId, assignedUserId });
  }

  addInvestigationNote(id: string, noteText: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/investigation-notes`, { noteText });
  }

  addResolutionAction(id: string, actionText: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/resolution-actions`, { actionText });
  }

  proposeResolution(id: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/propose-resolution`, {});
  }

  resolve(id: string, resolutionSummary: string, rootCause: string | null): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/resolve`, { resolutionSummary, rootCause });
  }

  close(id: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/close`, {});
  }

  reopen(id: string, reason: string): Promise<PatientComplaintModel> {
    return super.post<PatientComplaintModel>(`/patientcomplaint/${id}/reopen`, { reason });
  }

  metrics(fromDate: string, toDate: string): Promise<any> {
    return super.get<any>(`/patientcomplaint/metrics?fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`);
  }

  nabhReport(fromDate: string, toDate: string): Promise<any> {
    return super.get<any>(`/patientcomplaint/nabh-report?fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`);
  }
}
