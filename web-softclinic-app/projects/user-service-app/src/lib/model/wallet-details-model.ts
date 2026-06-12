import { EntityModel } from 'pck-general-components';

export class WalletDetailsModel extends EntityModel {
    email: string;
    phone: string;
    address: string;
    state: string;
    other: string;
    country: string;
}
export class WalletDetailsCountModel {
    totalPrescriptionsCount: number = 0;
    totaLabBillCount: number = 0;
    totalPharmacyBillCount: number = 0;
    totalSMSCount: number = 0;
    totalEmailCount: number = 0;
    totalWhatsAppMsgCount: number = 0;
    lastRechargeDate: string;
    lastrechargeAmount: string;
}

export class PaymentLogModel {
    id: string;
    userId: string;
    startDate: any;
    endDate: any;
    price: string;
    transactionId: string;
    transactionStatus: string;
}

