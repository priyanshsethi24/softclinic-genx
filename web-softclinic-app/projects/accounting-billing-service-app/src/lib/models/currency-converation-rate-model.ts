import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from "pck-general-components";
import { ExchangeDetailModel } from './exchange-detail-model';

export class CurrencyConverationRateModel extends EntityModel {
    id: string;
    facilityCode: string;
    fromCurrencyCode: string = "c21e8504-0272-47f1-9ca8-34364a3c818b";
    toCurrencyName: String;
    toCurrencyCode: string;
    fromCurrencyValue: number;
    toCurrencyValue: number;
    createdBy: string;
    createdAt: Date;
    lastModifiedBy: string;
    lastModifiedAt: Date;
    approvedBy: string;
    approvedAt: Date;
    comment: String;
    authorized: boolean;
    iseditmode: boolean = false;
    createdByName: string;
    modifiedByName: string;
    fromCurrencyName: string;
    ///exchangeDetail: ExchangeDetailModel[];
}
