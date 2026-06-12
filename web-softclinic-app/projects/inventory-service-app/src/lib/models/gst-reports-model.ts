export class GstReportsModel {
    storeId: string;
    displayStoreId: string;
    reportType: string;
    transactionType: string;
    documentDate: any;
    displayDocumentDate: string;
    vendorId: string;
    displayVendorName: string;
    vendorGstNo: string;
    invoiceDate: any;
    displayInvoiceDate: string;
    invoiceNumber: string;
    challanNumber: string;
    itemId: string;
    displayItemId: string;
    hsnCode: string;
    batchQuantity: string;
    uomId: string;
    displayUomId: string;
    bachRate: string;
    discountAmount: number;
    netTaxable: string;
    igst: number;
    cgst: number;
    cgsts: number;
    igstamt: number;
    sgstamt: number;
    cgstamt: number;
    totPurchase: string;
    totPurBefDisc: string;
    refNo: string;
}

export class ItemSearch {
    facilityId: string;
    storeId: string;
    grnType: String;
    transactionType: String;
    fromdate: any;
    todate: any;
    itemName: string;
    itemId: string;
    userId: string;
}