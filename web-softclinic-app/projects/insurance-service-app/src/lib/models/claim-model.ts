import { EntityModel } from 'pck-general-components';

export class ClaimModel extends EntityModel {
    insuranceRegistrationId: string;
    patientId: string;
    admissionId: string;
    organizationId: string;
    facilityId: string;
    claimDetails: ClaimDetails[];

    firstName: string;
    middleName: string;
    lastName: string;
    displayCode: string;
    doctorName: string;
    dob: any;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    mobileNo: string;
    imagePath: any;
    tpiDetails: string;
}


export class ClaimDetails {
    id: string;
    invoiceId: string;
    settlementId: string;
    invoiceCode: string;
    invoiceDate: Date;
    invoiceDateDisplay: string;
    billAmount: Number;
    unPaidAmount: Number;
    preClaimAmount: Number;
    balAmount: Number;
    claimAmount: Number;
    remark: string;
}