import { EntityModel } from 'pck-general-components';

export class SettlementPaymentModel extends EntityModel {
    id: string;
    settlementMasterId: string;
    paymentType: string;
    currency: string;
    basecurrency: string;
    conversionrate: number;
    receivedamount: number;
    returnamount: number;
    bankname: string;
    chequeamount: number;
    chequenumber: number;
    chequedate: Date;
    drawername: string;
    uploadfilepath: string;
    cardnumber: number;
    cardtype: string;
    paiddate: Date;
    paidamount: number;
    authorizationnumber: number;
    e_wallettype: string
    phonenumber: string;
    facilityId: string;
}