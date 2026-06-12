import { CommonDropdownModel, EntityModel } from 'pck-general-components';
import { MedicationdetailsModel } from './medicationdetails-model';
import { VitalReportData } from './patient-vital-sign-recording-and-reviewing-model';

export class DwbLandingScreenModel extends EntityModel {
    fromDate: Date;
    toDate: Date;
    facilityId: string;
    patientId: string;
    gender: string;
    CrNo: string;
    appointmentStatus: string;
    ageCalculation: string;
    registrationDate: string;
    patientName: string;
    doctorId: string = "";
    departmentId: string;
    clinicId: string;
    appointmentId: string;
    visitNumberId: string;
    visitNumber: string;
    facilityName: string;
    forwardDoctorId: string;
    email: string;
    message: string;
    forwardFor: string;
    soapNotesDate: string;
    soapNotesDateDisplay: string;
    soapNotesTime: any;
    forwardCreartedAt: any;
    forwardCreartedAtDisplay: any;
    IsInvoice: any;
    primaryConsultant: string;
    userid: string;

}
export declare class CommonDropdownWithCodeModel {
    id: string;
    name: string;
    code: string;
    displayName: string;
}

export interface DwdActivityTreeData {
    name: string,
    id: string,
    children: DwdActivityTreeData[];
    hasChild?: boolean;
    expanded?: boolean;
    isLoading?: boolean;
}
export class ReportItem {
    assesmentPlan: any;
    chiefComplaints: any;
    physicalExamination: any;
    presentingIllness: any;
    reviewOfSystem: any;
    allerigiesReportData: any = [];
    diagnosiData: any = [];
    documentReportData: any = [];
    diagnosisReportData: any = [];
    vitalReportData: VitalReportData[] = [];
    medicationData: any;
    medicationdetails: MedicationdetailsModel[];
    vitalDetail: any = [];
    diagnosesOrProblemListData: any;
    documentData: any = [];
}