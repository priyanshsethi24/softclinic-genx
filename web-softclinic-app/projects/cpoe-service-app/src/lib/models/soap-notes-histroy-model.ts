import { EntityModel } from 'pck-general-components';
import { PatientConsultationSoapNotesModel } from './patient-consultation-soap-notes-model';

export class SoapNotesHistroyModel extends EntityModel {
    patientId: string;
    visitNumberId: string;
    soapNotesDate: any;
    soapNotesTime: string;
    medicalDetail: string;
    familyDetail: string;
    socialDetail: string;
    appointmentId: string;
    doctorId: string;
    visitTypeId: string;
    surgicalHistory: string;
    facilityId: string;
    patientConsultationSoapNotes: PatientConsultationSoapNotesModel;
}