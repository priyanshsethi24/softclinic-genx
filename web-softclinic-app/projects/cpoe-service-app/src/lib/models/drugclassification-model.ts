import { EntityModel } from "pck-general-components";
import { UniqueSelectionDispatcher } from "@angular/cdk/collections";
export class DrugClassificationModel extends EntityModel
{
    classificationtype: string;
    classificationdescription: string;
    nodelevel: number;
}
