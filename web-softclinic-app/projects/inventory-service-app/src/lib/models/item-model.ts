import { EntityModel } from 'pck-general-components';
import { ItemStockStorageModel } from './itemStockStorage-model';
import { ItemFacilityModel } from './itemFacility-model';
import { ItemAlternateModel } from './itemAlternate-model';
import { ItemSupplierModel } from './ItemSupplier-model';
import { ItemUOMAccountModel } from './itemUOMAccount-model';
import { ItemSaveTaxSaveModel } from './goods-receipt-model';
import { ItemAddDrugModel } from './item-drug-add-model';

export class ItemModel extends EntityModel {
    hsnCode: string;
    itemType: string = "";
    itemDescription: string;
    manufacturerCode: string;
    itemCountry: string;
    manufacturingName: string;
    itemAccountCategoryTenentId: string;
    itemClass: string;
    itemstockstorage: ItemStockStorageModel;
    itemuomaccount: ItemUOMAccountModel;
    itemalternate: ItemAlternateModel[];
    itemfacility: ItemFacilityModel[];
    itemsupplier: ItemSupplierModel[];
    itemtax: ItemTaxModel;
    itemtaxData: ItemSaveTaxSaveModel[];
    itemDrugAdd: ItemAddDrugModel;
}

export class ItemTaxModel {
    id: string;
    itemId: string;
    facilityId: string;
    applicableTo: string = 'BOTH';
    itemCategoryId: string;
    isItemCategory: boolean = false;
    fromDate: any;
    changeTax: boolean;
    taxStructureId: string;
    standardTaxValue: string;
    isTaxAvailable: boolean;
}