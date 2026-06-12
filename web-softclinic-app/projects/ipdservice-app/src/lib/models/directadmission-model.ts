import { PatientInfo } from 'patient-service-app';
export class DirectAdmission extends PatientInfo {
    id: string;
    code: string;
    name: string;
    doctorId: string;
    status: string = 'ACTIVE';
    checked: boolean;
    patientId: string;
    patientName: String;
    admissionMode: string = "Normal";
    ageGender: string;
    ageGenderCombine: string;
    dateAdmission: any;
    timeAdmission: any;
    billingClass: string;
    dischargeDate: any;
    dischargeType: string;
    admissionStatus: string;
    /** Raw enum id from API (e.g. ADMITTED) before displayName mapping */
    admissionStatusCode?: string;
    cancellationReason: string;
    admissionInfoType: string;
    eligibility: string;
    crNumber: string;
    combineName: String;
    admittingConsultantName: string;
    edod: any;
    visitTypeId: string;
    firstName: string;
    motherCrNo: string;
    displayCode: string;
    dob: any;
    gender: string;
    mobileNo: string;
    address: string;
    imagePath: any;
    //admission information
    admissionType: string;
    admittingConsultantId: string;
    admissionDate: any;
    admissionTime: any;
    expectedLengthOfDays: string;
    facilityId: string;
    wardId: string;
    wardName: string;
    roomId: string;
    roomName: String;
    bedClassId: string;
    bedId: string;
    bedName: string;
    userid: string;
    patientCondition: string;
    prefixnName: string;
    organisationId: string;
    admissionTypeName: string;
    packageDetails: AdmissionPackageModel[];
    accompaninedDetail: AdmissionAccompaniedDetailsModel[];
    otherConsultant: AdmissionConsultantModel[];
    referralDetail: AdmissionReferralDetailsModel;
    documentDetail: AdmissionDocumentDetailsModel;
    notesDetail: AdmissionNotesModel;
    admissionEligibility: AdmissionEligibilityModel[] = [];
    mlcDetail: AdmissionMLCDetailsModel;
    requireMLCDetails: boolean = false;
}
export class AdmissionAccompaniedDetailsModel {
    id: string;
    admissionId: string;
    prefixId: string = "00000000-0000-0000-0000-000000000000";
    personName: string;
    age: string;
    gender: string;
    relationship: string;
    relationshipName: string;
    address: string;
    mobilePhone: string;
    officePhone: string;
    homePhone: string;
    emailId: string;
    iseditmode: boolean;
}

export class AdmissionReferralDetailsModel {
    id: string;
    patientId: string;
    admissionId: string;
    referredBy: string;
    referredByName: String;
}

export class AdmissionDocumentDetailsModel {

}

export class AdmissionNotesModel {
    id: string;
    admissionId: string;
    notes: string;
}

export class AdmissionConsultantModel {
    id: string;
    admissionId: string;
    consultantId: string;
    consultantName: string;
    consultantRole: string;
    departmentName: string;
    speciality: string;
}

export class visitHistoryModel {
    appointmentDate: any;
    visitAdmission: string;
    consultantAdmissionType: string;
    visitType: string;
    consultantId: string = "";
    consultantName: string;
    dischargeDate: string = "";
}

export class SearchModel {
    facilityId: string;
    fromDate: Date;
    toDate: Date;
    wardId: string;
    consultantId: string;
    admissionstatus: string;
}

export class AdmissionEligibilityModel {
    id: string;
    admissionId: string;
    organisationName: string;
    active: string = 'InActive';
    employeeNo: string;
    policyNo: string;
    sequence: string;
    policyName: string;
    policyStartDate: string;
    policyEndDate: string;
    eligibilityType: number = 1;
    organisationId: string;
    patientOrganizationName: string;
    policyHolderRelation: string;
    certificateNumber: string;
    policyHolderName: string;
    policyStartDateDisplay: string;
    policyEndDateDisplay: string;
    tpiId: string;
}

export class AdmissionPackageModel {
    id: string;
    admissionId: string;
    packageId: string;
    packageType: string;
    packageTypeName: string;
    startDate: Date;
    endDate: Date;
    status: string = 'ACTIVE';
    description: string;
}

export class AdmissionMLCDetailsModel {
    id: string;
    admissionId: string;
    code: string;
    mlcNo: string;
    noticeDate: any;
    noticeTime: string;
    firNo: string;
    esicInsuranceNo: string;
    examinationDate: any;
    examinationTime: string;
    returnJoiningDate: any;
    absentDays: number;
    broughtBy: string;
    informedToPolice: boolean = false;
    declarationRequired: boolean = false;
    policeStation: string;
    place: string;
    policeDetails: string;
    causeOfAccident: string;
    natureOfInjury: string;
    accompaniedByPC: string;
    forceDescription: string;
    identificationMark1: string;
    identificationMark2: string;
    woundDetails: WoundDetailModel[] = [];
}

export class WoundDetailModel {
    id: string;
    mlcDetailId: string;
    descriptionOfWound: string;
    dimension: string;
    ageOfWound: string;
    causativeWeapon: string;
    simpleGrievous: string;
}