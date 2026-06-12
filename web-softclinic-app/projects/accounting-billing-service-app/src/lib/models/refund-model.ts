import { EntityModel, InvoicePayment, ModeOfPayment } from 'pck-general-components';
import { DepositModel } from './deposit-model';

export class RefundModel extends EntityModel {
    id: string;
    cancellationMasterId: string;
    refundNumber: string;
    refundAmount: number;
    refundDateTime: any = new Date();
    displayrefundDateTime: any;
    refundTime: any;
    refundBy: string;
    location: string;
    depositAmount: number;
    adjustedAmount: number;
    patientId: string;
    doctorId: string;
    doctor: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: any;
    gender: string;
    address: string;
    motherCrNo: string;
    displayCode: string;
    CrNo: string;
    visitTypeId: string;
    doctorName: string;
    visitNumberId: string;
    appointmentId: string;
    mobileNo: string;
    invoicePayment: InvoicePayment = new InvoicePayment();
    refundPaymentDetails: ModeOfPayment[];
    invoicePaymentDetails: ModeOfPayment[];
    depositDetails: DepositModel[];
}