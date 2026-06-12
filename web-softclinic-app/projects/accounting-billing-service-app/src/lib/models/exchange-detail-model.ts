import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from "pck-general-components";

export class ExchangeDetailModel extends EntityModel {
    id: string;
    facilityCode: string;
    fromCurrencyCode: string;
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
}
