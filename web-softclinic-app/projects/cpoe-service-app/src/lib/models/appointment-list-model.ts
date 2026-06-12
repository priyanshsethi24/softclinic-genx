import { Time } from '@angular/common';

export class AppointmentListModel {
    id: string;
    patientId: string;
    patientName: string;
    CrNo: string;
    regDate: Date;
    appointmentDate: Date
    appointmentTime: Time;
    doctorId: string;
    doctorName: string;
    appointmentStatus: string;
}

export class SearchModel {
    facilityId: string = "";
    fromdate: Date;
    todate: Date;
    appointmentStatus: any;
    departmentId: string = "";
    clinicId: string = "";
    doctorId: string = "";
    userId: any;
}