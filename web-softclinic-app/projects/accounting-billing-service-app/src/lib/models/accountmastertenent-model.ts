import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class AccountMasterTenent extends EntityModel{
    AccountsType: string; 
    ExternalAccountId: string;
    FacilityAppFlg: boolean; 
    AccountCategories: string
    OpeningBalCr: Decimal; 
    OpeningBalDr: Decimal;
    TrialBalance: string;
    BalanceSheetGroup: string;
    BalanceSheetSubGroup: string;
}