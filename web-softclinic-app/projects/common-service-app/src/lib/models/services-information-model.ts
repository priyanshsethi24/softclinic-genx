import { EntityModel } from "pck-general-components";
import { ServicesInformationSettingModel } from "./services-information-setting-model";
import { ServiceInformationConfigSettingsModel } from "./service-information-config-settings-model";
import { Time } from '@angular/common';

export class ServicesInformationModel extends EntityModel {
  id: string;
  serviceId: string;
  serviceName: string;
  serviceCategoryId: string;
  serviceCategory: string;
  applicableGender: string;
  serviceOpVisitTypeId: string;
  applicableVisitTypeId: string;
  applicableVisitType: string;
  estimatedTimeToPerform: BigInteger;
  bloodComponentId: string;
  bloodComponent: string;
  isLimitedPeriodService: boolean;
  fromDateAndTime: Date;
  toDateAndTime: Date;
  isAssociatedWithOthers: boolean;
  associatedServiceId: string;
  serviceDescription: string;
  specialInstructions: string;
  serviceIds: any;
  // serviceMandatoryQuestion: string;
  fromTime: Time;
  toTime: Time;
}
