import { PatientConsultationSoapNotesModel } from './patient-consultation-soap-notes-model';
import { VitalMasterModel } from './vital-master-model';
import { EntityModel } from 'pck-general-components';

export class PatientVitalSignRecordingAndReviewingModel extends EntityModel {
    doctorId: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: Date;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    appointmentId: string;
    mobileNo: string;
    doctorName: string;
    patientId: string;
    visitNumberId: string;
    visitTypeId: string;
    vitalSignChartId: string;
    vitalSignChartDate: any;
    vitalSignChartTime: string;
    displayDateTime: any;
    //duration: string = "0";
    ageGender: string;
    age: any;
    appointmentDate: any;
    registrationDate: any;
    duration: string = "Last24hrs";
    vitalSignRecordingDetails: VitalSignRecordingModel[] = [];
    patientConsultationSoapNotes: PatientConsultationSoapNotesModel;
}
export class VitalSignRecordingModel {
    id: string;
    patientVitalSignRecordingAndReviewingId: string;
    vitalSignChartId: string;
    vitalSignChartDate: Date;
    vitalSignChartTime: string;
    vitalSignParameterId: string;
    vitalSignParameterName: string;
    vitalSignParameterNamePlaceHolder: string;
    vitalValue: string;
    minimumValue: number;
    maximumValue: number;
    parameterType: string;
    type: string;
    vitalDefualtValue: string;
    positions: string;
    measurementSite: string;
    source: any;
    rhythm: string;
    volume: string;
    character: string;
    oxygenSource: string;
    oxygenFlowRate: string;
    iseditmode: boolean = false;
    formulaItem: boolean = false;
    showPosition: boolean = false;
    showMeasurementFrom: boolean = false;
    showSource: boolean = false;
    showRhythm: boolean = false;
    showVolume: boolean = false;
    showCharacter: boolean = false;
    showOxygenSource: boolean = false;
    showFlowRate: boolean = false;
    // vitalSignChartSectionId: string;
    vitalSignChartSectionName: string;
    positionsName: string;
    measurementSiteName: string;
    sourceName: string = "";
    formula: string = "";
    rhythmName: string;
    volumeName: string;
    characterName: string;
    oxygenSourceName: string;
    oxygenFlowRateName: string;
    displayDateTime: any;
    isskipInDesign: boolean = false;
    vitalSignChartSectionId: any;
    sequence: number;
    sequenceNumber: number;
    vitalSignParameter: VitalMasterModel;
    vitalActualName: string;
}
export class VitalReportData {
    vitalName: string;
    vitalValue: string;
    vitalUnit: string;
    vitalDate: string;
    vitalStatus: string = "";
    sequenceNumber: number;
    chartSectionId: string;
    appointmentId: string;
}
export enum Duration {
    'Last 24 Hrs',
    'Last 7 Days',
    'Last 15 Days',
    'Last 1 Months',
    'Last 3 Months',
    'Last 6 Months',
    'Last 1 Years',
    'Last 2 Years'
}