import { EntityModel } from "pck-general-components";
export class UserMastersModel extends EntityModel {
    email: string;
    phone: string;
    password: string;
    roleIds: any;
    userRoles: any;
    employeeId: string;
}
export class ChangeUserPassword {
    id: string;
    newPassword: string;
}
