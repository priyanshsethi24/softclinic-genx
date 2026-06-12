import { EntityModel } from 'pck-general-components';

export class ItemUOMAccountModel {
    itemCategoryCode: string;
    baseUomCode: string = "00000000-0000-0000-0000-000000000000";
    trackUomCode: string = "00000000-0000-0000-0000-000000000000";
    id: string;
    itemCode: string
    manufacturerCode: string;
    inventoryMaintained: boolean;
    serialized: boolean;
    serialNumberAutoGeneration: boolean;
    chargeable: boolean;
    discountApplicable: boolean;
    batchTracked: boolean;
    reusable: boolean;
    reuseCount: number;
    sharableToMultiplePatients: boolean;
    shareCount: number;
    expiryPeriodApplicable: boolean;
    salesUomCode: string = "00000000-0000-0000-0000-000000000000";
    purchaseUomCode: string = "00000000-0000-0000-0000-000000000000";
    inventoryAccount: string;
    salesAccountCode: string;
    stockAccountCode: string;
    costSalesAccountCode: string;
}
