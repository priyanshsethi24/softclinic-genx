import { EntityModel } from 'pck-general-components';
import { DrugDetailModel } from './drug-detail-model';
import { DrugFormModel } from './drugform-model';
import { DrugMixtureModel } from './drugmixture-model';
import { DrugRouteofAdministrationModel } from './drugrouteofadministrations-model';
import { ItemUOMAccountModel } from './itemUOMAccount-model';


export class AddMediacationsModel extends EntityModel {

    itemType: string = "";
    itemuomaccount: ItemUOMAccountModel;

    formCode: string;
    requestingUnitNumber: number;
    requestingUom: string;
    additive: boolean;
    combinationDrug: boolean;
    mixture: boolean;
    drugForm: DrugFormModel;
    drugDetails: DrugDetailModel;
    drugMixtures: DrugMixtureModel[];
    drugRouteofAdministrations: DrugRouteofAdministrationModel[];
    drugGenericName: string;
    drugGenericStrenghName: string;
    drugGenericStrenghUom: string;
    drugFormname: string;
    inventoryId: string;
    isMapped: boolean;
    roa: string;
    dRouteofAdministrations: string;
    BaseUomCode: string;
}