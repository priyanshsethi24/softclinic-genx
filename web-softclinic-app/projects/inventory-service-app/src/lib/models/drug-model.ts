import { DrugDetailModel, DrugFormModel, DrugMixtureModel, DrugRouteofAdministrationModel } from 'cpoe-service-app';
import { EntityModel } from "pck-general-components";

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