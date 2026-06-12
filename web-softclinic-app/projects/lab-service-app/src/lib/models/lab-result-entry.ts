import { EntityModel } from 'pck-general-components';
import { OrderdetailModal } from './requisitions-model';

export class labresultentry extends EntityModel {
    facilityId: string;
    facilityName: string;
    departmentId: string;
    departmentName: string;
    labLocationId: string;
    labLocationName: string;
    crNumber: string;
    patientId: string;
    patientName: string;
    age: string;
    gender: string;
    AgeCalculate: any;
    clinicName: string;
    labresultentryDetail: labresultentryDetail[];
    requisitionorderEntryDtl: OrderdetailModal[];
    resultRemark: string = '';
    sampleNumber: string;
    certified: string;
    repeat: string;
    certifiedRemark: string;
    repeatDisable: boolean = false;
    entryCertifiedRequired: boolean = false;
    dtlSampleNumber: string;
}

export class labresultentryDetail {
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
    Specimen: string;
    entered: boolean;
    certified: boolean;
    entryRemark: string;
    repeat: string;
    certifiedRemark: string;
}