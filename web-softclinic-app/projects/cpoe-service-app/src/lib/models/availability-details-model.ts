export class AvailabilityDetailsModel {
    id: string;
    rc_id: string;
    fromTime: string;
    toTime: string;
    rcAvailabilityTimings: weekdayslot[];
}

export class weekdayslot {
    day: string;
    slotTypes: availabilityslotTimings[];
}

export class availabilityslotTimings {
    name: String;
    fromTime: string;
    toTime: string;
    minSlot: string;
    maxSlot: string;
    waitList: string;
    active: boolean = true;
    validatefromTime: string;
    validateToTime: string;
}

export class modalItem {
    days: days[];
    slotTimings: availabilityslotTimings;
}

export class days {
    id: string;
    name: string;
}