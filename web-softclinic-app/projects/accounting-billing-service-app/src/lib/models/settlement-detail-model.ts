import { Time } from '@angular/common';
import { EntityModel } from 'pck-general-components';

export class SettlementDetailModel {
    id: string;
    settlementMasterId: string;
    settlementType: string;
    partialSettlementReason: string;
    financialDischarge: boolean;
    totalInvoiceAmount: number = 0;
    totalPayableAmount: number = 0;
    netPayableAmount: number = 0;
    totalDepositeAmount: number = 0;
    totalAdjustDeposite: number = 0;
    adjustDepositeAmount: number = 0;
    refundAmount: number = 0;
    adjustDeposite: boolean = false;
    isAdjustDeposit: boolean = false;
    adjustingDepositAmount: number = 0;
}

export class SettlementItemModel {
    id: string;
    code: string;
    settle: boolean;
    visitNumberId: string;
    invoiceDatetime: string;
    billamount: number = 0;
    totalAmount: number = 0;
    receivedAmount: number = 0;
    paidAmount: number;
    balanceAmount: number;
}

