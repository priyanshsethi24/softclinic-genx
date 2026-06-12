import { EntityModel } from "pck-general-components";

export class BedwiseTarrifModel {
    id: string;
    serviceId: string;
    serviceTenantMasterId: string;
    bedId: string;
    bedName: string;
    tariffAmount: number = 0;
}