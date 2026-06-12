import { EntityModel } from 'pck-general-components';

export class StockConsumptionModel extends EntityModel {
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
    consumptionBy: string;
    consumptionByName: string;
    remarks: string;
    stockConsumptionDetail: ItemDetailModel[];

    departmentType: string = 'DEPARTMENT';  // Future it will be Department or Ward
    consumptionType: string = 'DIRECT';  //Future by request it will be 'Direct' or 'Request'
    totalAmount: number;
    roundOfAmount: number;

    iseditmode: boolean;
}

export class ItemDetailModel {
    id: string;
    stockConsumptionId: string;
    itemId: string;
    itemCode: string;
    itemName: string;
    uomId: string;
    uomName: string;
    batchId: string;
    batchNumber: string;
    consumptionQty: number;
    expiryDate: string;
    expiryDateShow: string;
    availableQty: number;

    rate: string;
    sellPrice: string;
    netRate: string;
    mrp: string;

    taxId: string;
    taxPercentage: string;
    amount: number;
    medIssued: boolean = false;
    wtavgCost: string;

    reason: string;
    directEdit: number;
    iseditmode: boolean;
    requestedQty: number;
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