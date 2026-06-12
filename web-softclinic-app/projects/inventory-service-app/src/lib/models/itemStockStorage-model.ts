import { EntityModel } from 'pck-general-components';

export class ItemStockStorageModel {
    id: string;
    itemCode: string;
    minimumStock: number;
    maximumStock: number;
    reorderLevel: number;
    reorderQuantity: number;
    vedCategoryCode: string = "";
    itemDiscription: string;
    stockCountFrequency: string = "00000000-0000-0000-0000-000000000000";
    storageCondtionCode: string;
    storageCondtionDiscription: string;
    stockIssueMethod: string;
}
