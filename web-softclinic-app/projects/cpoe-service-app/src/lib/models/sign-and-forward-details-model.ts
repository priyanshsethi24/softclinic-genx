import { EntityModel } from 'pck-general-components';

export class SignAndForwardDetailsModel extends EntityModel {
    patientId: string;
    doctorId: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    patientConsultationSoapId: string;
    forwardTo: string;
    forwardFor: string;
    email: string;
    message: string;
    isStatus: boolean = true;
    cc: string;
    type: string;
    facilityId: string;
}
