import { DrugModel } from './drug-model';

export class DrugMixtureModel {
    id: string;
    drugCode: string;
    drugQuantity: number;
    drug: DrugModel;
    drugMixtureParent: string;
    drugCodeDisplay: string = "";
}