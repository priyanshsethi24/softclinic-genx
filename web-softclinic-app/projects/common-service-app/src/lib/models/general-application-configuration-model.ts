import { Time } from '@angular/common';
import { EntityModel } from "pck-general-components";

export class GeneralApplicationConfigurationModel extends EntityModel {

  isApplicationSupportKey: boolean;

  isApplicationSupportLabel: boolean;

  isApplicationTooltip: boolean;

  UHID: boolean;

  FIRSTNAME: boolean;

  MIDDLENAME: boolean;

  LASTNAME: boolean;

  AGE: boolean;

  GENDER: boolean;

  MOBILENO: boolean;

  ADDRESS: boolean;

  DOA: boolean;

  BEDNO: boolean;

  DATEOFBIRTH: boolean;

  DOCTORNAME: boolean;

  DOCTORSPECIALITY: boolean;

  IPDNO: boolean;

  ADMISSIONTIME: boolean;

  WARD: boolean;

  WARDCATEGORY: boolean;

  CITY: boolean;

  defaultCityId: string;

  defaultCountryId: string;

  defaultStateId: string;

  defaultTownAreaCityId: string;

  dateFormate: string;

  timeFormate: string;

  timezoneId: string;

  isEnableVoiceTextConversion: boolean;

  facilityId: string;

  primaryLanguageId: string;

  patientBannerFormateId: string;

  sacondaryLanguageId: string;

  screenOrientationId: string;

  defaultDistrictId: string;

  language: string;

  defaultPrint: string;

  pageType: string = "A4";

  headerHeight: string;

  Width: string;

  Height: string;

  TopBottom: string;

  LeftRight: string;

  PageTopBottom: string;

  PageLeftRight: string;

  PaddingTop: string;

  PaddingBottom: string;

  PaddingRight: string;

  PaddingLeft: string;

  PerSheet: string;

  FontSize: string;

  footerHeight: string;

  plainHeader: string;

  plainFooter: string;

  plainLeft: string;

  plainRight: string;

  letterHeader: string;

  letterFooter: string;

  letterLeft: string;

  letterRight: string;

  isPincodeMandatory: boolean = true;

  pincodeLength: number = 6;

  showOrederNo: boolean;

  showPreparedBy: boolean;

  isPatientprefixMandatory: boolean;

  saveUnregisterPatient: boolean;

  isPatientConditionMandatory: boolean;
}
