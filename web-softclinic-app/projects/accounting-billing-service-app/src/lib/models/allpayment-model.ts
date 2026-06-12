import { EntityModel } from "pck-general-components";

export class AllpaymentModel extends EntityModel {
    discountmethodid: string;
    discounttypeid: string;
    discountValue: number;
    discoutAmount: number;
    recommendedby: string;
    authorizedby: string;
    discountReason: string;
}
