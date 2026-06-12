import { EntityModel } from 'pck-general-components';

export class ClinicModel extends EntityModel {
    clinicCode: string;
    clinicId: string = "";
    clinicName: string;
    departmentId: string = "";
    departmentName: string;
    facilityId: string = "";
    facilityName: string;
    locationId: string = "";
    weekDayAvailableDoctorData: WeekDayAvailableDoctorData[];
}

export class WeekDayAvailableDoctorData {
    rcId: string;
    day: string;
    slotType: availabilityslotwisedoctor[];
}

export class availabilityslotwisedoctor {
    id: string;
    slot: string;
    fromTime: string;
    toTime: string;
    doctors: DoctorData[]
}

export class DoctorData {
    id: string;
    name: string;
    firstVisit: boolean;
    followUpVisit: boolean;
    repeatVisit: boolean;
}

export class doctorClinicInfo {
    weekDay: string = "";
    slotType: string = "";
    doctor: string = "";
    firstVisit: boolean = true;
    followUpVisit: boolean = true;
    repeatVisit: boolean = true;
}
