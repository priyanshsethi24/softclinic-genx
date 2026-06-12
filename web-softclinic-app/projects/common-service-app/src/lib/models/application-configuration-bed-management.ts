import { Time } from '@angular/common';
import { EntityModel } from "pck-general-components";

export class ApplicationConfigurationBedManageModel extends EntityModel {
    id: string;
    facilityId: string;
    bedTimeStart: any;
    bedTimeEnd: any;
    gracePeriod: string;
    blockingHour: string;
    retainBed: boolean;
    postHalfCharge: boolean;
    chargePattern: string;
    bedChargeTime: string;
    admissionFee: boolean;
    attendPass: boolean;
    visitorPass: boolean;
    vehiclePass: boolean;
    morningFrom: any;
    morningTo: any;
    afternoonFrom: any;
    afternoonTo: any;
    eveningFrom: any;
    eveningTo: any;
    admissionFeeService: string;
    status: string = "ACTIVE";
}