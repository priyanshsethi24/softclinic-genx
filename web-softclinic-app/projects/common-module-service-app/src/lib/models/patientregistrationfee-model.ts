export class PatientregistrationfeeModel {
    id: string;
    registrationTypeId: number;
    regFeesDiffForRegtype: boolean;
    validityPeriod: number;
    renewalFeesDiffForRegtype: boolean;
    renewalDays: number;
    cardReprintFeesDiffForRegtype: boolean;
}
