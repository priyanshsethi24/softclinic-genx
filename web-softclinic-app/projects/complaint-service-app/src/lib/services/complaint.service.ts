import { Injectable } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { MaintenanceManagementRestService } from "./base/maintenance-management-rest.service";
import { EnvironmentService } from "pck-api";

@Injectable({
  providedIn: "root",
})
export class ComplaintService extends MaintenanceManagementRestService {
  constructor(
    http: HttpClient,
    environmentData: EnvironmentService,
    translationService: ResourceTranslationService,
  ) {
    super(http, environmentData, translationService);
  }

  getAllComplaints(
    filter: Filter,
    itemId?: string,
    fromDate?: any,
    toDate?: any,
    assetTypeId?: string,
    status?: string
  ): Promise<HttpResponse<any>> {
    let url = `/complaint?itemId=${itemId || ''}&fromDate=${fromDate || ''}&toDate=${toDate || ''}&assetTypeId=${assetTypeId || ''}&status=${status || ''}&${filter.getQueryString()}`;
    return this.getResponse(url);
  }

  createComplaint(entity: any): Promise<void> {
    return this.post(`/complaint`, entity);
  }

  updateComplaint(id: string, entity: any): Promise<void> {
    return this.put(`/complaint/${id}`, entity);
  }

  getComplaintStatusEnum(): Promise<any> {
    return this.fetch_Enum("ComplaintStatus");
  }

  getSlaStatusEnum(): Promise<any> {
    return this.fetch_Enum("SLAStatus");
  }

  getComplaintCategoryEnum(): Promise<any> {
    return this.fetch_Enum("ComplaintCategory");
  }

  getComplaintById(id): Promise<any> {
    return super.getResponse(`/complaint/${id}`);
  }

  createComplaintAssign(payload: any): Promise<void> {
    return this.post(`/ComplaintAssignment`, payload);
  }

  getComplaintAssignmentById(id): Promise<any> {
    return super.getResponse(`/ComplaintAssignment/${id}`);
  }

  updateComplaintAssign(payload: any, assignId: any): Promise<void> {
    return this.put(`/ComplaintAssignment/${assignId}`, payload);
  }

  deleteFileById(id): Promise<any> {
    return this.delete(`/filemanager/${id}`, null);
  }

  getDashboardData(category?: string, priority?: string, fromDate?: string, toDate?: string): Promise<any> {
    let url = `/complaint/dashboard?`;
    if (category) url += `category=${category}&`;
    if (priority) url += `priority=${priority}&`;
    if (fromDate) url += `fromDate=${fromDate}&`;
    if (toDate) url += `toDate=${toDate}`;
    return this.getResponse(url);
  }

  getComplaintsByStatus(status: string, filter: Filter): Promise<HttpResponse<any>> {
    return this.getAllComplaints(filter, '', '', '', '');
  }
}
