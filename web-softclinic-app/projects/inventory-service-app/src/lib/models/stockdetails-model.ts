import { EntityModel } from 'pck-general-components';

export class StockDetailsModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    openingStockType: string = 'DIRECT';
    documentDate: any;
    storeName: string;
    storeId: string;
    facilityId: string;
    facilityName: string;
    documentStatus: string;
    documentStatusName: string;
    preparedBy: string;
    preparedByName: string;
    remark: string;
    noOfRows: number;
    openingAmount: number;
    netAmount: number;
    openingstockdetail: stockItemInfo[];
}

export class stockItemInfo {
    id: string;
    openingStockId: string;
    itemId: string;
    itemCategory: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: String;
    batchNumber: string;
    expiryDate: string;
    expiryDateShow: string;
    batchQuantity: number;
    batchRate: number;
    mrp: string;
    sellPrice: string;
    amount: number;
    netRate: number;
    remark: string;
    seqNo: number;
    iseditmode: boolean;
    directEdit: number;
}
export class SearchModel {
    storeId: string;
    documentNumber: string;
    documentStatus: string;
    fromDate: any;
    toDate: any;
}