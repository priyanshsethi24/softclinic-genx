import { InvoiceServiceItemDetail } from './invoice-service-item-detail';

export class InvoiceServiceDetail {
    id: string;
    invoiceId: string;
    serviceGroupId: string;
    serviceGroupName: string;
    totalAmount: number;
    isPay: boolean;
    patientAmount: number;
    sponsorAmount: number;
    patientDiscount: number;
    sponsorDiscount: number;
    coPaymentAmount: number;
    deductibleAmount: number;
    patientNetAmount: number;
    sponsorNetAmount: number;
    patientEligibilityDiscount: number;
    sponsorEligibilityDiscount: number;
    serviceGroupTotalAmount: string;
    invoiceServiceItemDetails: InvoiceServiceItemDetail[];
}
