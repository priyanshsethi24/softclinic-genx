/** Patient interaction — matches backend PatientInteractionDto */
export interface InteractionModel {
  id?: string;
  name?: string;
  code?: string;
  status?: string;
  patientId?: string;
  uhid?: string;
  channel?: string;
  interactionType?: string;
  direction?: string;
  subject?: string;
  summary?: string;
  interactionAt?: string;
  durationSeconds?: number;
  departmentId?: string;
  handledBy?: string;
  visitId?: string;
  appointmentId?: string;
  contactNumber?: string;
  emailAddress?: string;
  interactionStatus?: string;
  notes?: InteractionNoteModel[];
}

export interface InteractionNoteModel {
  id?: string;
  patientInteractionId?: string;
  noteText?: string;
  createdBy?: string;
  createdAt?: string;
}

export type InteractionChannel = 'PHONE' | 'EMAIL' | 'WHATSAPP' | 'WALK_IN' | 'PORTAL' | 'CHATBOT' | 'VIDEO_CALL';
export type InteractionType = 'CALL' | 'EMAIL' | 'CHAT' | 'VISIT' | 'INQUIRY' | 'FOLLOW_UP' | 'COMPLAINT' | 'OTHER';
export type InteractionDirection = 'INBOUND' | 'OUTBOUND';
