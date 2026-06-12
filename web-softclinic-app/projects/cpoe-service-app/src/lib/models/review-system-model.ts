import { EntityModel } from 'pck-general-components';

export class ReviewSystemModel extends EntityModel {
    patientId: string;
    visitNumberId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    reviewSystemDetail: string;
    appointmentId: string;
    visitTypeId: string;
    doctorId: string;
    facilityId: string;
}