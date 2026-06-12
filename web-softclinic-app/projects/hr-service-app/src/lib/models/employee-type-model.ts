import { EntityModel } from "pck-general-components";

export class EmployeeTypeModel extends EntityModel {
    code: string;
    name: string;
    employeeCategoryId: string = "";
    employeeCategoryName: string;
    facilityId: string;
}
