import { EntityModel } from "pck-general-components";

export class BillingReprintReportModel extends EntityModel {
    appointmentId: string;
    patientId: string;
    facilityId: string;
    visitType: string;
    visitNumber: string
    invoiceId: string;
    inoviceCode: string;
    settlementId: string;
    invoiceDate: Date;
    patientName: string;
    patientContact: string;
    doctorName: string;
    inoviceTotal: number;
    inoviceDiscount: number;
    inoviceTax: number;
    inoviceNetAmount: number;
    inovicePaidAmount: number;
    inoviceDueAmount: number;
    preparedBy: string;
    remark: string;
    // billingStatusType: string;
}
