import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class RatePlanDefinitionModel extends EntityModel {
    facilityId: string;
    effectiveStartDate: any;
    endDate: any;
    baseRefTariffId: string;
    ratePlanDetails: Array<RateplanDetails>;
}

export class RateplanDetails {
    id: string;
    serviceCode: string;
    rateplanId: string;
    serviceGroupId: string;
    serviceId: string;
    serviceTypeId: string;
    serviceName: string;
    serviceGroup: string;
    serviceType: string;
    rate: Decimal;
    baseRate: Decimal;
    billClassId: string;
    classWiseRate: Decimal;
}

export enum ModificationValueType {
    'Amount',
    'Percentage'
}

export enum FilterByService {
    'Service',
    'Service Group',
    'Service Type'
}

export enum RoundOfValue {
    'x1',
    'x5',
    'x10'
}