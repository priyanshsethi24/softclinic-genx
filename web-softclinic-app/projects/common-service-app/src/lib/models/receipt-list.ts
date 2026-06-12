import { EntityModel } from "pck-general-components";

export class ReceiptList extends EntityModel {
    receiptNo: string;
    inoviceCode: string;
    receiptDate: Date;
    patientName: string;
    visitNo: string;
    amount: number;
    paymentMode: string;
    preparedBy: string;
    appointmentId: string;
    patientId: string;
    invoiceId: string;

    amountprint: string;
}
