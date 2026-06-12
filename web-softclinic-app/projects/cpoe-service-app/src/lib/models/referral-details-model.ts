export class ReferralDetailsModel {
    id: string;
    appointmentId: string;
    appointmentType: number;
    referredFrom: number = 2;
    referredByName: string = "00000000-0000-0000-0000-000000000000";
    address: string = "";
    cityId: string = "00000000-0000-0000-0000-000000000000";
    stateId: string = "00000000-0000-0000-0000-000000000000";
    countryId: string = "00000000-0000-0000-0000-000000000000";
    phoneNumber: string;
    email: string;
    document: string;
    referralReasonRemarks: string;
    referredByData: any;
}
