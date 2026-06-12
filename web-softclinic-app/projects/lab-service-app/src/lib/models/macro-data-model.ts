import { EntityModel } from "pck-general-components";
import { MacroDataApplicableDepartmentModel } from './macro-data-applicable-departmentmodel';

export class MacroDataModel extends EntityModel {
    applicableToSpecific: boolean;
    serviceCenter: string;
    macroDataApplicableDepartments: MacroDataApplicableDepartmentModel[];
    facilityId: string = "";
}
