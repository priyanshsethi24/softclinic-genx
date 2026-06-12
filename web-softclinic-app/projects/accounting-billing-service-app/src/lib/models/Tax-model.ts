import { EntityModel } from "pck-general-components";

export class TaxModel extends EntityModel {
    parentId: string = "00000000-0000-0000-0000-000000000000";
    parentTaxName: string;
    taxPercentage: string
}
