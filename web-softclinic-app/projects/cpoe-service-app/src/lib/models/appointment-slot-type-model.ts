import { EntityModel } from "pck-general-components";
import { UniqueSelectionDispatcher } from "@angular/cdk/collections";
import { Time } from '@angular/common';
export class AppointmentSlotTypeModel extends EntityModel {
    fromTime: Time;
    toTime: Time;
    fromTimeDisplay: string;
    toTimeDisplay: string;
    facilityId: string;
}
