import { EntityModel } from "pck-general-components";
import { AvailabilityDetailsModel } from './availability-details-model';
import { NonAvailabilityDetailsModel } from './non-availability-details-model';

export class ResourceCalendar extends EntityModel {
    scheduleNo: number;
    calendarForId: string = "";
    calendarFor: string;
    facilityId: string = "";
    facilityName: string;
    clinicName: string;
    departmentId: string = "";
    department: string;
    clinicId: string = "00000000-0000-0000-0000-000000000000";
    clinicOTLab: string;
    consultantId: string = "";
    consultant: string;
    storeId: string = "";
    store: string;
    fromDate: string;
    toDate: string;
    rcAvailabilityDetails: AvailabilityDetailsModel;
    rcNonAvailabilityDetails: NonAvailabilityDetailsModel[];
}
