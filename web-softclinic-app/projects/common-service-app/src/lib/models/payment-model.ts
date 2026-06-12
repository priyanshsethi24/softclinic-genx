import { EntityModel } from "pck-general-components";

export class PaymentModel extends EntityModel {
    billId: string = "00000000-0000-0000-0000-000000000000";
    receiptCode: number = 0;
    dateTime: Date;
    payee: string;
    totalPayment: number = 0;
    type: string = "00000000-0000-0000-0000-000000000000";
    facilityId: string;
}
