import { EntityModel } from "pck-general-components";
import { DrugFormModel } from './drugform-model';
import { DrugDetailModel } from './drug-detail-model';
import { DrugMixtureModel } from './drugmixture-model';
import { DrugRouteofAdministrationModel } from './drugrouteofadministrations-model';

export class DrugModel extends EntityModel {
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
    itemType: string;
    displayNameGen: string;



}