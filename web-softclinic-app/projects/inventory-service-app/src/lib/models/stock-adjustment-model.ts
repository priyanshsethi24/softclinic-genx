import { EntityModel } from 'pck-general-components';

export class StockAdjustmentModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    documentDate: any;
    documentDateShow: any;
    storename: string;
    storeId: string;
    facilityId: string;
    documentStatus: string;
    documentStatusName: string;
    documentSource: string;
    adjustmentType: string;
    adjustmentTypeName: string
    stockadjustedBy: string;
    stockadjustedByName: string;
    expenseAccount: string;
    remarks: string;
    adjustmentValue: number;
    adjustmentAccountCode: number;
    stockAdjustmentDetail: ItemDetailModel[];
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
    expiryDate: string;
    expiryDateShow: string;
    availableQty: number;
    adjustmentQty: number;
    adjustmentAmount: number;
    rate: string;
    sellPrice: string;
    netRate: string;
    mrp: string;
    //ratePerUnit: number;
    reason: string;
    directEdit: number;
    iseditmode: boolean;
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