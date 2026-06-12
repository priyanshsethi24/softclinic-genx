import { EntityModel } from "pck-general-components";

export class IdentificationTypesModel extends EntityModel {
    code: string;
    types: string;
    facilityId: string;
    displaySequence: number = 0;
}
