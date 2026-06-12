export class NonAvailabilityDetailsModel {
    id: string;
    rc_id: string;
    fromDate: any;
    toDate: any;
    reason: string;
    rowid: number;
    selected: boolean = true;
    rcNonAvailabilityAvailTimings: nonWeekdayslot[];
}

export class nonWeekdayslot {
    day: string;
    slotTypes: nonavailabilityslotTimings[];
}

export class nonavailabilityslotTimings {
    name: String;
    fromTime: string;
    toTime: string;
    active: boolean = true;
    activeInDiffTime: boolean;
    diffFromTime: string;
    diffToTime: string;
}