import { EntityModel } from 'pck-general-components';
import { Time } from '@angular/common';
import { PatienteligibilitydetailModel } from './patienteligibilitydetail-model';
import { OtherDetailsModel } from './other-details-model';
import { PackageDetailsModel } from './package-details-model';
import { PreviousAppointmentsModel } from './previous-appointments-model';
import { ReferralDetailsModel } from './referral-details-model';
import { PatientInfo } from 'patient-service-app';

export class BaymanagementModel extends PatientInfo {
    id: string;
    code: string;
    visitType: string = "OUTPATIENT";
    visitNumber: string;
    episodNumber: string;
    externalPatient: boolean = false;
    isReferralPatient: boolean = false;
    appointmentCategoryId: string = "";
    patientCondition: string = "";
    name: string;
    clinicId: string;
    serviceId: string = "";
    appointmentDate: any;
    startTime: any;
    endTime: any;
    appointmentStatus: string = "BOOKED";
    patientComplaint: string;
    departmentId: string;
    status: string;
    patienteligibilitydetailModel: PatienteligibilitydetailModel;
    referralDetailsModel: ReferralDetailsModel;
    packageDetailsModel: PackageDetailsModel[];
    previousAppointmentsModel: PreviousAppointmentsModel[];
    otherDetailsModel: OtherDetailsModel;
    appointmentRecursive: AppointmentRecursive;
    appoitmentFullDate: string;
    cityName: string;
    patientTypee: string;
    AgeCalculate: string;
    appoitmentTime: string;
	queeNo: string = "";
}

export class AppointmentRecursive {
    id: string;
    AppointmentId: string;
    startDate: Date;
    endDate: Date;
    startTime: Time;
    endTime: Time;
    recurrenceType: string = "weekly";
    repeatOnDay: any;
    repeatEvery: number;
    recurrencestartdate: Date;
    recurrenceenddate: Date;
    occurrence: number;
}
