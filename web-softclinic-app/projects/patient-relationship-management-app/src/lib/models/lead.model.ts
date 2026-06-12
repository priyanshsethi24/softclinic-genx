/** Lead — matches backend LeadDto */
export interface LeadModel {
  id?: string;
  name?: string;
  code?: string;
  status?: string;
  firstName?: string;
  lastName?: string;
  mobileNo?: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
  leadSource?: string;
  leadStage?: string;
  inquiryType?: string;
  departmentId?: string;
  doctorId?: string;
  assignedTo?: string;
  priority?: string;
  description?: string;
  expectedVisitDate?: string;
  convertedPatientId?: string;
  convertedAt?: string;
  lostReason?: string;
  lostAt?: string;
  referralSourceName?: string;
  referralDoctorId?: string;
  corporateId?: string;
  insuranceId?: string;
  lastContactedAt?: string;
  nextFollowUpAt?: string;
  followUpCount?: number;
  followUps?: LeadFollowUpModel[];
}

export interface LeadFollowUpModel {
  id?: string;
  leadId?: string;
  followUpType?: string;
  followUpAt?: string;
  notes?: string;
  outcome?: string;
  nextAction?: string;
  createdBy?: string;
  createdAt?: string;
}

export interface LeadMetricsModel {
  totalLeads?: number;
  newLeads?: number;
  contactedLeads?: number;
  qualifiedLeads?: number;
  convertedLeads?: number;
  lostLeads?: number;
  conversionRate?: number;
}

export type LeadSource = 'WEBSITE' | 'CALL_CENTER' | 'WALK_IN' | 'DOCTOR_REFERRAL' | 'INSURANCE_REFERRAL' | 'CORPORATE_REFERRAL' | 'SOCIAL_MEDIA' | 'OTHER';
export type LeadStage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST';
export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
