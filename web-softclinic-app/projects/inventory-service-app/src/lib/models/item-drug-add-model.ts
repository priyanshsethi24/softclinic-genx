import { EntityModel } from 'pck-general-components';
import { DrugDetailModel, DrugMixtureModel, DrugRouteofAdministrationModel, ItemUOMAccountModel, DrugFormModel } from 'cpoe-service-app';

export class ItemAddDrugModel extends EntityModel {
    // itemType: string = "";
    // itemuomaccount: ItemUOMAccountModel;

    formCode: string;
    requestingUnitNumber: number;
    requestingUom: string;
    additive: boolean;
    combinationDrug: boolean;
    mixture: boolean;
    drugForm: DrugFormModel;
    drugDetails: DrugDetailModel[];
    drugMixtures: DrugMixtureModel[];
    drugRouteofAdministrations: DrugRouteofAdministrationModel[];
    drugGenericName: string;
    drugGenericStrenghName: string;
    drugGenericStrenghUom: string;
    drugFormname: string;
    inventoryId: string;
    isMapped: boolean;
    roa: string;
    RouteofAdministrations: string;
    BaseUomCode: string;
}