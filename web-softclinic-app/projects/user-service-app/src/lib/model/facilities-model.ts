import { EntityModel } from "pck-general-components";
export class FacilitiesModel {
    id: string;
    name: string;
    userId: string;
    selectAll: boolean = false;
    facilityId: any;
    assignRole: any;
    roleId: any;
    facilityRoleId: any = [];
    facilityName: string;
}