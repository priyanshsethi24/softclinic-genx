import { EntityModel } from "pck-general-components";
import { MacroDataModel } from './macro-data-model';

export class MacroDataApplicableDepartmentModel {
    id: string;
    macroCode: string;
    applicableDepartment: string;
    macroData: MacroDataModel;
}
