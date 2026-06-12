import { EntityModel } from 'pck-general-components';
import { PatientConsultationSoapNotesModel } from './patient-consultation-soap-notes-model';

export class ChiefComplaintsModel extends EntityModel {
    speciality: string;
    terminology: string = "";
    terminologyCode: string;
    freetext: boolean;
    name: string;
    display: string;
    tenantId: string;
    patientConsultationSoapNotes: PatientConsultationSoapNotesModel;
}
