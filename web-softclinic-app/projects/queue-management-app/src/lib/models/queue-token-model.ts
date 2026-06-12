/** API returns tokenId (TokenDto.TokenId); mirror into id for templates and API actions. */
export function normalizeQueueTokenRow<T extends QueueTokenModel>(row: T): T {
    const r = row as any;
    if (r.tokenId != null && r.tokenId !== '') r.id = r.tokenId;
    // Some responses use PascalCase; templates expect camelCase.
    if (!r.patientName && r.PatientName) r.patientName = r.PatientName;
    if (!r.patientCrNumber && r.PatientCrNumber) r.patientCrNumber = r.PatientCrNumber;
    if (!r.patientMobileNumber && r.PatientMobileNumber) r.patientMobileNumber = r.PatientMobileNumber;
    if (!r.patientId && r.PatientId) r.patientId = r.PatientId;
    if (!r.doctorName && r.DoctorName) r.doctorName = r.DoctorName;
    if (!r.departmentName && r.DepartmentName) r.departmentName = r.DepartmentName;
    if (!r.clinicName && r.ClinicName) r.clinicName = r.ClinicName;
    if (!r.facilityName && r.FacilityName) r.facilityName = r.FacilityName;
    if (!r.tokenStatus && r.TokenStatus) r.tokenStatus = r.TokenStatus;
    if (!r.tokenNumber && r.TokenNumber) r.tokenNumber = r.TokenNumber;
    if (r.queuePosition == null && r.QueuePosition != null) r.queuePosition = r.QueuePosition;
    if (!r.counterNo && r.CounterNo) r.counterNo = r.CounterNo;
    return row;
}

export interface QueueTokenModel {
    id: string;
    tokenId?: string;
    tokenNumber: string;
    tokenStatus: string;
    priority: string;
    patientId: string;
    patientName: string;
    patientCrNumber: string;
    patientMobileNumber: string;
    doctorId: string;
    doctorName: string;
    specialtyId: string;
    specialtyName: string;
    departmentId: string;
    departmentName: string;
    /** Clinic (location) from CPOE + General Master */
    clinicId?: string;
    clinicName?: string;
    facilityName?: string;
    appointmentId: string;
    arrivalTime: Date;
    callTime: Date;
    completionTime: Date;
    counterNo: string;
    queuePosition: number;
    notes: string;
    transferredFromTokenId: string;
    transferReason: string;
    estimatedWaitTime: number;
    createdAt: Date;
}

export interface GenerateTokenRequest {
    patientId: string;
    doctorId: string;
    specialtyId?: string;
    departmentId?: string;
    departmentName?: string;
    priority?: string;
    counterNo?: string;
    notes?: string;
}

export interface GenerateTokenFromAppointmentRequest {
    appointmentId: string;
    patientId: string;
    doctorId: string;
    /** Medical / service specialty when applicable */
    specialtyId?: string;
    /** CPOE appointment department — token prefix + queue sequence */
    departmentId?: string;
    departmentName?: string;
    counterNo?: string;
}

export interface CallNextRequest {
    doctorId: string;
}

export interface CallSpecificRequest {
    tokenId: string;
}

export interface CompleteTokenRequest {
    tokenId: string;
}

export interface SkipTokenRequest {
    tokenId: string;
    reason: string;
}

export interface NoShowRequest {
    tokenId: string;
    reason: string;
}

export interface RequeueRequest {
    tokenId: string;
}

export interface TransferQueueRequest {
    tokenId: string;
    toDoctorId?: string;
    toSpecialtyId?: string;
    toDepartmentId?: string;
    /** Lab | Radiology | Pharmacy | Billing | Registration — server maps to QueuePrefix.Code (LAB/RAD/PHM/BILL/REG). */
    toDepartmentCode?: string;
    reason: string;
}

export interface CancelRequest {
    tokenId: string;
    reason: string;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface DisplayBoardResponse {
    currentToken?: QueueTokenModel;
    nextTokens: QueueTokenModel[];
    totalWaiting: number;
    totalCompleted: number;
    doctorName: string;
    counterNo: string;
    lastUpdated: Date;
}

export interface QueueStatistics {
    doctorId: string;
    doctorName: string;
    totalTokens: number;
    waitingTokens: number;
    calledTokens: number;
    completedTokens: number;
    skippedTokens: number;
    noShowTokens: number;
    averageWaitTime: number;
    averageConsultationTime: number;
    date: Date;
}

export interface RecallRequest {
    tokenId: string;
}

export interface DoctorRoomDisplayModel {
    doctorId: string;
    doctorName: string;
    /** Counter / room label shown outside cabin */
    counterNo: string;
    /** When API sends department (OPD name, etc.) */
    departmentName?: string;
    nowServing: string;
    nowServingPatientName: string;
    nextTokenNumbers: string[];
    totalWaiting: number;
    lastUpdated: Date;
}

export interface LedDisplayModel {
    items: LedDisplayItemModel[];
    lastUpdated?: Date;
}

export interface LedDisplayItemModel {
    counterNo: string;
    roomName: string;
    nowServing: string;
    /** Next token in queue for this counter (when API provides it) */
    nextToken?: string;
    patientName: string;
    doctorName: string;
    departmentName: string;
}

export interface DepartmentQueueModel {
    departmentId: string;
    departmentName: string;
    totalWaiting: number;
    totalCalled: number;
    totalCompleted: number;
    tokens: QueueTokenModel[];
}

export interface ReportResponseModel {
    fromDate: Date;
    toDate: Date;
    totalTokens: number;
    completedTokens: number;
    skippedTokens: number;
    noShowTokens: number;
    cancelledTokens: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
    departmentWise: DepartmentReportModel[];
    doctorWise: DoctorReportModel[];
    dailyTokenCounts: DailyTokenCountModel[];
}

export interface DepartmentReportModel {
    departmentId: string;
    departmentName: string;
    totalTokens: number;
    completedTokens: number;
    skippedTokens: number;
    noShowTokens: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
}

export interface DoctorReportModel {
    doctorId: string;
    doctorName: string;
    totalTokens: number;
    completedTokens: number;
    skippedTokens: number;
    noShowTokens: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
}

export interface DailyTokenCountModel {
    date: Date;
    totalTokens: number;
    completedTokens: number;
    skippedTokens: number;
    noShowTokens: number;
}
