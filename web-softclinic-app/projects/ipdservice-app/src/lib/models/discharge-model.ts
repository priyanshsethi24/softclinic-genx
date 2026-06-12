import { EntityModel } from 'pck-general-components';
import { PatientInfo } from 'patient-service-app';

export class Discharge extends PatientInfo {
    id: string;
    lastName: string;
    displayCode: string;
    ///admissionId: string = 'fa86d166-f90e-4b15-a8a9-aecfd4e004cb';
    patientCRcode: string;
    code: string;
    doctorId: string;
    patientId: string;
    patientName: String;
    dob: any;
    mobileNo: string;
    pcode: string;
    admissionId: string;
    name: string;
    status: string = 'ACTIVE';
    checked: boolean;
    admissionMode: string = "Normal";
    ageGender: string;
    ageGenderCombine: string;
    dateAdmission: any;
    timeAdmission: any;
    billingClass: string;
    dischargeDate: any;
    dischargeType: any = "NORMAL";
    facilityId: string;
    facilityname: string;
    admissionStatus: string;
    admissionInfoType: string;
    eligibility: string;
    crNumber: string;
    combineName: String;
    admittingConsultantName: string;
    edod: string;
    //admission information
    admissionType: string;
    admittingConsultantId: string;
    admissionDate: any;
    admissionTime: any;
    expectedLengthOfDays: string;
    wardId: string;
    wardName: string;
    roomId: string;
    roomName: String;
    bedClassId: string;
    bedClassName: string;
    bedId: string;
    bedName: string;
    patientCondition: string;
    dischargeDatetime: any;
    dischargeTime: any;
    prefixnName: string;
    dischargeDetailModel: DischargeDetailModel[];
    dischargeRemarksModel: DischargeRemarksModel;
    dischargeDocument: DischargeDocument[];
    dischargeDeathDetailModel: DischargeDeathDetailModel;
    dischargeBillClearanceDetailModel: DischargeBillClearanceDetailModel;
    dischargePhysicalDischargeDetailModel: DischargePhysicalDischargeDetailModel;
}
export class DischargeRemarksModel {
    id: string;
    admissionId: string;
    remarks: string;
    isAuthorizationFromPatient: boolean;
    approvedConsultant: string;
    reportedDate: any;
    reportedTime: any;
}
export class DischargeDeathDetailModel {
    id: string;
    admissionId: string;
    declarationDate: any;
    declarationTime: any;
    declaredBy: string;
    isDeathCertificateIssued: boolean = false;
    isMortuary: string = "No";
    reasonForDeath: string;
    remarks: string;
    //issued: boolean;
    dischargeDate: any;
    admissionDate: any;
}
export class DischargeBillClearanceDetailModel {
    id: string;
    admissionId: string;
    isClearanceWithAuthorization: boolean;
    authoriserBy: string;
    remarks: string
}
export class DischargePhysicalDischargeDetailModel {
    id: string;
    admissionId: string;
    isDischargeSummaryPrepared: boolean;
    folloupDate: any;
    referredBy: string;
    referredByName: string;
}
export class SearchModel {
    facilityId: string;
    fromDate: Date;
    toDate: Date;
    wardId: string;
    consultantId: string;
}
export class DischargeDetailModel {
    id: string;
    keyIndex: number;
    admissionId: string;
    detailKey: string;
    isChecked: boolean;
    detailkeyId: string;
    dischageDatetime: any;
    dischagedisplayDatetime: string;
    dischageInitiatedBy: string;
    dischageInitiatedByName: string;
}
export class DischargeDocument {
    dischargeId: string;
    imageName: string;
    imgbase64: string;
    imagePath: string;
}