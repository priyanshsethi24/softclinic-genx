export class PatienteligibilitydetailModel {
    id: string;
    appointmentId: string;
    eligibilityType: number = 1;
    isAppointmentEligibility: boolean = false;
    eligibilityCode: string;
    eligibilityName: string;
    sponsorType: string;
    organisationId: string;
    active: string;
}
