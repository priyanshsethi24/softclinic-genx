import { EntityModel } from "pck-general-components";

export class CommissionModel extends EntityModel {
  invoiceId: string = "00000000-0000-0000-0000-000000000000";
  invoiceType: string;
  vendorId: string = "00000000-0000-0000-0000-000000000000";
  vendorName: string;
  amount: number = 0;
  notes: string;
}
