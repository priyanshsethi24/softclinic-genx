import { Decimal } from "../typings/angular-l10n-decimal-stub";

export class PasswordSettingModel {
    createdBy: string;
    createdAt: Date;
    //for input [password complexcility]
    noOfCharacter: number = 0;
    noOfNumeric: number = 0;
    noOfLowercase: number = 0;
    noOfUparcase: number = 0;
    noOfSpecialchar: number = 0;
    //for input [password validity]
    noOfDayPassexpired: number = 0;
    noOfDayUnsuccessattempt: number = 0;
    noOfMinUnsuccessattempt: number = 0;
    noOfDiffrentpassword: number = 0;
    noOfUnsuccessattempt: number = 0;
    noOfDurUnsuccessattempt: number = 0;
    noOfDurUnsuccesslockattempt: number = 0;
    duration: string;
    durationLock: string;
    //for cheked [password complexcility]
    noOfCharacterChecked: boolean = true;
    noOfNumericChecked: boolean = true;
    noOfLowercaseChecked: boolean = true;
    noOfUparcaseChecked: boolean = true;
    noOfSpecialcharChecked: boolean = true;
    //for cheked [password validity]
    noOfDayPassexpiredChecked: boolean = true;
    noOfDayUnsuccessattemptChecked: boolean = true;
    noOfMinUnsuccessattemptChecked: boolean = true;
    noOfDiffrentpasswordChecked: boolean = true;
    noOfUnsuccessattemptChecked: boolean = true;
    UnSuccessduration: boolean = true;
    UnSuccessLockduration: boolean = true;
    facilityId: string;
}
export enum DurationType {
    'Day',
    'Hour',
    'Min'
}
