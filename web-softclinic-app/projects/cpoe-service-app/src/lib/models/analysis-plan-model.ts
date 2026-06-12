import { EntityModel } from 'pck-general-components';

export class AnalysisPlanModel extends EntityModel {
    patientId: string;
    visitNumberId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    analysisPlanDetail: string;
    appointmentId: string;
    visitTypeId: string;
    doctorId: string;
    facilityId: string;
}