import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PrmRestService } from './prm-rest-service';
import {
  TriggerEventModel, FeedbackSentModel, FeedbackAnalyticsModel, CampaignModel,
  ReminderModel, EngagementMessageModel, FeedbackSchedulePayload,
  DoctorFeedbackSummaryModel, NpsTrendPoint, FeedbackVisitType,
} from '../models/feedback.model';

@Injectable({ providedIn: 'root' })
export class FeedbackService extends PrmRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  // ==================== Trigger Event APIs ====================

  getTriggerEvents(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TriggerEventModel[]>> {
    const url = `/feedbacktriggerevent?selectedId=${selectedId}&${filter.getQueryString()}`;
    return super.getResponse<TriggerEventModel[]>(url);
  }

  getTriggerEventById(id: string): Promise<TriggerEventModel> {
    return super.get<TriggerEventModel>(`/feedbacktriggerevent/${id}`);
  }

  createTriggerEvent(entity: TriggerEventModel): Promise<any> {
    return super.post('/feedbacktriggerevent', entity);
  }

  updateTriggerEvent(id: string, entity: TriggerEventModel): Promise<any> {
    return super.put(`/feedbacktriggerevent/${id}`, entity);
  }

  deleteTriggerEvent(id: string): Promise<void> {
    return super.delete(`/feedbacktriggerevent/${id}`, null);
  }

  // ==================== Feedback Sent (List) API ====================

  getFeedbackSentList(
    filter: Filter,
    options?: { selectedId?: string; triggerEventId?: string; feedbackFormId?: string; startDate?: string; endDate?: string }
  ): Promise<HttpResponse<FeedbackSentModel[]>> {
    let url = `/feedbacksent?${filter.getQueryString()}`;
    if (options?.selectedId) url += `&selectedId=${options.selectedId}`;
    if (options?.triggerEventId) url += `&triggerEventId=${options.triggerEventId}`;
    if (options?.feedbackFormId) url += `&feedbackFormId=${options.feedbackFormId}`;
    if (options?.startDate) url += `&startDate=${options.startDate}`;
    if (options?.endDate) url += `&endDate=${options.endDate}`;
    return super.getResponse<FeedbackSentModel[]>(url);
  }

  // ==================== Feedback Analytics (for analysis and report generation) ====================

  /**
   * General analytics: total responses, average rating, form-wise summary, NPS, doctor/visit-type breakdowns.
   * All filter params are optional — omit for a full unfiltered summary.
   */
  getFeedbackAnalytics(
    fromDate: string,
    toDate: string,
    options?: {
      doctorId?: string;
      visitType?: FeedbackVisitType;
      departmentId?: string;
      feedbackFormId?: string;
    }
  ): Promise<FeedbackAnalyticsModel> {
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${encodeURIComponent(fromDate)}`);
    if (toDate) params.push(`toDate=${encodeURIComponent(toDate)}`);
    if (options?.doctorId) params.push(`doctorId=${encodeURIComponent(options.doctorId)}`);
    if (options?.visitType) params.push(`visitType=${encodeURIComponent(options.visitType)}`);
    if (options?.departmentId) params.push(`departmentId=${encodeURIComponent(options.departmentId)}`);
    if (options?.feedbackFormId) params.push(`feedbackFormId=${encodeURIComponent(options.feedbackFormId)}`);
    const url = `/feedbackanalytics${params.length ? '?' + params.join('&') : ''}`;
    return super.get<FeedbackAnalyticsModel>(url);
  }

  /**
   * Doctor-wise feedback summary for the medical director / quality team.
   * Returns ranked list of doctors with average rating, NPS and recent comments.
   */
  getDoctorFeedbackSummary(
    fromDate: string,
    toDate: string,
    options?: { departmentId?: string; visitType?: FeedbackVisitType }
  ): Promise<DoctorFeedbackSummaryModel[]> {
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${encodeURIComponent(fromDate)}`);
    if (toDate) params.push(`toDate=${encodeURIComponent(toDate)}`);
    if (options?.departmentId) params.push(`departmentId=${encodeURIComponent(options.departmentId)}`);
    if (options?.visitType) params.push(`visitType=${encodeURIComponent(options.visitType)}`);
    const url = `/feedbackanalytics/by-doctor${params.length ? '?' + params.join('&') : ''}`;
    return super.get<DoctorFeedbackSummaryModel[]>(url);
  }

  /**
   * NPS trend time-series for satisfaction-trends dashboard.
   * Returns one data point per period (day/week/month depending on date range).
   */
  getNpsTrends(
    fromDate: string,
    toDate: string,
    options?: { visitType?: FeedbackVisitType; doctorId?: string; departmentId?: string }
  ): Promise<NpsTrendPoint[]> {
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${encodeURIComponent(fromDate)}`);
    if (toDate) params.push(`toDate=${encodeURIComponent(toDate)}`);
    if (options?.visitType) params.push(`visitType=${encodeURIComponent(options.visitType)}`);
    if (options?.doctorId) params.push(`doctorId=${encodeURIComponent(options.doctorId)}`);
    if (options?.departmentId) params.push(`departmentId=${encodeURIComponent(options.departmentId)}`);
    const url = `/feedbackanalytics/nps-trends${params.length ? '?' + params.join('&') : ''}`;
    return super.get<NpsTrendPoint[]>(url);
  }

  // ==================== Campaign (bulk messaging) APIs ====================

  getCampaigns(filter: Filter, selectedId?: string): Promise<HttpResponse<CampaignModel[]>> {
    let url = `/feedbackcampaign?${filter.getQueryString()}`;
    if (selectedId) url += `&selectedId=${selectedId}`;
    return super.getResponse<CampaignModel[]>(url);
  }

  getCampaignById(id: string): Promise<CampaignModel> {
    return super.get<CampaignModel>(`/feedbackcampaign/${id}`);
  }

  createCampaign(entity: CampaignModel): Promise<CampaignModel> {
    return super.post<CampaignModel>('/feedbackcampaign', entity);
  }

  updateCampaign(id: string, entity: CampaignModel): Promise<void> {
    return super.put(`/feedbackcampaign/${id}`, entity);
  }

  deleteCampaign(id: string): Promise<void> {
    return super.delete(`/feedbackcampaign/${id}`, null);
  }

  // ==================== Follow-Up Reminder APIs ====================

  getReminders(
    filter: Filter,
    options?: { selectedId?: string; fromDate?: string; toDate?: string }
  ): Promise<HttpResponse<ReminderModel[]>> {
    let url = `/feedbackreminder?${filter.getQueryString()}`;
    if (options?.selectedId) url += `&selectedId=${options.selectedId}`;
    if (options?.fromDate) url += `&fromDate=${encodeURIComponent(options.fromDate)}`;
    if (options?.toDate) url += `&toDate=${encodeURIComponent(options.toDate)}`;
    return super.getResponse<ReminderModel[]>(url);
  }

  getReminderById(id: string): Promise<ReminderModel> {
    return super.get<ReminderModel>(`/feedbackreminder/${id}`);
  }

  getCalendarReminders(fromDate: string, toDate: string): Promise<ReminderModel[]> {
    const from = fromDate ? `fromDate=${encodeURIComponent(fromDate)}` : '';
    const to = toDate ? `toDate=${encodeURIComponent(toDate)}` : '';
    const query = [from, to].filter(Boolean).join('&');
    return super.get<ReminderModel[]>(`/feedbackreminder/calendar${query ? '?' + query : ''}`);
  }

  createReminder(entity: ReminderModel): Promise<ReminderModel> {
    return super.post<ReminderModel>('/feedbackreminder', entity);
  }

  updateReminder(id: string, entity: ReminderModel): Promise<void> {
    return super.put(`/feedbackreminder/${id}`, entity);
  }

  deleteReminder(id: string): Promise<void> {
    return super.delete(`/feedbackreminder/${id}`, null);
  }

  // ==================== Engagement Message APIs ====================

  getEngagementMessages(
    filter: Filter,
    options?: { occasion?: string; deliveryStatus?: string }
  ): Promise<HttpResponse<EngagementMessageModel[]>> {
    let url = `/engagementmessage?${filter.getQueryString()}`;
    if (options?.occasion) url += `&occasion=${encodeURIComponent(options.occasion)}`;
    if (options?.deliveryStatus) url += `&deliveryStatus=${encodeURIComponent(options.deliveryStatus)}`;
    return super.getResponse<EngagementMessageModel[]>(url);
  }

  createEngagementMessage(entity: EngagementMessageModel): Promise<EngagementMessageModel> {
    return super.post<EngagementMessageModel>('/engagementmessage', entity);
  }

  // ==================== Feedback Response (submission) ====================
  /**
   * Submits a feedback response payload.
   * Backend should accept { formId: string, language?: string, answers: Record<string, any> }
   */
  submitFeedbackResponse(payload: any): Promise<void> {
    return super.post<void>('/feedbackresponse', payload);
  }

  // ==================== Trigger Schedule ====================
  /**
   * Called immediately after a new patient is saved.
   * Sends patient context to the backend so it can look up all active trigger
   * events matching category + subCategory, then schedule a delayed notification
   * job for each one using that trigger’s own delayMinutes value.
   *
   * Backend endpoint: POST /feedbacktriggerevent/schedule
   * Payload shape: FeedbackSchedulePayload
   */
  scheduleFeedbackTrigger(payload: FeedbackSchedulePayload): Promise<any> {
    return super.post<any>('/feedbacktriggerevent/schedule', payload);
  }
}
