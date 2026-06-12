import { EntityModel } from 'pck-general-components';
import { PatientInfo } from '../../lib/models/PatientInfo';

export class OperationCalendarModel extends EntityModel {
    hospital: string = "";
    departmentId: string = "";
    clinicId: string = "";
    serviceId: string = "";
    selectionType: string = "";
    primaryConsultant: string = "";
    userId: any;
    fromdate: any;
    todate: any;
    operationStatus: string = "";
}

export class OperationAddModel extends PatientInfo {
    id: string;
    code: string;
    name: string;
    facilityId: string;
    facilityName: string;
    departmentId: string;
    clinicId: string;
    clinicName: string;
    patientId: string;
    patientName: string;
    operationDate: any;
    operationStartTime: any;
    operationEndTime: any;
    doctorId: string;
    doctorName: string;
    serviceId: string;
    serviceName: string;
    operationStatus: string;
    remark: string;
    anesthesiologistName: string;
    anesthesiologistId: string;
    anaesthesia: string;
}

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
    fromDate: string;
    toDate: string;
    rcAvailabilityDetails: AvailabilityDetailsModel;
    rcNonAvailabilityDetails: NonAvailabilityDetailsModel[];
}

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