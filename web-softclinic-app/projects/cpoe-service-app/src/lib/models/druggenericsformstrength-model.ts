import { UniqueSelectionDispatcher } from "@angular/cdk/collections";
import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { DrugFormModel } from './drugform-model';
export class DrugGenericsFormStrengthModel
{
    id: string;
    genericCode: string;
    formCode: string;
    strength: number;
    strengthUom: string;
    drugForm: DrugFormModel;
}
