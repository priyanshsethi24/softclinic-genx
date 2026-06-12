import { EntityModel } from "pck-general-components";

export class patientledgerList {

    patientId: string;
    patientName: string;
    age: string;
    doctorName: string;
    visitType: string;
    visitNumber: string;
    receiptNumber: string;
    receiptDate: any;
    depositTpye: string;
    depositAmount: string;
    utilizedAmount: string;
    remainingAmount: string;
    refundNumber: string;
    refundDate: any;
    refundAmount: string;
    refundBy: string;
    invoiceNumber: string;
    invoiceDate: any;
    totalAmount: string;
    settlementAmount: string;
    invoiceBy: string;
    settlementBy: string;
    transactionNumber: string;
    transactionServiceName: string;
    unitPrice: string;
    quantity: string;
    amount: string;
    fetchData: any;

}

export class patLedFilter {

    patientId: string;
    patientName: any;
    visitType: string;
    fetchData: any;

}
