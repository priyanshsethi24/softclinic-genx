import { EntityModel } from "pck-general-components";

export class InvoiceModel extends EntityModel {
  name: string;
  patientId: string = "00000000-0000-0000-0000-000000000000";
  totalAmount: Number = 0;
  grossDiscount: Number = 0;
  netValue: Number = 0;
  netPatientValue: Number = 0;
  tpaId: string = "00000000-0000-0000-0000-000000000000";
}
