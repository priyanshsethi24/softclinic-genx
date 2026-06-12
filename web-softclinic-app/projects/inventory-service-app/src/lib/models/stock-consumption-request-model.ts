import { EntityModel } from 'pck-general-components';
import { ItemClosingStockDetailsModel } from './item-closing-stock-details-model';

export class StockConsumptionRequestModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    documentDate: any;
    documentDateShow: any;
    facilityId: string;
    storeId: string;
    storeName: string;
    documentStatus: string;
    documentStatusName: string;
    departmentId: string;
    departmentName: string;
    remarks: string;
    createdBy: string;
    consumptionRequestBy: string;
    consumptionByName: string;
    stockconsumptionrequestdetail: ItemDetailModel[];

    departmentType: string = 'DEPARTMENT';  // Future it will be Department or Ward
    consumptionType: string = 'REQUEST';  // DIRECT or REQUEST
    roundOfAmount: number;
    iseditmode: boolean;
}

export class ItemDetailModel {
    id: string;
    stockConsumptionRequestId: string;
    itemId: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: string;
    srNo: number;
    consumptionRequestQty: number;
    stockAvailableQty: number;
    consumptionApprovedQty: number;
    reason: string;
    requestBy: string;
    itemRequestStatus: string;
    discpNo: string;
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