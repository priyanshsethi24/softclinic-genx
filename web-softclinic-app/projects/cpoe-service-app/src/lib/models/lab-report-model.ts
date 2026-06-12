import { EntityModel } from 'pck-general-components';

export class LabReportModel extends EntityModel {
    labResult: string;
    labResultUom: string;
    investigation: string;
    investigationDisplay: string;
    labDate: any;
    dateDisplay: any;
    uom: string;
    remarks: string;
    display: string;
    patientId: string;
    appointmentId: string;
    visitNumberId: string;
    visitType: string;
    codeElement: string;
    facilityId: string;
}
