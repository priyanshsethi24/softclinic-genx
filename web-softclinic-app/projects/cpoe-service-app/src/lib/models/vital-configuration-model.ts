export interface VitalConfigurationDetailDTO {
  id: string;
  vitalConfigurationId: string;
  vitalId: string;
  minValue: number;
  maxValue: number;
  activeStatus: boolean;
}

export interface VitalConfigurationDTO {
  id: string;
  name?: string;
  status?: string;
  displayName?: string;
  code?: string;
  tenantId?: string | null;
  facilityId?: string;

  admissionId: string;
  patientId: string;
  time: string; // ISO string
  vitalConfigurationDetails: VitalConfigurationDetailDTO[];
}

