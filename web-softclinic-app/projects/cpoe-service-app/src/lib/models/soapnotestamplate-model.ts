import { EntityModel } from 'pck-general-components';
import { TamplateSectionBlockDetailsModel } from './tamplate-section-block-details-model';
import { PatientConsultationSoapNotesSeqs } from './patient-consultation-soap-notes-model';
export class SoapnotestamplateModel extends EntityModel {

    displayText: string = "";
    departmentSpecific: boolean;
    clinicSpecific: boolean;
    department: string = "";
    clinic: string = "";
    baseTamplate: boolean;
    confidential: boolean;
    applicableGender: string = "BOTH";
    facility: any;
    confidentialType: string = "";
    active: boolean = true;
    tamplatesectionblockdetail: TamplateSectionBlockDetailsModel[];
    patientConsultationSoapNotesSeq: PatientConsultationSoapNotesSeqs;
    code: string;
    printTitle: string;
    tenantId: any;
    visitType: string = "OUTPATIENT";
    soapNoteType: string = "GENERAL";
    serialized: boolean = false;
    facilityId: string;
    //roundNo: any;
    ////nursing: string;
}

export class RadiologyRequisitionModel extends EntityModel {
    crNo: string;
    patientName: string;
    admissionId: string;
    invoiceId: string;
    patientInTime: Date;
    patientOutTime: Date;
    investigationId: string;
    sericeGroupId: string;
    serviceId: string;
    facilityId: string;
    entryDateTime: Date;
    certifyDateTime: Date;
    certifyUserId: string;
    deCertifyCount: number;
    lastDecertifyDateTime: Date;
    lastDecertifyUserId: string;
    resultData: string;
    radiologyStatus: string;
    doctorId: string;
    doctorName: string;
}