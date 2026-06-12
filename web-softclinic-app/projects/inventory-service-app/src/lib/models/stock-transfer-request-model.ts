import { EntityModel } from 'pck-general-components';
import { ItemClosingStockDetailsModel } from './item-closing-stock-details-model';

export class StockTransferRequestModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    facilityId: string;
    documentDate: any;
    documentDateShow: any;
    sourceStore: string;
    sourceStoreName: string;
    destinationStore: string;
    destinationStoreName: string;
    documentStatus: string;
    documentStatusName: string;
    requestedBy: string;
    requestedByName: string;
    remarks: string;
    stocktransferrequestitemdetail: ItemDetailModel[];
    iseditmode: boolean;
}

export class ItemDetailModel {
    id: string;
    stockTransferRequestId: string;
    itemId: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: string;
    destinationBin: string;
    transferRequestQty: number;
    transferApprovedQty: number;
    stockAvailableQty: number;
    reason: string;
    srNo: number;
    requestBy: string;
    discpNo: string;
    itemRequestStatus: string;
    approvedByUserId: string;
    approvedDateTime: any;
    directEdit: number;
    iseditmode: boolean;
    colorCode: string;
    requestByUserName: string;
    approvedByUserName: string;
    batchDetails: ItemClosingStockDetailsModel[]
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