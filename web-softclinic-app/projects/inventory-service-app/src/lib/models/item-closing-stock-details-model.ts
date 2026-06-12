import { EntityModel } from 'pck-general-components';


export class ItemClosingStockDetailsModel extends EntityModel {
    storeId: string;

    facilityId: string;

    vendorId: string;

    itemId: string;

    uom: string;

    batchItemInfoId: string;

    batchNumber: string;

    expiryDate: any;

    closingstockQuantity: number;

    closingstockAmount: number;

    wtavgCost: number;

    openingQty: number;

    openingAmt: number;

    rate: number;

    sellPrice: number;

    netRate: number;

    mrp: number;

    userId: string;

    itemName: string;

    itemType: string;

    itemCatagory: string;

    itemCode: string;

    currentStock: number;
}
