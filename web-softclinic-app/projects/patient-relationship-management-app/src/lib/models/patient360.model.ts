import { InteractionModel } from './interaction.model';
import { LeadModel } from './lead.model';

/** Patient 360 aggregated view — matches backend Patient360Dto */
export interface Patient360Model {
  patientId?: string;
  uhid?: string;
  patientName?: string;
  mobileNo?: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
  communicationPreferences?: CommunicationPreferenceModel[];
  satisfactionScores?: SatisfactionScoreModel[];
  complaintSummary?: ComplaintSummaryModel;
  recentFeedback?: FeedbackItemModel[];
  recentInteractions?: InteractionModel[];
  leads?: LeadModel[];
}

export interface CommunicationPreferenceModel {
  id?: string;
  patientId?: string;
  uhid?: string;
  channel?: string;
  category?: string;
  isOptedIn?: boolean;
  optInDate?: string;
  optOutDate?: string;
  optOutReason?: string;
  preferredTimeFrom?: string;
  preferredTimeTo?: string;
  preferredLanguage?: string;
  preferenceSource?: string;
}

export interface SatisfactionScoreModel {
  id?: string;
  patientId?: string;
  uhid?: string;
  visitId?: string;
  appointmentId?: string;
  scoreType?: string;
  score?: number;
  maxScore?: number;
  departmentId?: string;
  doctorId?: string;
  feedbackText?: string;
  channel?: string;
  surveyDate?: string;
  scoreStatus?: string;
  tags?: string;
  followUpRequired?: boolean;
  followUpNotes?: string;
  followUpCompletedAt?: string;
}

export interface ComplaintSummaryModel {
  totalComplaints?: number;
  openComplaints?: number;
  resolvedComplaints?: number;
  closedComplaints?: number;
}

export interface FeedbackItemModel {
  id?: string;
  formName?: string;
  npsScore?: number;
  submittedAt?: string;
  visitType?: string;
}
