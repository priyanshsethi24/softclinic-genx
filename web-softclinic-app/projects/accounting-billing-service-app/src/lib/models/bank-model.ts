import { EntityModel } from "pck-general-components";
import { BranchDetailModel } from './branch-detail-mode';

export class BankModel extends EntityModel {
    shortName: string;
    isFacility: boolean;
    branchDetail: BranchDetailModel[];
}
