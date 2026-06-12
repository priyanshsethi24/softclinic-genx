import { EntityModel } from 'pck-general-components';

export class ItemUOMAccountModel {
    id: string;
    itemCode: string
    itemCategoryCode: string;
    manufacturerCode: string;
    baseUomCode: string;
    trackUomCode: string;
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
    salesUomCode: string;
    salesUomCodeName: string;
    purchaseUomCode: string;
    purchaseUomCodeName: string;
    inventoryAccount: string;
    salesAccountCode: string;
    stockAccountCode: string;
    costSalesAccountCode: string;
}

