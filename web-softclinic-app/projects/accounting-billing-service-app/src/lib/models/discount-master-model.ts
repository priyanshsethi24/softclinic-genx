import { EntityModel } from "pck-general-components";

export class DiscountMasterModel extends EntityModel {
    name: string;
    accountCode: string;
    visitType: string;
    visitTypeIds: string;
}