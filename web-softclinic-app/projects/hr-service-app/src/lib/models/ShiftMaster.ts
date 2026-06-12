import { Time } from '@angular/common';
import { EntityModel } from 'pck-general-components';

export class ShiftMaster extends EntityModel {
    shiftName: string;
    startTime: Time;
    endTime: Time;
    workingDays: any;
    facilityId: string;
}