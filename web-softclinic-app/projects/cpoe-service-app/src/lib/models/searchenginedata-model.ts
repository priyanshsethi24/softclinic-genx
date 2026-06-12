import { PatientregistrationModel } from 'patient-service-app';
import { DiagnosisdetailModel } from './diagnosisdetail-model';
import { MedicationdetailsModel } from './medicationdetails-model';
import { PatientVitalSignRecordingAndReviewingModel } from './patient-vital-sign-recording-and-reviewing-model';
import { SoapNoteChiefComplaintsModel } from './soapnotechiefcomplaints-model';

export class SearchenginedataModel {
    patientinfo: PatientregistrationModel;
    chiefcomplain: SoapNoteChiefComplaintsModel[] = [];
    diagnosis: DiagnosisdetailModel[] = [];
    patientVitalSignRecordingAndReviewing: PatientVitalSignRecordingAndReviewingModel;
    medication: MedicationdetailsModel[] = [];
    tenantId: string;
    doctorId: string;
    page: number;
    perPage: number;
    orderBy: string;
    direction: string; //"asc" | "desc"
    searchColumns: string[];
    searchValue: string;
    extraPredicate: string;
}

