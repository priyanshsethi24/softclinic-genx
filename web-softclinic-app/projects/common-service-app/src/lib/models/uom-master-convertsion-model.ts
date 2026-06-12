import { Decimal } from "../typings/angular-l10n-decimal-stub";

export class UOMMasterConversionModel {
    id: string;
    fromUomId: string = "";
    toUomId: string;
    conversionformula: string;
    fromuomvalue: string;
    touomvalue: Decimal;
}
