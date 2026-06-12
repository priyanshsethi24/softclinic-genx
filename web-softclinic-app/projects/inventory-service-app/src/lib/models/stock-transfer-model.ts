import { EntityModel } from 'pck-general-components';

export class StockTransferModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    stockTransferType: string;
    facilityId: string;
    documentDate: any;
    documentDateShow: any;
    sourceStore: string;
    sourceStoreName: string;
    destinationStore: string;
    destinationStoreName: string;
    documentStatus: string;
    documentStatusName: string;
    transferType: string;
    transferTypeName: string
    transferredBy: string;
    transferredByName: string;
    totalRate: number;
    totalTax: number;
    transitStoreId: string;
    receivedStatus: string;
    grnNumber: string;
    remarks: string;
    stockTransferItemDetail: ItemDetailModel[];
    iseditmode: boolean;
}

export class ItemDetailModel {
    id: string;
    stockAdjustmentId: string;
    itemId: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: string;
    batchId: string;
    batchNumber: string;
    destinationBin: string;
    transferQty: number;
    expiryDate: string;
    expiryDateShow: string;
    availableQty: number;
    adjustmentAmount: number;
    rate: string;
    sellPrice: string;
    netRate: string;
    mrp: string;
    taxId: string;
    taxPercentage: string;
    //ratePerUnit: number;
    reason: string;
    directEdit: number;
    iseditmode: boolean;
    requestedQty: number;
    combineNameExp: string; // Added for batch selection
}

export class SearchModel {
    storeId: string;
    documentStatus: string;
    documentSource: string;
    stockadjustedBy: string;
    stockadjustedByName: string;
    fromDate: any;
    toDate: any;
}