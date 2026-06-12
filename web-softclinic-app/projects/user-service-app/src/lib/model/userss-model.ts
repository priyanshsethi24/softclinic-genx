import { EntityModel } from "pck-general-components";
import { CenterUserModel } from './center-user-model';
import { DepartmentsModel } from './departments-model';
import { FacilitiesModel } from './facilities-model';
import { LocationModel } from './location-model';
export class UserssModel extends EntityModel {
    email: string;
    userLogin: string;
    phone: string;
    password: string;
    roleIds: any;
    userRoles: any;
    employeeId: string;
    userAccountStatus: string;
    confirmPassword: string;
    staffCode: string;
    aclType: string;
    motherCrNo: string;
    isEdit: boolean;
    userRoleRelations: FacilitiesModel[];
    depart: DepartmentsModel[];
    locations: LocationModel[];
    userSubModuleRoleRights: UserSubModuleRoleRights[];
    userCenterDetail: CenterUserModel;
    isSign: boolean = true;
    pageSize: number = 20;
    defaultMedicationTab: string;
    quickOrderTabIndex: number = 1;
    defaultAppointmentDisplay: string;
    idleSessionTimeout: number;
    ipdEditDisableTime: number = 0;
    opdEditDisableTime: number = 0;
    isSignHoursApplicableForIpd: boolean;
    isSignHoursApplicableForOpd: boolean;
    registrationtypeId: string;
}
export class ChangeUserPassword {
    id: string;
    newPassword: string;
}

export class UserSubModuleRoleRights {
    id: string;
    name: string;
    submodulename: string;
    userId: string;
    moduleId: string;
    subModuleCode: string;
    read: boolean;
    add: boolean;
    update: boolean;
    delete: boolean;
    print: boolean;
    selectAll: boolean;
    specialPermission: string;
    roleId: string;
    facilityId: string;
}
