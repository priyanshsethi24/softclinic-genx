

export class InvoiceMasterDetail {
    id: string;
    invoiceId: string;
    totalBillItem: number;
    isGenerateInvoice: boolean = true;
    isSummaryInvoice: boolean = true;
    isDetailInvoice: boolean = true;
    isSettlement: boolean = true;
    settlementType: string;
    partialSettlementReason: string;
    isFinancialDischarge: boolean;
    totalDepositAmount: number;
    totalAdjustedDepositAmount: number;
    isAdjustDeposit: boolean;
    adjustingDepositAmount: number;
    totalInvoiceAmount: number;
    totalPayableAmount: number;
    netPayableAmount: number;
    refundAmount: number;
}
