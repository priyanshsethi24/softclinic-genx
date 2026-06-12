import { EntityModel } from 'pck-general-components';

export class SubjectiveObjectiveModel extends EntityModel {
    patientId: string;
    visitNumberId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    subjectiveDetail: string;
    objectiveDetail: string;
    visitTypeId: string;
    appointmentId: string;
    doctorId: string;
    facilityId: string;
}