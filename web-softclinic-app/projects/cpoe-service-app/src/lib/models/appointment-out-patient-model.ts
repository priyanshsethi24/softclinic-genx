import { EntityModel } from "pck-general-components";
export class AppointmentOutPatientModel extends EntityModel {
    hospital: string = "";
    departmentId: string = "";
    clinicId: string = "";
    serviceId: string = "";
    selectionType: string = "";
    primaryConsultant: string = "";
    userId: any;
    facilityId: any;
    appointmentStatus: string = "";
}
export class RcAvilableNonAvilable {
    fromDate: any;
    toDate: any;
    fromTime: any;
    toTime: any;
}

