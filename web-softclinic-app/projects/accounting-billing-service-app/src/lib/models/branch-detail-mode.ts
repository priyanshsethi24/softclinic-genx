import { EntityModel } from "pck-general-components";

export class BranchDetailModel extends EntityModel {
    branchName: string;
    branchAddress: string;
    accountNo: number;
    micr: string;
    ifcs: string;
    accountType: string;
    accountTypeName: string;
    accountLimit: string;
    iseditmode: boolean = false;
}
