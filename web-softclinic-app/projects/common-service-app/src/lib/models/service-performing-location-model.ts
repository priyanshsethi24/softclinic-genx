import { EntityModel } from "pck-general-components";

export class ServicePerformingLocationModel extends EntityModel {
    serviceId: string;
    facilityId: string;
    facilityName: string;
    departmentId: string;
    departmentName: string;
    serviceCenterId: string;
    serviceCenterName: string;
    isActive: boolean;
}
