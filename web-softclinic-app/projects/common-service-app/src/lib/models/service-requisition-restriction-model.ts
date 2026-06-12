import { EntityModel } from "pck-general-components";

export class ServiceRequisitionRestrictionModel extends EntityModel {
    serviceId: string;
    serviceName: string;
    restrictionOnEmployeeType: boolean;
    employeeTypeId: string;
    selectedemployeeType: string;
    restrictionOnEmployeeLocation: boolean;
    restrictionOnEmployeeStatus: boolean;
    statusIds: string;
    selectedstatus: string;
    serviceRequisitionRestrictionDetail: ServiceRequisitionRestrictionDetail[]
}
export class ServiceRequisitionRestrictionDetail {
    id: string;
    serviceReqId: string;
    facilityId: string;
    locationId: string;
}