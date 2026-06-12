import { CommonDropdownModel, EntityModel } from 'pck-general-components';
import { portletObj } from './patient-allergy-model';

export interface ColumnComponentCpoeModel extends EntityModel {
    columnTitle: string;
    dataValue: string;
    orderBy: string;
    isDefaultColumn: boolean;
    visible: boolean;
    isDetailColumn: boolean;
    detailColumnClass: string;
    columnWidth: string;
    textAlign: string;
}

export class SummaryReportModel {
    historySummaryData: any;
    ChiefComplaintsData: any;
    vitalData: any;
    allergyData: any;
    problemData: any;
    diagnosisReportData: any;
    labReportData: any;
    medicationdetails: any;
    otherOrderItemDetails: any;
    subjectiveObjectiveData: any;
    reviewSystemData: any;
    analysisPlanData: any;
    subData: any;
    objData: any;
    doctorDegree: any;
    patientid: any;
    appointmentId: any;
    visitNumberId: any;
    doctorId: any;
    facility: any;
    showData: any;
    visible: any;
    vitalSummary: any;
    allergySummary: any;
    analysisSummary: any;
    chiefComplainSummary: any;
    diagnosisSummary: any;
    historySummary: any;
    labReportSummary: any;
    medicationSummary: any;
    otherOrderSummary: any;
    problemSummary: any;
    reviewSystemSummary: any;
    subObjSummary: any;
    followUpSummary: any;
    billingSummary: any;
    followUpData: any;
    questionAnsCnt: any;
    displayDate: any;
    soapNoteTemplateName: any;
    facilityAddress: any;
    doctorItem: any;
    degreeData: any;
    specialityName: any;
    specialityData: any;
    patentPrifexData: any;
    DoctorItems: any;
    language: any;
    facilityPrintRecord: any;
    patientdetail: any;
    patientAddress: any;
    appointmentDetail: any;
    registrationDate: any;
    doctor: any;
    followupDate: any;
    startTime: any;
    nextAppointmentDetail: any;
    jsonvalue: any;
    Latestitem: any;
    patientItem: any;
    QRJson: any;
    consumableData: any;
    addmissionDetail: any;
    admissionno: string;
    admissionDate: any;
    dischargeDate: any;
    addmissionRefBy: string;
    facilityImage: any;
    refractionData: any;
    refractionSummary: any;
    signedBy: string;
}

export class VisitHistoryModel {
    columnData: ColumnComponentCpoeModel[] = [];
    portletIds: any;
    patientId: any;
    appointmentId: any;
    visitNumber: any;
    vBindDate: any;
    appIds: any;
    SelectSnapshotColumns: any;
    selectedSnapshotColumnIds: any;
    visitDateTime: any;
    portlet: portletObj;
    vitalSignParameterNameData: any;
}

export class PortletNameModel {
    vital: string = "Vital Signs Review And Recording";
    diagnosis: string = "Diagnosis And Problem List Review And Recording";
    riviewOfSystem: string = "Review Of Systems";
    subjectiveObjective: string = "Objective / Physical Examination";
    documents: string = "Documents (Soap Notes / Uploaded Documents)";
    chiefComplaint: string = "Chief Complaints";
    assesmentPlan: string = "Assessment And Plan";
    allergy: string = "Allergy";
    histories: string = "Histories";
    labReport: string = "Lab Report";
    medications: string = "Medications";
    otherOrder: string = "Other Orders";
    problems: string = "Problems";
    followUp: string = "Follow Up";
    drawingPad: string = "Drawing Pad";
    billing: string = "Billing";
    refractionCorrection: string = "Refraction Correction";
    doctorWebCamera: string = "Capture";
}

export class CustomePortletName {
    vital: String = "Vital Signs Review And Recording";
    diagnosis: String = "Diagnosis And Problem List Review And Recording";
    riviewOfSystem: String = "Review Of Systems";
    subjectiveObjective: String = "Objective / Physical Examination";
    documents: String = "Documents (Soap Notes / Uploaded Documents)";
    chiefComplaint: String = "Chief Complaints";
    assesmentPlan: String = "Assessment And Plan";
    allergy: String = "Allergy";
    histories: String = "Histories";
    labReport: String = "Lab Report";
    medications: String = "Medications";
    otherOrder: String = "Other Orders";
    problems: String = "Problems";
    followUp: String = "Follow Up";
    drawingPad: String = "Drawing Pad";
    billing: String = "Billing";
    refractionCorrection: String = "Refraction Correction";
    doctorWebCamera: string = "Capture";
}

export class SoapNotesCommonModel {
    closeDisabled: boolean = false;
    jsonvalue: any;
    facilityName: string;
    vitalName: string;
    eventSave: any;
    htmltopdfstring: any;
    htmlData: any;
    pdffilename: any;
    isSignButton: boolean;
    disabledownaloadradio: boolean;
    disableemaildradio: boolean;
    IsPreview: boolean;
    hideIsPreview: boolean;
    htmltstylestring: string;
    footer: string;
    headerarray: string;
    printBy: any;
    currentdate: string;
    footerarray: string;
    jsonvalueurl: any;
    templateButtonDisable: boolean = false;
    pageCss: string;
    durationadddata: string;
    frequencyadddata: string;
    directionmastersData: CommonDropdownModel[] = [];
    frequencymastersData: CommonDropdownModel[] = [];
    durationmastersData: CommonDropdownModel[] = [];
    routeOfAdministrationData: CommonDropdownModel[] = [];
    UomAddData: CommonDropdownModel[] = [];
    uomddisplaydata: string;
    DrugFormData: CommonDropdownModel[] = [];
    DrugFormdisplaydata: string;
    moduleName: string = "Visit Summary";
    isTemplateData: boolean = false;
    summaryTemplData: any = [];
    isViewMode: boolean;
    serviceGroupList: any;
    consumableData: any = [];
    serialized: boolean;
    soapNoteType: string;
}