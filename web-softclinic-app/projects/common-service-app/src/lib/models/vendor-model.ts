import { EntityModel } from "pck-general-components";

export class VendorModel extends EntityModel {
  vendorDetails: ContactPersonDetailsModel;
  bankAccountDetails: BankAccountDetailsModel;
  type: string = "";
  facilityId: string;
  // typeId: string = "00000000-0000-0000-0000-000000000000";
}
export class ContactPersonDetailsModel {
  phoneNo: string;
  panNo: string;
  aadharNo: string;
  ssnNo: string;
}
export class BankAccountDetailsModel {
  bankAccNo: string;
  ifcs: string;
  bankName: string;
  bankBranchName: string;
  swiftNo: string;
}
