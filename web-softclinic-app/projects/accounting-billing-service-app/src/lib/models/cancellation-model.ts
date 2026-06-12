import { EntityModel, InvoicePayment, ModeOfPayment } from 'pck-general-components';
import { CancellationInvoiceModel } from './cancellation-invoice-model';
import { CancellationReceiptModel } from './cancellation-receipt-model';
import { RefundReceiptModel } from './refund-receipt-model';

export class CancellationModel extends EntityModel {
    //--
    patientId: string;
    doctorId: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    displayCode: string;
    dob: Date;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    mobileNo: string;
    //---
    documentId: string;
    creditInvoiceNo: string
    documentType: string;
    cancellationReason: string;
    remark: string;
    createdAt: Date;
    displaycreatedAt: string;
    totalAmount: number = 0;
    totalDiscount: number = 0;
    documentDate: Date;
    displaydocumentDate: string;
    documentNo: string;
    cancellationtime: any;
    documenTime: any;
    cancellationInvoice: CancellationInvoiceModel[] = [];
    cancellationReceipt: CancellationReceiptModel = new CancellationReceiptModel();
    refundReceipt: RefundReceiptModel = new RefundReceiptModel();
    invoicePayment: InvoicePayment = new InvoicePayment();
    refundPaymentDetails: ModeOfPayment[];
    invoicePaymentDetails: ModeOfPayment[];
}

export class CancellationSettlementItem {
    code: string;
    createdAt: string;
    totalInvoiceAmount: string;
}