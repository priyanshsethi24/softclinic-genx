import { EntityModel } from 'pck-general-components';

export class BaseRateplanModel extends EntityModel {
    facilityId: string;
    startDate: any;
    endDate: any;
    tenantId: string;
    currencyId: string;
    baseRatePlanDetails: BaseRateplanDetailsModel[]
}

export class BaseRateplanDetailsModel {
    id: number;
    baseRateplanId: string;
    serviceId: string;
    serviceGroupId: string;
    serviceTypeId: string;
    serviceName: string;
    serviceGroup: string;
    serviceType: string;
    allowMinMaxAmount: boolean = false;
    defaultRate: number;
    minimumRate: number;
    maximumRate: number;
    billClassId: string;
    ratePlanRate: number;
    classWiseRate: string;
}