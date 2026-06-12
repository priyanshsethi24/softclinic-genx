import { EntityModel } from "pck-general-components";

export class ServiceTerminologyAreaModel extends EntityModel {
    serviceId: string;
    terminologyTypeId: string;
    terminologyType: string;
    terminology: string;
}
