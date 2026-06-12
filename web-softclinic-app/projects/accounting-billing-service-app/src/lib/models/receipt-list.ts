import { EntityModel } from "pck-general-components";

export class ReceiptList extends EntityModel {
    receiptNo: string;
    inoviceCode: string;
    receiptDate: any;
    patientName: string;
    patientCrNo: string;
    visitNo: string;
    amount: number;
    discountAmount: number;
    depositUtilized: number;
    paymentMode: string;
    preparedBy: string;
    appointmentId: string;
    patientId: string;
    invoiceId: string;
    amountDisplay: string;
    userName: string;
    depositUtilizedDisplay: string;
    discountDisplay: string;
    receiptFor: string;
    facilityId: string;
    showNegativeAmount: boolean;
    amountFooter: number;
    depositUtilizedFooter: number;
    discountFooter: number;
}

export class ReceiptFilterModel extends EntityModel {
    patientId: string;
    patientName: string;
    facilityId: string;
    fromDate: Date;
    toDate: Date;
    visitType: string;
    paymentType: string;
    statusType: string;
    preparedby: string;
    userId: any;
    consultentdoctorname: string;
}
