import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class CurrencyMasterModel extends EntityModel {
    code: string;
    status: string;
    shortName: string;
    decimalPlaces: Decimal;
    symbol: any;
    base64SymbolString: any;
    symbolName: string;
    hexCode: string;
    facilityId: string;
}
