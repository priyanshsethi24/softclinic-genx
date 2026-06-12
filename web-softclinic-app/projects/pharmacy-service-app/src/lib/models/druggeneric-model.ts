import { EntityModel } from "pck-general-components";
import { UniqueSelectionDispatcher } from "@angular/cdk/collections";

import { DrugClassModel } from './drugclass-model';
import { DrugClassificationModel } from './drugclassification-model';
import { DrugGenericsFormStrengthModel } from './druggenericsformstrength-model';
import { DrugGenericsRouteofaAministrationModel } from './druggenericsrouteofaaministration-model';
export class DrugGenericModel extends EntityModel {
    classCode: string;
    classificationCode: string;
    dosageApplicable: boolean;
    authorizationRequired: boolean;
    overTheCounterSale: boolean;
    restrictedDrug: boolean;
    antibiotic: boolean;
    drugClass: DrugClassModel;
    drugClassification: DrugClassificationModel;
    drugGenericsFormStrengths: DrugGenericsFormStrengthModel[];
    drugGenericsRouteofaAministrations: DrugGenericsRouteofaAministrationModel[];
    drugClassisficationName: string;
}
