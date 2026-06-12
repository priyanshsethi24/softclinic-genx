import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { MaintenanceManagementRestService } from './base/maintenance-management-rest.service';
import { EnvironmentService } from 'pck-api';

@Injectable({
  providedIn: 'root'
})
export class ComplaintService extends MaintenanceManagementRestService {

  constructor(
    http: HttpClient,
    environmentData: EnvironmentService,
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAllComplaints(filter: Filter, assetId?: string): Promise<HttpResponse<any>> {
    let url = `/complaint`;
    if (assetId) {
      url += `?assetId=${assetId}`;
    }
    return this.getResponse(url);
  }

  createComplaint(payload: any): Promise<any> {
    return this.post('/complaint', payload);
  }
}
