import { EntityModel } from 'pck-general-components';

export class labresultcertification extends EntityModel {
    facilityId: string;
    facilityName: string = 'JVS Super Speciality Hospital';
    DepartmentId: string;
    DepartmentName: string = 'Laboratory Department';
    labLocationId: string;
    labLocationName: string = 'XXX Lab';
    fromDate: string;
    toDate: string;
    resultCertifyMode: string;
    normalResult: boolean;
    abnormalResult: boolean;
    all: boolean;
    crNumber: string = 'GEN001256';
    patientId: string;
    patientName: string = 'Mr. John Clive';
    age: string = '47 Years';
    gender: string = 'M';
    patientLocationId: string;
    patientLocationName: string;
    patientLocationDiagnosisDetailId: string;
    patientLocationDiagnosisDetailName: string;
    InvestigationId: string;
    InvestigationName: string;
    SampleNumber: string;
    GridFilterAll: boolean;
    GridFilterCertified: boolean;
    labresultentryDetail: labresultCertificationDetail[];
}

export class labresultCertificationDetail {
    id: string;
    requisitionId: string;
    profileId: string;
    InvestigationId: string;
    ParameterId: string;
    SubParameterId: string;
    sampleNo: string;
    resultType: string;
    resultValue: string;
    UOM: string;
    certified: boolean;
    repeat: boolean;
    Specimen: string;
    priority: string;
    enterRemark: string;
    certifyTimeRemark: string;
    entryRemark: string;
}