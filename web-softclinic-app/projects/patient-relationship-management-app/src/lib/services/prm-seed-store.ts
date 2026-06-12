import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { FeedbackFormModel } from '../models/feedback-form.model';
import {
  CampaignModel,
  DoctorFeedbackSummaryModel,
  EngagementMessageModel,
  FeedbackAnalyticsModel,
  FeedbackSentModel,
  NpsTrendPoint,
  ReminderModel,
  TriggerEventModel,
} from '../models/feedback.model';
import { PatientComplaintModel } from './patient-complaint.service';

type AnyObj = Record<string, any>;

function nowIso(): string {
  return new Date().toISOString();
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function ymdDaysAgo(days: number): string {
  return isoDaysAgo(days).slice(0, 10);
}

function guid(seed: string): string {
  // Deterministic, GUID-like strings (must be stable for UI, not cryptographically random).
  // Format: 8-4-4-4-12 hex
  const hex = (seed || 'seed')
    .split('')
    .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
    .join('')
    .padEnd(32, '0')
    .slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function httpListResponse<T>(items: T[]): HttpResponse<T[]> {
  return new HttpResponse<T[]>({
    status: 200,
    body: items,
    headers: new HttpHeaders({ TotalCount: String(items.length) }),
  });
}

class PrmMockDb {
  feedbackForms: FeedbackFormModel[] = [];
  triggerEvents: TriggerEventModel[] = [];
  feedbackSent: FeedbackSentModel[] = [];
  campaigns: CampaignModel[] = [];
  reminders: ReminderModel[] = [];
  engagementMessages: EngagementMessageModel[] = [];
  complaints: PatientComplaintModel[] = [];
  doctorSummaries: DoctorFeedbackSummaryModel[] = [];
  npsTrends: NpsTrendPoint[] = [];

  constructor() {
    // Forms (with fields that runner can render)
    const f1Id = guid('form-1');
    const f2Id = guid('form-2');

    const f1: any = {
      id: f1Id,
      formName: 'OPD Visit Feedback',
      name: 'OPD Visit Feedback',
      code: 'OPD Visit Feedback',
      language: 'en',
      status: 'ACTIVE',
      isActive: true,
      createdDate: isoDaysAgo(30),
      fields: [
        {
          id: guid('f1-q1'),
          fieldLabel: 'Please rate your overall experience.',
          fieldType: 'Rating',
          isRequired: true,
          sequenceNo: 1,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f1-q2'),
          fieldLabel: 'Which department did you visit?',
          fieldType: 'Dropdown',
          isRequired: true,
          sequenceNo: 2,
          status: 'ACTIVE',
          options: [
            { id: guid('dept-1'), optionText: 'General Medicine', isDefault: true, sequenceNo: 1, status: 'ACTIVE' },
            { id: guid('dept-2'), optionText: 'Orthopedics', isDefault: false, sequenceNo: 2, status: 'ACTIVE' },
            { id: guid('dept-3'), optionText: 'Pediatrics', isDefault: false, sequenceNo: 3, status: 'ACTIVE' },
          ],
        },
        {
          id: guid('f1-q3'),
          fieldLabel: 'What did you like the most?',
          fieldType: 'Checkbox',
          isRequired: false,
          sequenceNo: 3,
          status: 'ACTIVE',
          options: [
            { id: guid('like-1'), optionText: 'Doctor explanation', isDefault: false, sequenceNo: 1, status: 'ACTIVE' },
            { id: guid('like-2'), optionText: 'Staff behavior', isDefault: false, sequenceNo: 2, status: 'ACTIVE' },
            { id: guid('like-3'), optionText: 'Cleanliness', isDefault: false, sequenceNo: 3, status: 'ACTIVE' },
          ],
        },
        {
          id: guid('f1-q4'),
          fieldLabel: 'Any additional suggestions?',
          fieldType: 'Textarea',
          isRequired: false,
          sequenceNo: 4,
          status: 'ACTIVE',
          options: [],
        },
      ],
    };

    const f2: any = {
      id: f2Id,
      formName: 'IPD Discharge Feedback',
      name: 'IPD Discharge Feedback',
      code: 'IPD Discharge Feedback',
      language: 'hi',
      status: 'ACTIVE',
      isActive: true,
      createdDate: isoDaysAgo(10),
      fields: [
        {
          id: guid('f2-q1'),
          fieldLabel: 'क्या आप हमारी सेवा से संतुष्ट हैं?',
          fieldType: 'Yes/No',
          isRequired: true,
          sequenceNo: 1,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f2-q2'),
          fieldLabel: 'कृपया अपना अनुभव बताएं।',
          fieldType: 'Textarea',
          isRequired: false,
          sequenceNo: 2,
          status: 'ACTIVE',
          options: [],
        },
      ],
    };

    // NPS survey form (dedicated form with 0–10 NPS question)
    const f3Id = guid('form-3');
    const f4Id = guid('form-4');

    const f3: any = {
      id: f3Id,
      formName: 'Doctor Consultation Feedback',
      name: 'Doctor Consultation Feedback',
      code: 'Doctor Consultation Feedback',
      language: 'en',
      status: 'ACTIVE',
      isActive: true,
      createdDate: isoDaysAgo(20),
      fields: [
        {
          id: guid('f3-q1'),
          fieldLabel: 'How likely are you to recommend this doctor to a friend or family member? (0 = Not at all likely, 10 = Extremely likely)',
          fieldType: 'NPS',
          isRequired: true,
          sequenceNo: 1,
          isNpsField: true,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f3-q2'),
          fieldLabel: 'How would you rate your overall experience with the doctor?',
          fieldType: 'Rating',
          isRequired: true,
          sequenceNo: 2,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f3-q3'),
          fieldLabel: 'How would you describe the doctor\'s communication?',
          fieldType: 'Radio',
          isRequired: false,
          sequenceNo: 3,
          status: 'ACTIVE',
          options: [
            { id: guid('f3-o1'), optionText: 'Excellent', isDefault: false, sequenceNo: 1, status: 'ACTIVE' },
            { id: guid('f3-o2'), optionText: 'Good', isDefault: false, sequenceNo: 2, status: 'ACTIVE' },
            { id: guid('f3-o3'), optionText: 'Average', isDefault: false, sequenceNo: 3, status: 'ACTIVE' },
            { id: guid('f3-o4'), optionText: 'Poor', isDefault: false, sequenceNo: 4, status: 'ACTIVE' },
          ],
        },
        {
          id: guid('f3-q4'),
          fieldLabel: 'Any comments about the consultation?',
          fieldType: 'Textarea',
          isRequired: false,
          sequenceNo: 4,
          status: 'ACTIVE',
          options: [],
        },
      ],
    };

    const f4: any = {
      id: f4Id,
      formName: 'Telemedicine Visit Feedback',
      name: 'Telemedicine Visit Feedback',
      code: 'Telemedicine Visit Feedback',
      language: 'en',
      status: 'ACTIVE',
      isActive: true,
      createdDate: isoDaysAgo(5),
      fields: [
        {
          id: guid('f4-q1'),
          fieldLabel: 'How likely are you to use telemedicine services again? (0–10)',
          fieldType: 'NPS',
          isRequired: true,
          sequenceNo: 1,
          isNpsField: true,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f4-q2'),
          fieldLabel: 'Was the video call quality satisfactory?',
          fieldType: 'Yes/No',
          isRequired: true,
          sequenceNo: 2,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f4-q3'),
          fieldLabel: 'Overall rating for this telemedicine session',
          fieldType: 'Rating',
          isRequired: true,
          sequenceNo: 3,
          status: 'ACTIVE',
          options: [],
        },
        {
          id: guid('f4-q4'),
          fieldLabel: 'Any suggestions to improve telemedicine experience?',
          fieldType: 'Textarea',
          isRequired: false,
          sequenceNo: 4,
          status: 'ACTIVE',
          options: [],
        },
      ],
    };

    this.feedbackForms = [f1 as FeedbackFormModel, f2 as FeedbackFormModel, f3 as FeedbackFormModel, f4 as FeedbackFormModel];

    // Trigger events — now with visitType context
    this.triggerEvents = [
      {
        id: guid('tr-1'),
        name: 'New OPD Registration',
        code: 'New OPD Registration',
        eventCode: 'OPD_NEW',
        status: 'Active',
        isActive: true,
        feedbackFormId: f1Id,
        communicationChannel: 'SMS,WhatsApp',
        delayMinutes: 30,
        createdDate: isoDaysAgo(40),
        category: 'Patient',
        subCategory: 'NewPatient',
        visitType: 'OPD',
      },
      {
        id: guid('tr-2'),
        name: 'IPD Discharge',
        code: 'IPD Discharge',
        eventCode: 'IPD_DISCHARGE',
        status: 'Active',
        isActive: true,
        feedbackFormId: f2Id,
        communicationChannel: 'Email',
        delayMinutes: 120,
        createdDate: isoDaysAgo(15),
        category: 'Patient',
        subCategory: 'Discharge',
        visitType: 'Discharge',
      },
      {
        id: guid('tr-3'),
        name: 'Doctor Consultation Completed',
        code: 'CONSULT_COMPLETE',
        eventCode: 'CONSULT_COMPLETE',
        status: 'Active',
        isActive: true,
        feedbackFormId: f3Id,
        communicationChannel: 'SMS,WhatsApp',
        delayMinutes: 60,
        createdDate: isoDaysAgo(10),
        category: 'PostOPD',
        subCategory: 'PostVisit',
        visitType: 'Consultation',
      },
      {
        id: guid('tr-4'),
        name: 'Telemedicine Visit Completed',
        code: 'TELE_COMPLETE',
        eventCode: 'TELE_COMPLETE',
        status: 'Active',
        isActive: true,
        feedbackFormId: f4Id,
        communicationChannel: 'SMS,Email',
        delayMinutes: 15,
        createdDate: isoDaysAgo(7),
        category: 'PostOPD',
        subCategory: 'PostVisit',
        visitType: 'Telemedicine',
      },
    ];

    // Feedback sent list — enriched with visitType, doctorId, npsScore
    const sent1Id = guid('sent-1');
    const sent2Id = guid('sent-2');
    const sent3Id = guid('sent-3');
    const sent4Id = guid('sent-4');
    const sent5Id = guid('sent-5');
    this.feedbackSent = [
      {
        id: sent1Id,
        patientId: guid('pat-1'),
        patientName: 'Amit Shah',
        feedbackFormId: f1Id,
        formName: 'OPD Visit Feedback',
        triggerEventId: guid('tr-1'),
        triggerEventName: 'New OPD Registration',
        sendDate: isoDaysAgo(2),
        feedbackLink: `#/${'patient-relationship-management'}/feedback-form/${f1Id}?lang=en&sentId=${sent1Id}`,
        sentStatus: 'Sent',
        channel: 'SMS',
        mobileNo: '9999999999',
        emailId: 'amit@example.com',
        deliveryStatus: 'Delivered',
        errorMessage: '',
        scheduledAt: isoDaysAgo(2),
        sentAt: isoDaysAgo(2),
        createdAt: isoDaysAgo(2),
        visitType: 'OPD',
        doctorId: guid('doc-1'),
        doctorName: 'Dr. Rajesh Gupta',
        departmentId: guid('dept-gm'),
        departmentName: 'General Medicine',
        averageRating: 4.5,
        npsScore: 9,
        npsCategory: 'Promoter',
      },
      {
        id: sent2Id,
        patientId: guid('pat-2'),
        patientName: 'Neha Patel',
        feedbackFormId: f2Id,
        formName: 'IPD Discharge Feedback',
        triggerEventId: guid('tr-2'),
        triggerEventName: 'IPD Discharge',
        sendDate: isoDaysAgo(6),
        feedbackLink: `#/${'patient-relationship-management'}/feedback-form/${f2Id}?lang=hi&sentId=${sent2Id}`,
        sentStatus: 'Pending',
        channel: 'Email',
        mobileNo: '8888888888',
        emailId: 'neha@example.com',
        deliveryStatus: 'Pending',
        errorMessage: '',
        scheduledAt: isoDaysAgo(6),
        sentAt: '',
        createdAt: isoDaysAgo(6),
        visitType: 'Discharge',
        admissionId: guid('adm-1'),
        departmentId: guid('dept-cardio'),
        departmentName: 'Cardiology',
      },
      {
        id: sent3Id,
        patientId: guid('pat-3'),
        patientName: 'Priya Sharma',
        feedbackFormId: f3Id,
        formName: 'Doctor Consultation Feedback',
        triggerEventId: guid('tr-3'),
        triggerEventName: 'Doctor Consultation Completed',
        sendDate: isoDaysAgo(1),
        feedbackLink: `#/${'patient-relationship-management'}/feedback-form/${f3Id}?lang=en&sentId=${sent3Id}`,
        sentStatus: 'Sent',
        channel: 'WhatsApp',
        mobileNo: '7777777777',
        emailId: 'priya@example.com',
        deliveryStatus: 'Delivered',
        errorMessage: '',
        scheduledAt: isoDaysAgo(1),
        sentAt: isoDaysAgo(1),
        createdAt: isoDaysAgo(1),
        visitType: 'Consultation',
        doctorId: guid('doc-2'),
        doctorName: 'Dr. Sunita Verma',
        departmentId: guid('dept-ortho'),
        departmentName: 'Orthopedics',
        averageRating: 3.8,
        npsScore: 7,
        npsCategory: 'Passive',
      },
      {
        id: sent4Id,
        patientId: guid('pat-4'),
        patientName: 'Rohit Mehta',
        feedbackFormId: f4Id,
        formName: 'Telemedicine Visit Feedback',
        triggerEventId: guid('tr-4'),
        triggerEventName: 'Telemedicine Visit Completed',
        sendDate: isoDaysAgo(3),
        feedbackLink: `#/${'patient-relationship-management'}/feedback-form/${f4Id}?lang=en&sentId=${sent4Id}`,
        sentStatus: 'Submitted',
        channel: 'SMS',
        mobileNo: '6666666666',
        emailId: 'rohit@example.com',
        deliveryStatus: 'Delivered',
        feedbackResponseId: guid('resp-4'),
        errorMessage: '',
        scheduledAt: isoDaysAgo(3),
        sentAt: isoDaysAgo(3),
        createdAt: isoDaysAgo(3),
        visitType: 'Telemedicine',
        doctorId: guid('doc-1'),
        doctorName: 'Dr. Rajesh Gupta',
        departmentId: guid('dept-gm'),
        departmentName: 'General Medicine',
        averageRating: 4.0,
        npsScore: 8,
        npsCategory: 'Passive',
      },
      {
        id: sent5Id,
        patientId: guid('pat-5'),
        patientName: 'Kavita Joshi',
        feedbackFormId: f1Id,
        formName: 'OPD Visit Feedback',
        triggerEventId: guid('tr-1'),
        triggerEventName: 'New OPD Registration',
        sendDate: isoDaysAgo(4),
        feedbackLink: `#/${'patient-relationship-management'}/feedback-form/${f1Id}?lang=en&sentId=${sent5Id}`,
        sentStatus: 'Submitted',
        channel: 'SMS',
        mobileNo: '5555555555',
        emailId: 'kavita@example.com',
        deliveryStatus: 'Delivered',
        feedbackResponseId: guid('resp-5'),
        errorMessage: '',
        scheduledAt: isoDaysAgo(4),
        sentAt: isoDaysAgo(4),
        createdAt: isoDaysAgo(4),
        visitType: 'OPD',
        doctorId: guid('doc-3'),
        doctorName: 'Dr. Anil Kapoor',
        departmentId: guid('dept-peds'),
        departmentName: 'Pediatrics',
        averageRating: 2.5,
        npsScore: 4,
        npsCategory: 'Detractor',
      },
    ];

    // Analytics (simple but plausible)
    this.campaigns = [
      {
        id: guid('camp-1'),
        feedbackFormId: f1Id,
        formName: 'OPD Visit Feedback',
        campaignName: 'April OPD Feedback',
        channel: 'SMS,WhatsApp',
        startDate: ymdDaysAgo(14),
        endDate: ymdDaysAgo(7),
        campaignStatus: 'Active',
        messageTemplate: 'We value your feedback. Please share: {{link}}',
        messageLink: `#/${'patient-relationship-management'}/feedback-form/${f1Id}?lang=en`,
        totalSent: 120,
        totalDelivered: 110,
        totalResponded: 45,
        totalPending: 10,
        targetAudience: JSON.stringify({ treatmentType: 'OPD', ageMin: 18, ageMax: 65 }),
      },
      {
        id: guid('camp-2'),
        feedbackFormId: f2Id,
        formName: 'IPD Discharge Feedback',
        campaignName: 'Discharge Follow-up',
        channel: 'Email',
        startDate: ymdDaysAgo(40),
        endDate: ymdDaysAgo(35),
        campaignStatus: 'Completed',
        messageTemplate: 'Please share your discharge feedback: {{link}}',
        messageLink: `#/${'patient-relationship-management'}/feedback-form/${f2Id}?lang=hi`,
        totalSent: 60,
        totalDelivered: 56,
        totalResponded: 20,
        totalPending: 4,
        targetAudience: '',
      },
    ];

    this.reminders = [
      {
        id: guid('rem-1'),
        reminderDate: `${ymdDaysAgo(1)}T10:30:00`,
        channel: 'SMS',
        reminderStatus: 'SENT',
        notes: 'Auto reminder',
        retryCount: 0,
        lastSentOn: `${ymdDaysAgo(1)}T10:30:00`,
        patientId: guid('pat-1'),
        patientName: 'Amit Shah',
        formName: 'OPD Visit Feedback',
        feedbackResponseId: '',
      },
      {
        id: guid('rem-2'),
        reminderDate: `${ymdDaysAgo(-2)}T09:00:00`,
        channel: 'Email',
        reminderStatus: 'PENDING',
        notes: 'Scheduled',
        retryCount: 0,
        lastSentOn: '',
        patientId: guid('pat-2'),
        patientName: 'Neha Patel',
        formName: 'IPD Discharge Feedback',
        feedbackResponseId: '',
      },
    ];

    this.engagementMessages = [
      {
        id: guid('eng-1'),
        occasion: 'Birthday',
        messageContent: 'Wishing you a very Happy Birthday! Stay healthy!',
        recipientName: 'Amit Shah',
        patientId: guid('pat-1'),
        channel: 'SMS,WhatsApp',
        scheduledAt: `${ymdDaysAgo(3)}T09:00:00`,
        sentAt: `${ymdDaysAgo(3)}T09:01:00`,
        deliveryStatus: 'Delivered',
        segmentFilter: 'OPD',
        imageUrl: '',
      },
      {
        id: guid('eng-2'),
        occasion: 'Diwali',
        messageContent: 'Happy Diwali! May this festival bring good health.',
        recipientName: 'Neha Patel',
        patientId: guid('pat-2'),
        channel: 'Email',
        scheduledAt: `${ymdDaysAgo(10)}T10:00:00`,
        sentAt: '',
        deliveryStatus: 'Pending',
        segmentFilter: 'all',
        imageUrl: '',
      },
    ];

    // Complaints
    this.complaints = [
      {
        id: guid('cmp-1'),
        code: 'CMP-0001',
        name: 'Delay in consultation',
        complaintStatus: 'REGISTERED',
        patientId: guid('pat-1'),
        uhid: 'UHID001',
        mrn: 'MRN001',
        complaintAt: isoDaysAgo(5),
        complaintSource: 'MobileApp',
        priority: 'HIGH',
        departmentId: guid('dept-gm'),
        description: 'Waited 2 hours for consultation.',
        slaDueAt: isoDaysAgo(2),
        escalationLevel: 0,
        history: [{ at: isoDaysAgo(5), by: 'System', action: 'REGISTERED' }],
        investigationNotes: [{ at: isoDaysAgo(4), by: 'Support', noteText: 'Checking queue logs.' }],
        resolutionActions: [],
        attachments: [],
      },
      {
        id: guid('cmp-2'),
        code: 'CMP-0002',
        name: 'Billing issue',
        complaintStatus: 'ASSIGNED',
        patientId: guid('pat-2'),
        uhid: 'UHID002',
        mrn: 'MRN002',
        complaintAt: isoDaysAgo(12),
        complaintSource: 'CallCenter',
        priority: 'MEDIUM',
        departmentId: guid('dept-billing'),
        assignedUserId: guid('user-1'),
        description: 'Charged twice for lab test.',
        slaDueAt: isoDaysAgo(9),
        escalationLevel: 1,
        history: [
          { at: isoDaysAgo(12), by: 'System', action: 'REGISTERED' },
          { at: isoDaysAgo(11), by: 'Supervisor', action: 'ASSIGNED' },
        ],
        investigationNotes: [],
        resolutionActions: [{ at: isoDaysAgo(10), by: 'Billing', actionText: 'Verifying transactions.' }],
        attachments: [],
      },
    ];

    // Doctor-wise feedback summaries
    this.doctorSummaries = [
      {
        doctorId: guid('doc-1'),
        doctorName: 'Dr. Rajesh Gupta',
        specialty: 'General Physician',
        departmentId: guid('dept-gm'),
        departmentName: 'General Medicine',
        responseCount: 38,
        averageRating: 4.4,
        npsScore: 52,
        promoterCount: 22,
        passiveCount: 12,
        detractorCount: 4,
        recentComments: [
          'Doctor was very patient and explained everything clearly.',
          'Excellent consultation, highly recommend.',
          'Good advice, felt comfortable throughout.',
        ],
      },
      {
        doctorId: guid('doc-2'),
        doctorName: 'Dr. Sunita Verma',
        specialty: 'Orthopedic Surgeon',
        departmentId: guid('dept-ortho'),
        departmentName: 'Orthopedics',
        responseCount: 25,
        averageRating: 3.8,
        npsScore: 28,
        promoterCount: 12,
        passiveCount: 9,
        detractorCount: 4,
        recentComments: [
          'Good doctor but waiting time was long.',
          'Treatment was effective.',
        ],
      },
      {
        doctorId: guid('doc-3'),
        doctorName: 'Dr. Anil Kapoor',
        specialty: 'Pediatrician',
        departmentId: guid('dept-peds'),
        departmentName: 'Pediatrics',
        responseCount: 18,
        averageRating: 2.9,
        npsScore: -11,
        promoterCount: 4,
        passiveCount: 7,
        detractorCount: 7,
        recentComments: [
          'Doctor seemed rushed during consultation.',
          'Not satisfied with explanation given.',
          'Average experience, could be better.',
        ],
      },
      {
        doctorId: guid('doc-4'),
        doctorName: 'Dr. Meena Iyer',
        specialty: 'Cardiologist',
        departmentId: guid('dept-cardio'),
        departmentName: 'Cardiology',
        responseCount: 30,
        averageRating: 4.7,
        npsScore: 67,
        promoterCount: 24,
        passiveCount: 5,
        detractorCount: 1,
        recentComments: [
          'Outstanding doctor, very thorough.',
          'Best cardiology consultation I have had.',
          'Highly knowledgeable and caring.',
        ],
      },
    ];

    // NPS trend data (last 8 weeks)
    this.npsTrends = [
      { period: 'Week 1', npsScore: 32, promoterCount: 18, passiveCount: 12, detractorCount: 5, totalResponses: 35 },
      { period: 'Week 2', npsScore: 38, promoterCount: 20, passiveCount: 13, detractorCount: 4, totalResponses: 37 },
      { period: 'Week 3', npsScore: 29, promoterCount: 17, passiveCount: 10, detractorCount: 7, totalResponses: 34 },
      { period: 'Week 4', npsScore: 44, promoterCount: 24, passiveCount: 11, detractorCount: 3, totalResponses: 38 },
      { period: 'Week 5', npsScore: 41, promoterCount: 22, passiveCount: 12, detractorCount: 4, totalResponses: 38 },
      { period: 'Week 6', npsScore: 48, promoterCount: 26, passiveCount: 10, detractorCount: 2, totalResponses: 38 },
      { period: 'Week 7', npsScore: 35, promoterCount: 19, passiveCount: 11, detractorCount: 6, totalResponses: 36 },
      { period: 'Week 8', npsScore: 52, promoterCount: 28, passiveCount: 9, detractorCount: 1, totalResponses: 38 },
    ];
  }
}

// Singleton in-memory DB (module-level)
const db = new PrmMockDb();

export const prmSeed = {
  // ---- Lists (HttpResponse<T[]>) ----
  listFeedbackForms(): HttpResponse<FeedbackFormModel[]> {
    return httpListResponse(db.feedbackForms);
  },
  listTriggerEvents(): HttpResponse<TriggerEventModel[]> {
    return httpListResponse(db.triggerEvents);
  },
  listFeedbackSent(): HttpResponse<FeedbackSentModel[]> {
    return httpListResponse(db.feedbackSent);
  },
  listCampaigns(): HttpResponse<CampaignModel[]> {
    return httpListResponse(db.campaigns);
  },
  listReminders(): HttpResponse<ReminderModel[]> {
    return httpListResponse(db.reminders);
  },
  listEngagementMessages(): HttpResponse<EngagementMessageModel[]> {
    return httpListResponse(db.engagementMessages);
  },
  listComplaints(): HttpResponse<PatientComplaintModel[]> {
    return httpListResponse(db.complaints);
  },

  // ---- Gets ----
  getFeedbackForm(id: string): FeedbackFormModel | null {
    return (db.feedbackForms || []).find((x: any) => String(x?.id) === String(id)) || null;
  },
  getTriggerEvent(id: string): TriggerEventModel | null {
    return (db.triggerEvents || []).find((x: any) => String(x?.id) === String(id)) || null;
  },
  getCampaign(id: string): CampaignModel | null {
    return (db.campaigns || []).find((x: any) => String(x?.id) === String(id)) || null;
  },
  getComplaint(id: string): PatientComplaintModel | null {
    return (db.complaints || []).find((x: any) => String(x?.id) === String(id)) || null;
  },

  // ---- Analytics ----
  analytics(): FeedbackAnalyticsModel {
    return {
      totalForms: db.feedbackForms.length,
      totalResponses: 111,
      pendingFeedback: 32,
      totalCampaigns: db.campaigns.length,
      averageRating: 4.1,
      // NPS breakdown
      npsScore: 43,
      promoterCount: 68,
      passiveCount: 29,
      detractorCount: 14,
      formWiseSummary: db.feedbackForms.map((f: any, i: number) => ({
        formId: f.id,
        formName: f.formName || f.name || `Form ${i + 1}`,
        responseCount: [50, 15, 30, 16][i] ?? 10,
        averageRating: [4.4, 3.9, 4.2, 4.0][i] ?? 4.0,
        pendingCount: [18, 7, 5, 2][i] ?? 5,
      })),
      ratingTrends: [
        { period: 'Week 1', responseCount: 10, averageRating: 4.1 },
        { period: 'Week 2', responseCount: 18, averageRating: 4.3 },
        { period: 'Week 3', responseCount: 20, averageRating: 4.2 },
        { period: 'Week 4', responseCount: 17, averageRating: 4.4 },
        { period: 'Week 5', responseCount: 22, averageRating: 4.1 },
        { period: 'Week 6', responseCount: 24, averageRating: 4.5 },
      ],
      doctorWiseSummary: db.doctorSummaries,
      visitTypeWiseSummary: [
        { visitType: 'OPD', responseCount: 56, averageRating: 4.3, npsScore: 48, promoterCount: 32, passiveCount: 16, detractorCount: 8 },
        { visitType: 'Discharge', responseCount: 24, averageRating: 3.9, npsScore: 33, promoterCount: 14, passiveCount: 7, detractorCount: 3 },
        { visitType: 'Consultation', responseCount: 19, averageRating: 4.1, npsScore: 42, promoterCount: 12, passiveCount: 5, detractorCount: 2 },
        { visitType: 'Telemedicine', responseCount: 12, averageRating: 4.0, npsScore: 25, promoterCount: 6, passiveCount: 4, detractorCount: 2 },
      ],
      npsTrends: db.npsTrends,
    };
  },

  doctorSummaries(): DoctorFeedbackSummaryModel[] {
    return db.doctorSummaries;
  },

  npsTrends(): NpsTrendPoint[] {
    return db.npsTrends;
  },

  // ---- Mutations (simulate CRUD) ----
  upsertTriggerEvent(payload: AnyObj): TriggerEventModel {
    const id = String(payload?.id || guid(`tr-${Date.now()}`));
    const existingIndex = db.triggerEvents.findIndex((t: any) => String(t?.id) === id);
    const merged: any = {
      ...(existingIndex >= 0 ? db.triggerEvents[existingIndex] : {}),
      ...payload,
      id,
      createdDate: payload?.createdDate || (existingIndex >= 0 ? (db.triggerEvents[existingIndex] as any)?.createdDate : nowIso()),
    };
    if (existingIndex >= 0) db.triggerEvents[existingIndex] = merged;
    else db.triggerEvents.unshift(merged);
    return merged as TriggerEventModel;
  },
  deleteTriggerEvent(id: string): void {
    db.triggerEvents = (db.triggerEvents || []).filter((t: any) => String(t?.id) !== String(id));
  },

  upsertFeedbackForm(payload: AnyObj): FeedbackFormModel {
    const id = String(payload?.id || guid(`form-${Date.now()}`));
    const existingIndex = db.feedbackForms.findIndex((f: any) => String(f?.id) === id);
    const merged: any = {
      ...(existingIndex >= 0 ? db.feedbackForms[existingIndex] : {}),
      ...payload,
      id,
      formName: payload?.formName || payload?.name || payload?.code || (payload?.FormName ?? ''),
      name: payload?.name || payload?.formName || payload?.code || (payload?.FormName ?? ''),
      createdDate: payload?.createdDate || (existingIndex >= 0 ? (db.feedbackForms[existingIndex] as any)?.createdDate : nowIso()),
      language: payload?.language || (existingIndex >= 0 ? (db.feedbackForms[existingIndex] as any)?.language : 'en'),
      fields: payload?.fields || payload?.questions || (existingIndex >= 0 ? (db.feedbackForms[existingIndex] as any)?.fields : []),
      status: payload?.status || 'ACTIVE',
      isActive: payload?.isActive !== undefined ? payload.isActive : true,
    };
    if (existingIndex >= 0) db.feedbackForms[existingIndex] = merged;
    else db.feedbackForms.unshift(merged);
    return merged as FeedbackFormModel;
  },
  deleteFeedbackForm(id: string): void {
    db.feedbackForms = (db.feedbackForms || []).filter((f: any) => String(f?.id) !== String(id));
  },

  upsertCampaign(payload: AnyObj): CampaignModel {
    const id = String(payload?.id || guid(`camp-${Date.now()}`));
    const existingIndex = db.campaigns.findIndex((c: any) => String(c?.id) === id);
    const merged: any = {
      ...(existingIndex >= 0 ? db.campaigns[existingIndex] : {}),
      ...payload,
      id,
      totalSent: payload?.totalSent ?? (existingIndex >= 0 ? (db.campaigns[existingIndex] as any)?.totalSent : 0),
      totalDelivered: payload?.totalDelivered ?? (existingIndex >= 0 ? (db.campaigns[existingIndex] as any)?.totalDelivered : 0),
      totalResponded: payload?.totalResponded ?? (existingIndex >= 0 ? (db.campaigns[existingIndex] as any)?.totalResponded : 0),
      totalPending: payload?.totalPending ?? (existingIndex >= 0 ? (db.campaigns[existingIndex] as any)?.totalPending : 0),
    };
    if (existingIndex >= 0) db.campaigns[existingIndex] = merged;
    else db.campaigns.unshift(merged);
    return merged as CampaignModel;
  },
  deleteCampaign(id: string): void {
    db.campaigns = (db.campaigns || []).filter((c: any) => String(c?.id) !== String(id));
  },

  addEngagementMessage(payload: AnyObj): EngagementMessageModel {
    const id = String(payload?.id || guid(`eng-${Date.now()}`));
    const merged: any = {
      ...payload,
      id,
      deliveryStatus: payload?.deliveryStatus || 'Pending',
      scheduledAt: payload?.scheduledAt || nowIso(),
    };
    db.engagementMessages.unshift(merged);
    return merged as EngagementMessageModel;
  },

  registerComplaint(payload: AnyObj): PatientComplaintModel {
    const id = String(payload?.id || guid(`cmp-${Date.now()}`));
    const code = payload?.code || `CMP-${String(db.complaints.length + 1).padStart(4, '0')}`;
    const merged: any = {
      ...payload,
      id,
      code,
      complaintStatus: payload?.complaintStatus || 'REGISTERED',
      complaintAt: payload?.complaintAt || nowIso(),
      history: [...(payload?.history || []), { at: nowIso(), by: 'MockUser', action: 'REGISTERED' }],
      investigationNotes: payload?.investigationNotes || [],
      resolutionActions: payload?.resolutionActions || [],
      attachments: payload?.attachments || [],
    };
    db.complaints.unshift(merged);
    return merged as PatientComplaintModel;
  },
  updateComplaint(id: string, payload: AnyObj): PatientComplaintModel {
    const idx = db.complaints.findIndex((c: any) => String(c?.id) === String(id));
    if (idx === -1) {
      const created = { ...payload, id };
      const reg = prmSeed.registerComplaint(created);
      return reg;
    }
    const existing: any = db.complaints[idx];
    const merged: any = { ...existing, ...payload, id };
    db.complaints[idx] = merged;
    return merged as PatientComplaintModel;
  },
  complaintAction(id: string, patch: AnyObj, historyAction: string): PatientComplaintModel {
    const cur = prmSeed.getComplaint(id);
    if (!cur) {
      const created = prmSeed.registerComplaint({ id, description: 'Mock complaint', complaintStatus: 'REGISTERED' });
      return prmSeed.complaintAction(created.id!, patch, historyAction);
    }
    const merged: any = { ...cur, ...patch };
    merged.history = [...(merged.history || []), { at: nowIso(), by: 'MockUser', action: historyAction }];
    return prmSeed.updateComplaint(id, merged);
  },
};

export function prmSeedFacilityOdataResponse(): any {
  return {
    '@odata.count': 1,
    value: [
      {
        id: guid('facility-1'),
        name: 'SoftClinic Demo Facility',
        displayName: 'SoftClinic Demo Facility',
        facilityShortName: 'SC Demo',
        facilityLogo: '',
        base64LogoString: '',
        logoName: '',
      },
    ],
  };
}

