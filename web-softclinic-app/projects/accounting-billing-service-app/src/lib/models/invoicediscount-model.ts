import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from "pck-general-components";

export class InvoicediscountModel extends EntityModel {
    id: string;
    tenantId: string;
    invoiceId: string;
    discountType: string;
    discountMethod: string;
    discountValue: number = 0.00;
    discountAmount: number = 0.00;
    // lineWiseTotalDiscount: number = 0.00;
    recommendedBy: string;
    authorizedBy: string;
    discountReason: string;
    totalBillAmount: number = 0.00;
    discountMasterId: string;
    Remarks: string
}
