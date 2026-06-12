import { EntityModel } from "pck-general-components";
import { PatientqueuedetailsModel } from './patientqueuedetails-model';
import { PatientqueuemasterModel } from './patientqueuemaster-model';
import { PatientregistrationfeeModel } from './patientregistrationfee-model';
import { PatientregistrationfeedetailModel } from './patientregistrationfeedetail-model';
import { PatientregistrationrenewaldetailModel } from './patientregistrationrenewaldetail-model';
import { PatientregistrationreprintdetailModel } from './patientregistrationreprintdetail-model';
import { RegistrationparaminfodetailModel } from './registrationparaminfodetail-model';

export class RegistrationtypeModel extends EntityModel {
  regType: string;
  facilityId: string;
  facilityType: string;
  regCategory: string;
  regCategoryType: string;
  queuemanagementApplicable: boolean;
  chargeRegistrationFee: boolean;
  renewalRegistrationFee: boolean;
  cardReprintFee: boolean;
  isdefualt:boolean;
  registrationParamInfoDetail: RegistrationparaminfodetailModel[] = [];
  patientQueueDetails: PatientqueuedetailsModel[] = [];
  patientQueueMaster: PatientqueuemasterModel;
  patientRegistrationFee: PatientregistrationfeeModel;
  patientRegistrationFeeDetail: PatientregistrationfeedetailModel[] = [];
  patientRegistrationRenewalDetail: PatientregistrationrenewaldetailModel[] = [];
  patientRegistrationReprintDetail: PatientregistrationreprintdetailModel[] = [];
}
