import { EntityModel } from 'pck-general-components';

export class POGrnModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    documentDate: any;
    storename: string;
    storeId: string;
    facilityId: string;
    vendorId: string;
    vendorName: string;
    supplierType: string;
    grnType: String;
    invoiceDate: string;
    invoiceNumber: string;
    challanNumber: string;
    challanDate: string;
    documentStatus: string;
    documentStatusName: string;
    vendorAddress: string;
    shipTo: string;
    billTo: string;
    paymentTerm: string;
    dueDate: any;
    creditDays: string;
    priceMatrix: string;
    billingStructure: string;
    preparedBy: string;
    preparedByName: string;
    remarks: String;
    transactionType: String;
    fromdate: any;
    todate: any;
    userId: any;
    bachRate: any;
    uomId: string;
    reportType: string;
    itemId: string;
    hsnCode: string;
    batchQuantity: number;
    CGST: any;
    CGSTs: any;
    SGSTAMT: any;
    CGSTAMT: any;
    discountAmount: any;
    IGST: any;
    IGSTAMT: any;
    netTaxable: any;
    TotPurBefDisc: any;
    totPurchase: any;
    itemDetail: ItemDetailModel[];
    purchaseOrderId: string; // Added this line
    poNo: string; // Added this line
}
export class ItemDetailModel {
    id: string;
    goodsId: string;
    itemId: string;
    itemName: string;
    itemCategory: string;
    itemCategoryName: string;
    itemCode: string;
    uomId: string;
    uomName: string;
    freeOfCharge: boolean;
    itemFreeOnId: string;
    receivedQty: number;
    acceptedQty: number;
    rejectedQty: number;
    purchaseRate: string;
    purchaseAmount: number;
    itemMrp: string;
    sellingPrice: string;
    taxStructure: string;
    taxStructureName: string;
    taxPercentage: number;
    taxAmount: any;
    discountPer: string;
    discountAmount: string;
    purchaseOrderQty: string;
    pendingQty: string;
    iseditmode: boolean;
    batchTracked: boolean;
    itemBatch: ItemBatchInfoModel[];
}
export class ItemBatchInfoModel {
    id: string;
    itemStockId: string;
    stockItemCode: string;
    batchNumber: string;
    expiryDate: any;
    expiryDateShow: string;
    batchQuantity: number;
    batchRate: number;
    batchMrp: number;
    batchSellingPrice: number;
    itemTax: number;
    taxAmount: number;
    discountType: string;
    discountAmount: string;
    netAmount: number;
    directEdit: number;
    iseditmode: boolean;
}

export class ItemSaveTaxSaveModel {
    id: string;
    facilityId: string;
    itemId: string;
    itemName: string;
    categoryId: string;
    uomId: string;
    uomName: string;
    batchTracked: boolean;
    inventoryMaintained: boolean;
    changeTax: boolean;
    applicableTo: string = 'BOTH';
    itemCategoryId: string;
    isItemCategory: boolean = false;
    fromDate: any;
    taxStructureId: string;
    standardTaxValue: string;
    isTaxAvailable: boolean;
}
