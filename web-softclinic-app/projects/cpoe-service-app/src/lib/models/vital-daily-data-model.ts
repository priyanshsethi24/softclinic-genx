export interface VitalDailyDetailDTO {
  id: string;
  vitalDailyDataId: string;
  vitalId: string;
  value: string;
}

export interface VitalDailyDataDTO {
  id: string;
  name?: string;
  status?: string | null;
  displayName?: string;
  code?: string;
  tenantId?: string | null;
  patientId: string;
  admissionId: string;
  date: string | Date;
  timeSlot: string;
  vitalDailyDetails: VitalDailyDetailDTO[];
}

