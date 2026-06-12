import { EntityModel } from 'pck-general-components';

export class HolidayMaster extends EntityModel {
    holidayName: string;
    holidayDate: string;
    optionalHoliday: boolean;
    recurringHoliday: boolean;
    holidayPayApplicable: boolean;
    facilityId: string;
}