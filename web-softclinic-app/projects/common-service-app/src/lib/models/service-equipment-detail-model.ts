import { EntityModel } from "pck-general-components";

export class ServiceEquipmentDetailModel extends EntityModel {
    serviceId: string;
    facilityId: string;
    facilityName: string;
    equipmentType: string;
    equipmentGroupId: string;
    equipmentGroupName: string;
}

export enum EquipmentType {
    "Individual Equipment",
    "Group of Equipment",
}
