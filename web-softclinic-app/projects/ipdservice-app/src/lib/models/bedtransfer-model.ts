import { EntityModel } from 'pck-general-components';
export class BedtransferModel extends EntityModel {
    id: string;
    name: string;
    displayName: string;
    code: string;
    displayCode: string;
    patientId: string;
    patientName: String;
    firstName: string;
    lastName: string;
    gender: string;
    ageGender: string;
    motherCrNo: string;
    dob: any;
    mobileNo: string;
    address: string;
    admissionNo: string;
    admissionId: string;
    transferType: string;
    transferTypeName: string;
    requestedDate: any;
    requestedTime: any;
    requestedDateTime: string;
    transferReason: string;
    transferStatus: string;
    transferStatusName: string;
    addmittingConsultantName: string;
    facilityId: any;
    fromFacilityId: string;
    fromWardId: string;
    fromRoomId: string;
    fromBedClassId: string;
    fromBedId: string;


    toFacilityId: string;
    toWardId: string;
    toRoomId: string;
    toBedClassId: string;
    toBedId: string;

    retainBed: boolean;
    declineReason: string;
}

export class SearchTransferModel {
    facilityId: string;
    transferType: Date;
    requestStatus: Date;
    admissionNo: string;
}

