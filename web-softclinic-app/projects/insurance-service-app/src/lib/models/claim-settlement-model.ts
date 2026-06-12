import { EntityModel, ModeOfPayment } from 'pck-general-components';

export class ClaimSettlementModel extends EntityModel {
    insuranceRegistrationId: string;
    patientId: string;
    organizationId: string;
    facilityId: string;
    totalAmount: number;
    tdsPercentage: number;
    settlementClaimDetailsModel: SettlementClaimDetailsModel[];
    itemPayment: ModeOfPayment = new ModeOfPayment();
}


export class SettlementClaimDetailsModel {
    id: string;
    select: boolean;
    invoiceId: string;
    settlementId: string;
    registrationNo: string;
    claimNo: string;
    ipNo: string;
    ptnNo: string;
    name: string;
    invoiceDate: Date;
    invoiceDateDisplay: string;
    billAmount: Number;
    claimAmount: Number;
    balAmount: Number;
    receiptAmount: Number;
    tdsAmount: Number;
    receiptRemark: string;
}