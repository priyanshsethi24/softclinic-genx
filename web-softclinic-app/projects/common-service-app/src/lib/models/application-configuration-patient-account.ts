import { Time } from '@angular/common';
import { EntityModel } from "pck-general-components";

export class ApplicationConfigurationPatientAccountModel extends EntityModel {
    id: string;
    facilityId: string;
    currencyDecimal: string;
    roundOff: string;
    businessHourFromTime: any;
    businessHourToTime: any;
    nightFromTime: any;
    nightToTime: any;
    nightExtraCharge: boolean = false;
    nightHourCharge: string;
    nightHourChragePercent: string;
    emergencyFromTime: any;
    emergencyToTime: any;
    emergencyExtraCharge: boolean = false;
    emergencyHourCharge: string;
    emergencyHourChragePercent: string;
    isBillingClearance: boolean = false;
    isBedPatient: boolean = true;
    hospitalRequested: string;
    patientRequested: string;
    showSacCodeInPrint: boolean = false;
    status: string = "ACTIVE";
}