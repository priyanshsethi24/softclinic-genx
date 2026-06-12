import {
    EntityModel,
    LabordersModel,
    OrderdetailModel,
} from "pck-general-components";
import { AnalysisPlanModel } from "./analysis-plan-model";
import { DiagnosisdetailModel } from "./diagnosisdetail-model";
import { MedicationdetailsModel } from "./medicationdetails-model";
import { ProblemdetailModel } from "./problemdetail-model";
import { SoapNoteChiefComplaintsModel } from "./soapnotechiefcomplaints-model";

export class PatientConsultationSoapNotesModel extends EntityModel {
    patientId: string;
    doctorId: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: Date;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    mobileNo: string;
    doctorName: string;
    displayCode: string;
    emailId: string;
    age: string;
    bloodGroup: string;
    guardianMobileNo: string;
    patientTypeName: string;
    templateId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    soapNoteType: string;
    statusDisplay: string = "";
    portletDetails: PortletDetails[] = [];
    patientConsultationSoapNotesSeqs: PatientConsultationSoapNotesSeqs;
    isSigned: boolean = false;
    ageCalculation: any;
    registrationDate: any;
    portletsIds: any;
    AgeCalculate: any;
    appointmentDate: any;
    appoitmentFullDate: string;
    startTime: any;
    visitDuration: string;
    template: string;
    actionType: string;
    userId: string;
    portletId: string;
    signedBy: string;
    serialized: boolean;
    roundNo: any;
    isGenerateNewRoundNote: boolean = false;
    printType: string;
    soapNoteTypeApi: string;
    fromDate: any;
    toDate: any
    roundNoteNos: any
    printFormat: string;
    selectedSections: any;
    provisionalDiagnosis: string;
    differentialDiagnosis: string;
    finalDiagnosis: string;
    prepareById?: string;
}
export class DocumentsModel {
    timeOfService: string;
    subject: string;
    notesType: string;
    author: string;
    authorId: string;
}
export class allergyReport {
    allergy: string;
    reaction: string;
    severity: string;
    status: string;
    recordedDate: string;
    onsetdate: string;
}
export class DynemicModel {
    question: any;
    answer: any;
    answerList: any;
    dateAnswer: any;
    sentenceToAppears: any;
    sentenceToAppearList: any;
    speciality: any;
    rowHeader: any;
}
export class PortletDetails {
    id: string;
    patientConsultationSoapNotesId: string
    portletId: string;
    dynemicPortletValue: any;
    specialityId: string;
    specialityType: string;
    CreatedAt: any;
}
export class PatientConsultationSoapNotesSeqs {
    id: string;
    code: string;
    patientId: string;
    templateId: string;
    visitNumberId: string;
    appointmentId: string;
    visitTypeId: string;
    soapNotesDate: Date;
    soapNotesTime: string;
    isSigned: boolean;
    doctorId: string;
    signedBy?: string;
    portletsIds: string;
    pdfFile: string;
    patientConsultationSoapNotesId: string;
    serialized: boolean;
    soapNoteType: string;
    portletDetailsIp: PortletDetailIp[] = [];
}
export class PortletDetailIp {
    id: string;
    patientConsultationSoapNotesSeqId: string;
    portletId: string;
    dynemicPortletValue: any;
    specialityId: string;
    specialityType: string;
}
export class ChildDataModel {
    isEdit: boolean = false;
    checked: boolean;
    name: string;
}
export class LoadTemplateModel {
    chiefComplain: SoapNoteChiefComplaintsModel[] = [];
    diagnosis: DiagnosisdetailModel[] = [];
    problems: ProblemdetailModel[] = [];
    analysisAndPlan: AnalysisPlanModel;
    medicationdetails: MedicationdetailsModel[] = [];
    otherOrder: LabordersModel[] = [];

    OrderdetailForSaveMedication: OrderdetailModel;
}
