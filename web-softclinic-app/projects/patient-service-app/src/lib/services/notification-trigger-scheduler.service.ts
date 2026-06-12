import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';

/**
 * NotificationTriggerSchedulerService
 *
 * Reuses the SAME backend endpoint as feedback trigger scheduling:
 *   POST /feedbacktriggerevent/schedule
 *
 * This service is the single entry point for ALL business events
 * (Patient, Appointment, Billing, Receipt, Lab, Consultation, Admission, Discharge, User).
 *
 * Flow (identical to feedback trigger flow):
 *   1. Business event occurs (e.g. New Patient saved)
 *   2. Caller invokes scheduleNotification(payload)
 *   3. Backend checks FeedbackTriggerEvents for matching Category + SubCategory
 *   4. Backend checks NotificationChannelSetting for enabled channels
 *   5. Backend schedules job at (eventTime + trigger.delayMinutes)
 *   6. After delay, backend sends notification through enabled channels
 *
 * Category / SubCategory mapping (matches notificationChannelSetting.json):
 *   Patient      / NewPatient
 *   Appointment  / Confirmed | Cancelled | Reminder
 *   Billing      / BillGenerated | BillPaid
 *   Receipt      / ReceiptGenerated
 *   Laboratory   / ReportCertified
 *   Consultation / SaveAndSign
 *   Admission    / Admitted
 *   Discharge    / Discharged
 *   User         / NewUser | ResetPassword | OTP
 */
export interface NotificationTriggerPayload {
  /** Saved entity id (patient, bill, appointment, etc.) */
  entityId: string;
  /** Display name of the person to notify */
  recipientName: string;
  /** Mobile number for SMS / WhatsApp */
  mobileNo: string;
  /** Email address for Email channel */
  emailId: string;
  /** Must match Category in FeedbackTriggerEvents + NotificationChannelSetting */
  category: string;
  /** Must match SubCategory in FeedbackTriggerEvents + NotificationChannelSetting */
  subCategory: string;
  /** ISO-8601 timestamp of the business event (backend adds trigger.delayMinutes to this) */
  triggerTime: string;
  /** Optional: absolute app base URL so backend can build absolute notification links */
  appBaseUrl?: string;
  /** Optional: extra context passed to backend for template rendering */
  context?: Record<string, any>;
}

@Injectable({ providedIn: 'root' })
export class NotificationTriggerSchedulerService {
  private readonly prmBaseUrl: string;
  private readonly notificationBaseUrl: string;

  constructor(
    @Inject(HttpClient) private http: HttpClient,
    @Inject(EnvironmentService) private environmentData: EnvironmentService
  ) {
    this.prmBaseUrl = environmentData.patientRelationshipManagementServiceUrl || '';
    this.notificationBaseUrl = environmentData.notificationserviceUrl || '';
  }

  /**
   * Schedule a notification using the SAME trigger engine as feedback forms.
   * Calls POST /feedbacktriggerevent/schedule on the PRM service.
   *
   * The backend will:
   *  - Look up active FeedbackTriggerEvents matching category + subCategory
   *  - Look up NotificationChannelSetting for enabled channels
   *  - Schedule a delayed job per trigger (triggerTime + delayMinutes)
   *  - After delay: send via SMS / Email / WhatsApp as configured
   */
  scheduleNotification(payload: NotificationTriggerPayload): Promise<any> {
    if (!this.prmBaseUrl) {
      console.warn('[NotificationTriggerScheduler] PRM service URL not configured. Skipping trigger schedule.');
      return Promise.resolve(null);
    }

    const body = {
      patientId:    payload.entityId,
      patientName:  payload.recipientName,
      mobileNo:     payload.mobileNo || '',
      emailId:      payload.emailId || '',
      category:     payload.category,
      subCategory:  payload.subCategory,
      triggerTime:  payload.triggerTime || new Date().toISOString(),
      appBaseUrl:   payload.appBaseUrl || (typeof window !== 'undefined' ? window.location.origin : ''),
      context:      payload.context || {},
    };

    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('access_token') : null;
    const headers = new HttpHeaders(token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' });

    return this.http
      .post(`${this.prmBaseUrl.replace(/\/$/, '')}/feedbacktriggerevent/schedule`, body, { headers })
      .toPromise()
      .catch(err => {
        // Non-blocking: notification failure must never break the main business flow
        console.warn('[NotificationTriggerScheduler] Schedule failed (non-blocking):', err?.message || err);
        return null;
      });
  }

  // ── Convenience methods per business event ──────────────────────────────

  /** New Patient registered */
  onNewPatient(p: { patientId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.patientId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Patient', subCategory: 'NewPatient',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Appointment confirmed */
  onAppointmentConfirmed(p: { appointmentId: string; patientName: string; mobileNo: string; emailId: string; appointmentDate?: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.appointmentId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Appointment', subCategory: 'Confirmed',
      triggerTime: p.appointmentDate || new Date().toISOString(),
      context: { appointmentDate: p.appointmentDate },
    });
  }

  /** Appointment cancelled */
  onAppointmentCancelled(p: { appointmentId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.appointmentId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Appointment', subCategory: 'Cancelled',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Bill generated */
  onBillGenerated(p: { billId: string; patientName: string; mobileNo: string; emailId: string; billAmount?: number }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.billId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Billing', subCategory: 'BillGenerated',
      triggerTime: new Date().toISOString(),
      context: { billAmount: p.billAmount },
    });
  }

  /** Bill paid / receipt generated */
  onReceiptGenerated(p: { receiptId: string; patientName: string; mobileNo: string; emailId: string; amount?: number }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.receiptId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Receipt', subCategory: 'ReceiptGenerated',
      triggerTime: new Date().toISOString(),
      context: { amount: p.amount },
    });
  }

  /** Lab report certified */
  onLabReportCertified(p: { reportId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.reportId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Laboratory', subCategory: 'ReportCertified',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Consultation saved and signed */
  onConsultationSaveAndSign(p: { visitId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.visitId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Consultation', subCategory: 'SaveAndSign',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Patient admitted */
  onAdmission(p: { admissionId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.admissionId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Admission', subCategory: 'Admitted',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Patient discharged */
  onDischarge(p: { admissionId: string; patientName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.admissionId, recipientName: p.patientName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'Discharge', subCategory: 'Discharged',
      triggerTime: new Date().toISOString(),
    });
  }

  /** New user created */
  onNewUser(p: { userId: string; userName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.userId, recipientName: p.userName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'User', subCategory: 'NewUser',
      triggerTime: new Date().toISOString(),
    });
  }

  /** Password reset */
  onResetPassword(p: { userId: string; userName: string; mobileNo: string; emailId: string }): Promise<any> {
    return this.scheduleNotification({
      entityId: p.userId, recipientName: p.userName,
      mobileNo: p.mobileNo, emailId: p.emailId,
      category: 'User', subCategory: 'ResetPassword',
      triggerTime: new Date().toISOString(),
    });
  }
}
