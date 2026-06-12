/** Visit type for feedback context — maps to the hospital encounter that triggered the survey. */
export type FeedbackVisitType = 'OPD' | 'IPD' | 'Telemedicine' | 'Discharge' | 'Consultation';

/** NPS classification per standard scoring rules. */
export type NpsCategory = 'Promoter' | 'Passive' | 'Detractor';

export interface TriggerEventModel {
  id?: string;
  code?: string;
  name?: string;
  status?: string;
  eventCode?: string;
  communicationChannel?: string;
  feedbackFormId?: string;
  formName?: string;
  isActive?: boolean;
  delayMinutes?: number;
  executeTimingType?: string;
  executeDurationValue?: number;
  executeDurationUnit?: string;
  description?: string;
  createdDate?: string;
  // UI-only inline edit state
  _editing?: boolean;
  _whatsapp?: boolean;
  _sms?: boolean;
  _email?: boolean;
  _formId?: string;
  _delay?: number;
  // category / subcategory from notification channel setting
  category?: string;
  subCategory?: string;
  _category?: string;
  _subCategory?: string;
  /** Visit type this trigger fires for (OPD/IPD/Telemedicine/Discharge/Consultation). */
  visitType?: FeedbackVisitType;
  _visitType?: FeedbackVisitType;
}

export interface FeedbackSentModel {
  id?: string;
  patientId?: string;
  patientName?: string;
  feedbackFormId?: string;
  formName?: string;
  triggerEventId?: string;
  triggerEventName?: string;
  sendDate?: string;
  feedbackLink?: string;
  sentStatus?: string;
  channel?: string;
  appointmentId?: string;
  visitId?: string;
  registrationId?: string;
  feedbackResponseId?: string;
  // Notification log detail fields
  mobileNo?: string;
  emailId?: string;
  deliveryStatus?: string;
  errorMessage?: string;
  scheduledAt?: string;
  sentAt?: string;
  // Record creation timestamp — used for date-time log sorting
  createdAt?: string;
  created_at?: string;
  // --- Extended for Patient Experience & NPS ---
  /** OPD/IPD/Telemedicine/Discharge/Consultation */
  visitType?: FeedbackVisitType;
  /** Doctor who treated the patient for this encounter */
  doctorId?: string;
  doctorName?: string;
  /** Department the encounter belongs to */
  departmentId?: string;
  departmentName?: string;
  /** Admission ID for IPD encounters */
  admissionId?: string;
  /** NPS score (0–10) from the submitted response, if applicable */
  npsScore?: number;
  /** Derived NPS category: Promoter (9-10), Passive (7-8), Detractor (0-6) */
  npsCategory?: NpsCategory;
  /** Average rating from submitted response (1–5) */
  averageRating?: number;
}

/** Campaign (bulk messaging) - matches backend FeedbackCampaignDto */
export interface CampaignModel {
  id?: string;
  feedbackFormId?: string;
  campaignName?: string;
  channel?: string;
  scheduledDate?: string;
  startDate?: string;
  endDate?: string;
  campaignStatus?: string;
  targetAudience?: string;
  messageTemplate?: string;
  messageLink?: string;
  totalSent?: number;
  totalDelivered?: number;
  totalResponded?: number;
  totalPending?: number;
  formName?: string;
}

/** Follow-up reminder - matches backend FeedbackReminderDto (SMS, Email, Push, Voice) */
export interface ReminderModel {
  id?: string;
  feedbackResponseId?: string;
  patientId?: string;
  campaignId?: string;
  reminderDate?: string;
  channel?: string;
  reminderStatus?: string;
  notes?: string;
  retryCount?: number;
  lastSentOn?: string;
  patientName?: string;
  formName?: string;
}

/** Engagement message (birthday, festival, special occasion) - matches backend EngagementMessageDto */
export interface EngagementMessageModel {
  id?: string;
  name?: string;
  occasion?: string;
  patientId?: string;
  patientName?: string;
  uhid?: string;
  mobileNo?: string;
  email?: string;
  channel?: string;
  messageTemplate?: string;
  messageContent?: string;
  scheduledAt?: string;
  sentAt?: string;
  deliveryStatus?: string;
  deliveryError?: string;
  occasionDate?: string;
  /** UI-only fields kept for backward compat */
  recipientName?: string;
  recipientId?: string;
  imageUrl?: string;
  segmentFilter?: string;
}

/** Per-doctor feedback summary returned inside FeedbackAnalyticsModel. */
export interface DoctorFeedbackSummaryModel {
  doctorId: string;
  doctorName: string;
  specialty?: string;
  departmentId?: string;
  departmentName?: string;
  responseCount: number;
  averageRating: number;
  /** NPS score for this doctor (null if no NPS question answered) */
  npsScore?: number;
  promoterCount?: number;
  passiveCount?: number;
  detractorCount?: number;
  /** Last 3 textual comments */
  recentComments?: string[];
}

/** Per-visit-type feedback summary returned inside FeedbackAnalyticsModel. */
export interface VisitTypeSummaryModel {
  visitType: FeedbackVisitType;
  responseCount: number;
  averageRating: number;
  npsScore?: number;
  promoterCount?: number;
  passiveCount?: number;
  detractorCount?: number;
}

/** NPS trend data point for time-series charts. */
export interface NpsTrendPoint {
  period: string;
  npsScore: number;
  promoterCount: number;
  passiveCount: number;
  detractorCount: number;
  totalResponses: number;
}

/** Analytics from backend FeedbackAnalytics API (for analysis and reporting) */
export interface FeedbackAnalyticsModel {
  totalForms?: number;
  totalResponses?: number;
  pendingFeedback?: number;
  totalCampaigns?: number;
  averageRating?: number;
  formWiseSummary?: { formId?: string; formName?: string; responseCount?: number; averageRating?: number; pendingCount?: number }[];
  ratingTrends?: { period?: string; responseCount?: number; averageRating?: number }[];
  // --- Extended for NPS, Doctor-wise, Visit-type analytics ---
  /** Overall Net Promoter Score for the queried period */
  npsScore?: number;
  /** Count of promoters (NPS 9–10) in the period */
  promoterCount?: number;
  /** Count of passives (NPS 7–8) in the period */
  passiveCount?: number;
  /** Count of detractors (NPS 0–6) in the period */
  detractorCount?: number;
  /** Doctor-wise feedback summary for the period */
  doctorWiseSummary?: DoctorFeedbackSummaryModel[];
  /** Visit-type-wise breakdown (OPD, IPD, Telemedicine, Discharge) */
  visitTypeWiseSummary?: VisitTypeSummaryModel[];
  /** NPS trend time-series for chart rendering */
  npsTrends?: NpsTrendPoint[];
}

/**
 * Payload sent to POST /feedbacktriggerevent/schedule immediately after a new
 * patient is created.  The backend uses category + subCategory to find all
 * matching active trigger events, reads each trigger’s own delayMinutes, and
 * schedules a delayed notification job per trigger.
 */
export interface FeedbackSchedulePayload {
  /** Saved patient’s database id (GUID) */
  patientId: string;
  /** Full display name of the patient */
  patientName: string;
  /** Mobile number used for SMS / WhatsApp */
  mobileNo: string;
  /** Email address used for Email channel */
  emailId: string;
  /** Must match the category stored on the trigger event (e.g. "Patient") */
  category: string;
  /** Must match the subCategory stored on the trigger event (e.g. "NewPatient") */
  subCategory: string;
  /**
   * ISO-8601 timestamp of the moment the patient was created.
   * Backend calculates fireAt = triggerTime + trigger.delayMinutes.
   */
  triggerTime: string;
  // --- Extended context for Patient Experience ---
  /** OPD/IPD/Telemedicine/Discharge/Consultation — used to route to the correct feedback form */
  visitType?: FeedbackVisitType;
  /** Doctor who provided the consultation (optional — present for OPD, IPD, Telemedicine encounters) */
  doctorId?: string;
  doctorName?: string;
  /** Department of the encounter */
  departmentId?: string;
  departmentName?: string;
  /** Appointment/visit reference for duplicate-send prevention */
  appointmentId?: string;
  /** Admission reference for IPD encounters */
  admissionId?: string;
}

/**
 * Payload for POST /feedbackresponse.
 * feedbackSentId links the submission back to the FeedbackSent record so the
 * backend can mark it as responded and prevent the trigger from re-sending.
 */
export interface FeedbackResponsePayload {
  name: string;
  code: string;
  feedbackFormId: string;
  status: string;
  responseStatus: string;
  channel: string;
  patientName: string;
  /** Links to FeedbackSent record — required for re-send prevention */
  feedbackSentId?: string;
  details: Array<{
    feedbackFormFieldId: string;
    answerText: string;
    answerValue: string | null;
    /** If true, the backend should treat answerValue as the official NPS score (0–10). */
    isNpsField?: boolean;
  }>;
  // --- Extended context for Patient Experience ---
  /** OPD/IPD/Telemedicine/Discharge — stored on the response for analytics aggregation */
  visitType?: FeedbackVisitType;
  /** Doctor this response is about */
  doctorId?: string;
  /** NPS score (0–10) from the NPS-designated question in the form */
  npsScore?: number;
  /** Derived category — sent to backend so it can store without recalculating */
  npsCategory?: NpsCategory;
  /** Department for this response */
  departmentId?: string;
}
