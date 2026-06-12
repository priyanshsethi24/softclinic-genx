import { EntityModel } from 'pck-general-components';

export class PORequisitionModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    facilityId: string;
    documentDate: any;
    documentDateShow: any;
    store: string;
    storeName: string;
    documentStatus: string;
    documentStatusName: string;
    requestedBy: string;
    requestedByName: string;
    remarks: string;
    poRequisitionItemDetail: ItemDetailModel[];
    iseditmode: boolean;
}

export class ItemDetailModel {
    id: string;
    poRequisitionId: string;
    itemId: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: string;
    destinationBin: string;
    requestQty: number;
    approvedQty: number;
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
    itemCategory: string;
    taxStructure: string;
    taxPercentage: number;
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