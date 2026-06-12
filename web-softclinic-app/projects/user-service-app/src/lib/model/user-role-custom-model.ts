import { EntityModel } from 'pck-general-components';

export class UserRoleCustomModel extends EntityModel {
    active: boolean;
    lastModifiedAt: any;
    moduleRoleRightDTOs: ModuleRoleRightDTOs[];
}

export class ModuleRoleRightDTOs {
    name: string;
    code: string;
    roleId: string;
    moduleId: string;
    permission: number;
    permissions: number[];
    none: boolean;
    read: boolean;
    add: boolean;
    update: boolean;
    delete: boolean;
    print: boolean;
    signAndSave: boolean;
}