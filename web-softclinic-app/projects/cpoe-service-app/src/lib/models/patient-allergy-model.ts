import { Time } from '@angular/common';
import { EntityModel } from 'pck-general-components';

export class PatientAllergyModel extends EntityModel {

    patientId: string;
    visitNumberId: string;
    noKnowAllergies: boolean;
    freeText: boolean;
    allergyCategory: string = "00000000-0000-0000-0000-000000000000";
    allergyCategoryName: string = "";
    allergen: string = "00000000-0000-0000-0000-000000000000";
    allergenName: string = "";
    reactions: string = "00000000-0000-0000-0000-000000000000";
    reactionsName: string = "";
    addedReactions: string = "";
    severity: string = "00000000-0000-0000-0000-000000000000";
    severityName: string = "";
    onSetDateType: string = "";
    onSetDateTypeName: string = "";
    onsetdate: any;
    onSet: number;
    duration: string = "";
    durationName: string = "";
    informationSource: string = undefined;
    informationSourceName: string = "";
    resolvedDate: any;
    resolvedDateDisplay: any;
    commentorRemarks: string = "";
    recoredby: string = "00000000-0000-0000-0000-000000000000";
    recoredbyName: string = "";
    recorededByDateTime: any;
    recorededByDateTimeDisplay: any;
    recorededByTime: string;
    modifiedBy: string = "";
    modifiedByName: string = "";
    modifiedDateTime: any;
    modifiedDateTimeDisplay: any;
    modifiedTime: string;
    TerminologyId: string = "";
    TerminologyCode: string;
    createdAt: Date;
    displaycreatedAt: string;
    settlementDetail: any;
    diagnosisStatus: string;
    diagnosisStatusName: string;
    at: number = 0;
    orderdetails: PatientAllergyModel[];
    doctorId: any;
    orderAmount: any;
    facilityId: any;
    appointmentId: string;
    appointmentDate: string;
    doctorName: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    displayName: string;
    dob: any;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    visitTypeId: string;
    mobileNo: string;
    lastName: string;
    onlyaddress: string;
    isResolved: boolean = false;
    onSetType: string;
}
export enum onsetdate {
    'Year',
    'Month',
    'Day'
}

export class visitHistory {
    visitDateTime: any;
    patientId: string;
    appointmentId: string;
    portlet: portletObj;
}

export class portletObj {
    vitalData: any;
    chiefComplaintsData: any;
    allergyData: any;
    historyData: any;
    problemData: any;
    diagnosisReportData: any;
    labReportData: any;
    medicationdetails: any;
    otherOrderItemDetails: any;
    subjectiveObjectiveData: any;
    reviewSystemData: any;
    analysisPlanData: any;
    questionAnsCnt: any;
    followUpData: any;
    drawingPadData: any;
}

