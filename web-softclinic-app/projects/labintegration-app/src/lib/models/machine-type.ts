import { EntityModel } from "pck-general-components";

export class MachineTypeModel extends EntityModel {
    deviceType: string;
    serialNumber: string
    warranty: string;
    purchaseDate: any;
    manufacturer: string;
}
