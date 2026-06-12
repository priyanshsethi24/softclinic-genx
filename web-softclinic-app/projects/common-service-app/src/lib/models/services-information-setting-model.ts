import { EntityModel } from "pck-general-components";

export class ServicesInformationSettingModel {
  //service: string;
  serviceId: string;
  // serviceName: string;
  id: string;
  appointmentRequired: boolean;
  appointmentRestrictions: string;
  appointmentRestrictionsId: string;
  consentRequired: boolean;
  consentForm: string;
  consentFormId: string;
  isPerformedOnSpecificDays: boolean;
  weekDaysList: string;
  reorderDuration: BigInteger;
  durationUom: string;
  durationUomId: string;
}
