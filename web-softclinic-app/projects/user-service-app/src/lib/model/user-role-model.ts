import { EntityModel } from "pck-general-components";

export class UserRoleModel extends EntityModel {
    name: string;
    read?: boolean;
    add?: boolean;
    update?: boolean;
    delete?: boolean;
    print?: boolean;
    moduleRoleRightDTOs: ModuleRoleRightDTOs[];
    advmoduleRoleRightDTOs: AdvModuleRoleRightDTOs[];
}

export class ModuleRoleRightDTOs {
    roleId: string;
    moduleId: string;
    name: string;
    permission: number;
    permissions: number[];
    none: boolean;
    read: boolean;
    add: boolean;
    update: boolean;
    delete: boolean;
    print: boolean;
    selectAll?: boolean;
    signAndSave: boolean;
    displayName?: string;
}

export class AdvModuleRoleRightDTOs {
    roleId: string;
    moduleId: string;
    permissionGranted: boolean;
    name: string;
    displayName?: string;
}
