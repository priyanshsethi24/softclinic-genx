import { EntityModel } from "pck-general-components";

export class EmployeeDesignationModel extends EntityModel {
    code: string;
    name: string;
    designationShortName: string;
    isHead: boolean;
    facilityId: string;
}
