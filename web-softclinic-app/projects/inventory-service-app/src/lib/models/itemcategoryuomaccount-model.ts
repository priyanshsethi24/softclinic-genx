import { EntityModel } from 'pck-general-components';

export class ItemCategoryUOMAccountModel {
    id: string;
    itemCategoryCode: number;
    inventoryMaintained: boolean;
    batchTracked: boolean;
    kit: boolean;
    serialized: boolean;
    serialNumberAutoGeneration: boolean;
    baseUomCode: string = "00000000-0000-0000-0000-000000000000";
    trackUomCode: string = "00000000-0000-0000-0000-000000000000";
    salesUomCode: string = "00000000-0000-0000-0000-000000000000";
    purchaseUomCode: string = "00000000-0000-0000-0000-000000000000";
    salesAccountCode: string;
    purchaseAccountCode: string;
    stockAccountCode: string;
    costSalesAccountCode: string;
    defaultMarkUpPercentage: number;
    expiryPeriod: number;
    shelfLifeLimitPercentage: number;
    isdefault: boolean;
    defaultPricingMethod: string;
}
