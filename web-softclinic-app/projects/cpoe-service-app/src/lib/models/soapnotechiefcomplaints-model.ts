import { Time } from '@angular/common';
import { EntityModel } from 'pck-general-components';
import { PatientConsultationSoapNotesModel } from './patient-consultation-soap-notes-model';

export class SoapNoteChiefComplaintsModel extends EntityModel {
    PatientId: string;
    visitNumberId: string;
    visitTypeId: string;
    soapNotesDate: any;
    SoapNotesTime: Time;
    chiefComplainId: string;
    display: string;
    displayCheifName: string;
    freetext: boolean = false;
    name: string;
    tenantId: string;
    appointmentId: string;
    doctorId: string;
    onsetNumber: number;
    onsetDuration: string;
    onsetDurationName: string;
    remarks: string;
    durationName: string;
    facilityId: string;
    patientConsultationSoapNotes: PatientConsultationSoapNotesModel;

}