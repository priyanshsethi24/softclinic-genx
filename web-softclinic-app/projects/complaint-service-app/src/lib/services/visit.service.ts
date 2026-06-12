import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { MaintenanceManagementRestService } from './base/maintenance-management-rest.service';

@Injectable({
  providedIn: 'root'
})
export class VisitService extends MaintenanceManagementRestService {
  constructor(
    http: HttpClient,
    environmentData: EnvironmentService,
    translationService: ResourceTranslationService,
  ) {
    super(http, environmentData, translationService);
  }

  getAllComplaintAssignment(
    filter: Filter,
    technicianId?: string,
    fromDate?: any,
    toDate?: any,
    assignmentStatusId?: string,
  ): Promise<HttpResponse<any>> {
    let url = `/ComplaintAssignment?technicianId=${technicianId || ''}&fromDate=${fromDate || ''}&toDate=${toDate || ''}&assignmentStatusId=${assignmentStatusId || ''}&${filter.getQueryString()}`;
    return this.getResponse(url);
  }

  getAllVisitDetails(
    filter: Filter,
    technicianId?: string,
    fromDate?: any,
    toDate?: any,
    assignmentStatusId?: string,
  ): Promise<HttpResponse<any>> {
    let url = `/VisitDetails?technicianId=${technicianId || ''}&fromDate=${fromDate || ''}&toDate=${toDate || ''}&assignmentStatusId=${assignmentStatusId || ''}&${filter.getQueryString()}`;
    return this.getResponse(url);
  }
  // http://localhost:16053/maintenancemanagement/api/VisitDetails?page=1&perPage=5


  createVisitDeatil(payload: any): Promise<void> {
    return this.post(`/VisitDetails`, payload);
  }

  getVisitDeatilById(id): Promise<any> {
    return super.getResponse(`/VisitDetails/${id}`);
  }

  updateVisitDetail(payload: any, visitDetailId: any): Promise<void> {
    return this.put(`/VisitDetails/${visitDetailId}`, payload);
  }
}
