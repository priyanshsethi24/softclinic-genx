import { Decimal } from "../typings/angular-l10n-decimal-stub";


export class PatientDepositDetailsModel {

    Id: string;

    BillAdjustmentId: string;

    TotalDepositAmount: Decimal;

    TotalAdjustedDepositAmount: Decimal;

    AdjustDeposit: boolean;

    AdjustingDepositAmount: Decimal;
}