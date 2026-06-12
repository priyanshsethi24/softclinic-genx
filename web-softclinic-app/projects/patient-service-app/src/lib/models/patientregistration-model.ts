import { PatientfertilityinformationdetailsModel } from './patientfertilityinformationdetails-model';
import { EntityModel } from "pck-general-components";
import { PatientcontactdetailsModel } from "./patientcontactdetails-model";
import { PatientdeathdetailModel } from "./patientdeathdetail-model";
import { PatientsignaturedetailModel } from "./patientsignaturedetail-model";
import { PatientrefferealdetailModel } from "./patientrefferealdetail-model";
import { PatientphotographdetailModel } from "./patientphotographdetail-model";
import { PatientpersonalidentificationdetailsModel } from "./patientpersonalidentificationdetails-model";
import { PatientinsurancecardimageModel } from "./patientinsurancecardimage-model";
import { PatientguardiandetailsModel } from "./patientguardiandetails-model";
import { PatientfingerprintdetailModel } from "./patientfingerprintdetail-model";
import { PatientpersonalinfoModel } from "./patientpersonalinfo-model";
import { PatientemergencycontactdetailsModel } from "./patientemergencycontactdetails-model";
import { PatregiModel } from './patregi-model';
import { PatientinsurancedetailModel } from './patientinsurancedetail-model';

export class PatientregistrationModel {
  patregi: PatregiModel;
  patientContactDetail: PatientcontactdetailsModel;
  patientEmergencyContactDetails: PatientemergencycontactdetailsModel;
  patientDeathDetail: PatientdeathdetailModel;
  patientFingerPrintDetail: PatientfingerprintdetailModel;
  patientGuardianDetails: PatientguardiandetailsModel;
  patientInsuranceCardImage: PatientinsurancecardimageModel;
  patientPersonalIdentificationDetails: PatientpersonalidentificationdetailsModel[];
  patientPersonalInfo: PatientpersonalinfoModel;
  patientPhotographDetail: PatientphotographdetailModel;
  patientReferralDetails: PatientrefferealdetailModel;
  patientSignatureDetail: PatientsignaturedetailModel;
  patientInsuranceDetail: PatientinsurancedetailModel[];
  patientFertilityInformationDetail: PatientfertilityinformationdetailsModel;
  facilityIdForFilter: string = '';
  aadhaarQrData: string = '';
  aadhaarManualInput: string = '';
  showManualInput: boolean = false;
}
