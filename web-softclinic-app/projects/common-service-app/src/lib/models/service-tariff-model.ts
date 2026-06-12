import { EntityModel } from "pck-general-components";
import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { Time } from '@angular/common';

export class ServiceTariffModel extends EntityModel {
  // ServiceGroupId;
  // ServiceId;
  serviceId: string;
  serviceName: string;
  tariffFacilityId: string;
  tariffFacility: string;
  baseCurrencyId: string;
  tariffStartDate: Date;
  tariffStartTime: Time;
  tariffEndTime: Time;
  tariffEndDate: Date;
  standardTariff: number = 0;
  depositAmount: number;
  securityAmount: number;
  isDeffForExtPatient: boolean;
  isDoctorWiseTariff: boolean;
  isBedWiseTariff: boolean;
  extPatientTariff: number = 0;
  isFinancialTariff: boolean;
  isOrgTariff: boolean;
  isOrgFinTariff: boolean;
  isSurgeonTariff: boolean;
  doctoname: string;
  tariffamount: number;
  currency: string;
  isOrganizationWishTariff: boolean;
  isOrganizationBedWishTariff: boolean;
  facilityId: string;
}
