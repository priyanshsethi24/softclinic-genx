import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class OrganisationRatePlanDefinitionModel extends EntityModel {
    facilityId: string;
    effectiveStartDate: any;
    endDate: any;
    baseRefTariffId: string;
    organisationRatePlanDetails: Array<OrganisationRatePlanDetails>;
    currencyId: string;

}

export class OrganisationRatePlanDetails {
    id: string;
    serviceCode: string;
    code: string;
    ratePlanId: string;
    facilityId: string;
    serviceGroupId: string;
    serviceId: string;
    serviceTypeId: string;
    serviceName: string;
    serviceGroup: string;
    serviceType: string;
    rate: Decimal;
    allowMinMaxAmount: boolean = false;
    defaultRate: number;
    minimumRate: number;
    maximumRate: number;
    billClassId: string;
    classWiseRate: Decimal;
    select: boolean = false;
    className: string;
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