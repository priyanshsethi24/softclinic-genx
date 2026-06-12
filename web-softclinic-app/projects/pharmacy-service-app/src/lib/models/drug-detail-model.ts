import { DrugModel } from './drug-model';
import { DrugGenericModel } from './druggeneric-model';


export class DrugDetailModel {
    id: string;
    drugCode: string;
    genericCode: string
    strength: number;
    strengthUom: string;
    drug: DrugModel;
    drugGenerics: DrugGenericModel;
    genericCodeDisplayName: string = "";
    strengthUomDisplayName: string = "";
}