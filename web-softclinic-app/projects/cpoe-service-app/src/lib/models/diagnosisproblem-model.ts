import { PatientInfo } from 'patient-service-app';
import { DiagnosisdetailModel } from './diagnosisdetail-model';
import { EntityModel } from 'pck-general-components';
import { ProblemdetailModel } from './problemdetail-model';


export class DiagnosisproblemModel extends PatientInfo {
    id: string;
    code: string;
    name: string;
    status: string;
    displayName: string;
    checked: boolean;
    patientId: string;
    visitTypeId: string;
    visitNumberId: string;
    motherCrNo: string;
    patientcode: string;
    appointmentId: string;
    appointmentDate: string;
    doctorName: string;
    display: string;
    display2: string;
    chronicProblem: boolean;
    diagnosisdetailModel: DiagnosisdetailModel[];
    problemdetailModel: ProblemdetailModel[];
}
