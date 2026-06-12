import { InvoicediscountModel, InvoiceMasterDetail, InvoicePayment, ModeOfPayment } from 'pck-general-components';
import { PatientInfo } from 'patient-service-app';
import { InvestigationResultEntryConfigurationDetail, ResultEntryTemplate } from './investigation-result-entry-configuration-detail';
import { PatregiModel } from './patregi-model';
import { Decimal } from "../typings/angular-l10n-decimal-stub";

export class RequisitionsModel extends PatientInfo {
    id: string;
    lastName: string;
    displayCode: string;
    facilityId: string;
    departmentId: string;
    clinicId: string;
    // appointmentId: string;
    resultRemark: string;
    serviceGroupId: string;
    entryRemarks: string;
    AgeCalculate: any;
    name: string;
    code: string;
    investigation: any = '';
    doctorName: string;
    result: string;
    certified: string;
    priority: string;
    createdAt: any;
    facilityName: string;
    departmentName: string;
    clinicName: string;
    invoiceId: string;
    invoiceCode: any;
    referredBy: string;
    quickReport: boolean;
    sampleCollect: boolean;
    collectionDate: Date;
    collectionTime: any;
    displayCollectionDatetime: string;
    reportcollectionCentre: string;
    reportWhatsapp: boolean;
    reportEmail: boolean;
    reportPrint: boolean;
    collectionMode: string;
    collectionDatetime: any;
    collectionText: string;
    collectionId: string;
    collectedBy: string;
    printSpecimen: boolean;
    externalLabSpecimen: boolean;
    externalLaboratory: string;
    specimenDescription: string;
    orderId: string;
    sampleCollectionHome: string;
    sampleCollectionBed: any;
    sampleCollectionLab: any;
    specimenDetails: RequisitionSpeciment[];
    specimenDetailsForStatusUpdate: RequisitionSpeciment[];
    sampleCollectionDate: any;
    sampleNumber: any;
    patientId: any;
    userId: any;
    labLocationId: string;
    labLocationName: string;
    crNumber: string;
    patientName: string;
    age: string;
    labresultentryDetail: any;
    status: string;
    checked: string;
    requisitionorderEntryDtl: OrderdetailModal[];
    invoicePayment: InvoicePayment;
    invoicePaymentDetails: ModeOfPayment[];
    invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();
    invoiceDiscount: InvoicediscountModel = new InvoicediscountModel();
    priorityText: string = 'R';
    sendToDetail: sendToDetail = new sendToDetail();
    collectionAddress: string;
    patregiDetails: PatregiModel = new PatregiModel();
    displayname: string;
    certifiedRemark: string;
    empid: string;
    createdAtDisplay: string;
    requisitonEntryDate: Date;
    rowColor: string;
    remarks: string;
    appointmentId: string;
    createInvoiceSing: string = "InRequisitionEntry";
    entryForm: string = "LAB"
    identificationTypeId: string;
    patientPersonalIdentificationDetails: PatientpersonalidentificationdetailsModel[] = [];
    patientInsuranceDetail: PatientinsurancedetailModel[] = [];
    organisationId: string;
    organizationName: string;
    requestFrom: string;
    eligibilityType: number = 1;
    discountData: any;
    allService: any;
    invoiceStatus: string;
    requisitionStatus: string; // only for UI
}

export class OrderdetailModal {
    id: string;
    srNo: number;
    investigationId: string;
    orderId: string;
    investigationName: string;
    description: string;
    price: number;
    rowIdentifier: string;
    serviceId: string;
    displayPrice: string;
    displayNet: string;
    displaytax: string;
    net: number;
    tax: number = 0.00;
    discountData: any;
    sampleGenerated: boolean = false;
    allService: any;
    code: string;
    profileId: string;
    specimenName: string;
    specimenId: string;
    reqStatus: string;
    requisitionStatus: string;
}
export class ResultEnryModel {
    id: string;
    checked: boolean = false;
    requisitionentryId: string;
    investigationId: string;
    investigation: any;
    profileId: string;
    profileName: string;
    parameterName: string
    parameterId: string;
    subParameterId: string;
    packageId: string;
    packageName: string;
    remarks: string;
    sampleNo: string;
    specimen: string;
    uom: string;
    uomName: string;
    result: string;
    certified: boolean;
    entered: boolean;
    entryRemarks: string;
    srNo: number;
    investigationName: string;
    isDDl: boolean = false;
    isText: boolean = false;
    type: string;
    codedResult: string;
    certifiedBy: string;
    certifiedOn: any;
    resultType: string;
    resultRemark: string;
    createdBy: string;
    createdAt: Date;
    filteredCodedDataList: any;
    priority: boolean;
    displaypriority: string;
    orderdate: any;
    referredBy: any;
    sequence: number = 0;
    reqDate: any;
    containerType: string;
    volume: number = 0;
    sampleName: string;
    containerTypeName: string;
    specimenResult: number = 0;
    sampleNumber: string;
    base64File: any;
    fileName: any;
    isWhatsapp: string;
    resultEntryConfigurationDetail: InvestigationResultEntryConfigurationDetail;
    filteredUOMDataList: any;
    dbcertified: boolean;
    derivedFormula: boolean = false;
    derivedFormulaID: any;
    rectify: boolean;
    isFILE: boolean = false;
    isFILEClass: string;
    isTemplate: boolean = false;
    templateData: ResultEntryTemplate[];
    isTemplateClass: string;
    repeat: boolean;
    oldresult: string;
    certifiedRemark: string;
    certifiedIndex: number;
    isMachine: boolean = false;
    entryCertifiedRequired: boolean = false;
    base64display: any;
    basestring64: any;
    fileNameSec: string;
    fileSize: any;
    fileType: string;
    uploadFileName: string;
    base64LogoString: string;
    sectionMasterId: string;
    facilityId: string;
    technicianId: string;
}

export class LabPrint {
    sectionName: string;
    investigationType: string;
    investigationId: string;
    investigationName: string;
    specimenSemple: string;
    specimenSempleName: string = '';
    data: ChildResultEntry[] = [];
    method: string;
    description: string;
    reportedBy: string;
    certifiedBy: string;
    technicianId: string;
    technicianName: string;
    approvedOn: any;
    registrationOn: any;
    visitNumberId: string;
    isTextFile: string = '';
    isTemplate: string = '';
    labSpecialtyName: string;
    doctorDegree: string;
    specialityName: string;
    facilityPrintRecord: string;
    designationName: string;
    isSign: string;
    signatureImageSing: string;
    isSignTechnician: string;
    signatureTechnicianImageSing: string;
    resultTypeSelection: boolean = true;
    registrationNo: string = '';
    entryRemarks: string = ''
}

export class ChildResultEntry {
    dataType: string;
    dataId: string;
    dataName: string;
    result: string;
    certified: boolean;
    units: string;
    rangeMode: string;
    rangeLoop: any;
    rangeFrom: string;
    rangeTo: string;
    freeText: string;
    method: string;
    entryRemarks: string = '';
    parameterChildData: ParameterChildData[] = [];////if datatype parameter in that case it will fill
}

export class ParameterChildData {
    dataType: string;
    dataId: string;
    dataName: string;
    result: string;
    certified: boolean;
    units: string;
    rangeLoop: any;
    rangeFrom: string;
    rangeTo: string;
    freeText: string;
    rangeMode: string;
    printReferenceRange: string;
    method: string;
    entryRemarks: string = '';
}

export class RequisitionSpeciment {
    id: string;
    requisitionEntryId: string;
    srNo: number = 0;
    specimen: string;
    containerType: string;
    specimenResult: number = 0;
    uom: string;
    uomName: string;
    sampleName: string;
    containerTypeName: string;
    speciment: string;
    specimenId: string;
    result: string;
    rePrint: boolean;
    entryRemarks: string;
    createdBy: string;
    createdAt: Date;
    sampleNumber: string;
    labSection: string;
    recieived: boolean;
    recieivedDateTime: any;
    accepted: boolean;
    acceptedDateTime: any;
    recollectRejection: boolean;
    reasonForRejectionId: string;
}
export class sendDetails {
    base64Result: any;
    requitsitionid: string;
    filename: string;
}

export class sendToDetail {
    id: string;
    requisitionEntryId: string;
    sendTo: string;
    sendBy: string;
    sendDate: any;
    sendTime: string;
}

export class previousResult {
    invsetigationName: any;
    result: string;
    uom: string;
    date: string;
}

export class SearchModel {
    facilityId: string;
    fromDate: Date;
    toDate: Date;
    visitType: any;
    crNumberdata: string;
    requisitionStatus: any;
}

export class Printstatus {
    facilityId: string;
    patientId: string;
    requisitionentryId: string;
    reqStatus: string;
    requisitionDate: any;
    sampleNumber: string;
}
export class PatientpersonalidentificationdetailsModel {
    id: string;
    patientId: string;
    srNo: number;
    identificationTypeId: string;
    identificationType: string;
    identificationNo: string;
    validTill: Date;
}

export class PatientinsurancedetailModel {
    id: string;
    patientId: string;
    sponsorType: string;
    organizationName: string;
    orgName: string;
    eligibilityName: string;
    policyHolderName: string;
    groupId: string;
    policyHolder: string;
    policy_no: string;
    percentage: boolean;
    deductible: boolean;
    coPayments: boolean;
    value: Decimal;
    amount: Decimal;
    sequenceNo: Decimal;
    billingSequence: Decimal;
    maximumAmountIpOp: Decimal;
    maximumAmountOpVisits: Decimal;
    availedAmountIpOp: Decimal;
    availedAmountOpVisits: Decimal;
    certificateNumber: Decimal;
    employee_no: Decimal;
    currency: Decimal;
    startDate: Date;
    endDate: Date;
    status: string = 'Active';
    srNo: number;
    iseditmode: boolean = false;
}
export class Patientinsurancedetail {
    id: string;
    patientId: string;
    sponsorType: string;
    eligibilityType: number = 1;
    organisationName: string;
    organisationId: string;
    orgName: string;
    status: string = 'Active';
    srNo: number;
    iseditmode: boolean = false;
}

