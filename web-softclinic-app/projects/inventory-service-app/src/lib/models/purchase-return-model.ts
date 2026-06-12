import { EntityModel } from 'pck-general-components';

export class PurchaseReturnModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    documentDate: any;
    netAmount: number;
    currencyId: string;
    storeId: string;
    storeName: string;
    facilityId: string;
    vendorId: string;
    vendorType: string;
    displayVendorName: string;
    supplierName: string;
    documentStatus: string;
    documentStatusName: string;
    preparedBy: string;
    preparedByName: string;
    vendorAddress: string;
    shipTo: string;
    billTo: string;
    invoiceNo: string;
    invoiceDate: any;
    noOfRows: number;
    purchaseType: string;
    purchaseReturnDate: any;
    purchaseReturnAmount: string;
    purchaseReturnNetAmount: string;
    purchaseReturnStatus: string;
    purchaseItemDetail: PurchaseReturnItemDetailsModel[];
}

export class PurchaseSearchModel {
    storeId: string;
    fromDate: any;
    toDate: any;
    documentStatus: any;
    supplierId: string;
}

export class GRNSearchModel {
    storeId: string;
    fromDate: any;
    toDate: any;
    documentStatus: string;
    supplierId: string = "";
    itemId: string;
    batchNumber: string;
    grnNumber: string;
}

export class PurchaseReturnItemDetailsModel {
    id: string;
    code: string;
    name: string;
    itemId: string;
    itemName: string;
    storeName: string;
    storeId: string;
    prReturnNo: string
    uomId: string;
    uomName: string;
    prReturnAmount: Number;
    prReturnRate: string;
    prReturnQuantity: string;
    invoiceNo: string;
    batchId: string;
    batchNumber: string;
    expiryDate: string;
    taxStructure: string;
    taxPercentage: string;
    taxAmount: string;
    grnNumber: string;
    prNetRate: string;
    balanceQty: number;
    previousPrQty: number;
    currentStock: number;
    grnQuantity: number;


    directEdit: number;
    iseditmode: boolean;

    /*purchaseOrderQty: string;
    acceptedQty: number;
    currentStock: number;
    previousPrQty: number;
    balanceQty: number;
    returnQty: number;
    rate: number;
    
    baseAmount: number;*/
}