import { EntityModel } from 'pck-general-components';

export class FollowUpModel extends EntityModel {
    patientId: string;
    visitNumberId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    followUpDetail: string;
    appointmentId: string;
    visitTypeId: string;
    doctorId: string;
    duration: string;
    durationName: string;
    followUpAfter: number;
    followUpDate: any;
    followUpDateDisplay: any;
    facilityId: string;
}