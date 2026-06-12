import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, RestService } from "pck-api";

/**
 * Calls Patient Relationship Management API only (not Patient Service).
 * Used after new patient registration to schedule feedback trigger jobs.
 */
@Injectable()
export class PrmFeedbackTriggerScheduleService extends RestService {
  private environmentData: EnvironmentService;

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
  ) {
    super(http, PrmFeedbackTriggerScheduleService.getBaseUrl(environmentData));
    this.environmentData = environmentData;
  }

  private static getBaseUrl(environmentData: EnvironmentService): string {
    const baseUrl = environmentData.patientRelationshipManagementServiceUrl as
      | string
      | undefined;
    // Return empty string instead of throwing so the Angular injector does not crash
    // when the PRM service URL is not yet configured (e.g. on-premise installations
    // that have not enabled the PRM module). scheduleFeedbackTrigger() will safely
    // no-op when the URL is missing.
    return baseUrl || '';
  }

  private get isPrmConfigured(): boolean {
    return !!PrmFeedbackTriggerScheduleService.getBaseUrl(this.environmentData);
  }

  scheduleFeedbackTrigger(payload: {
    patientId: string;
    patientName: string;
    mobileNo: string;
    emailId: string;
    category: string;
    subCategory: string;
    triggerTime: string;
    /** Origin + path prefix so SMS/email links are absolute (e.g. https://host:8000). */
    appBaseUrl?: string;
  }): Promise<any> {
    if (!this.isPrmConfigured) {
      // PRM module not enabled in this installation — skip trigger scheduling silently.
      console.warn('[PrmFeedbackTriggerScheduleService] patientRelationshipManagementServiceUrl not configured. Skipping feedback trigger schedule.');
      return Promise.resolve(null);
    }
    return this.POST<any>("/feedbacktriggerevent/schedule", payload);
  }
}
