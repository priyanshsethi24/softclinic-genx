import { EntityModel } from 'pck-general-components';

export class TenantcodeModel extends EntityModel {
    codeType: string;
    formatType: string;
    prefix: string;
    seperator: string;
    codeDigit: number = 0;
    sequence: number = 0;
    codeSample: string;
    resetMonth: string;
    codeGenerationUsing: string;
    seriesType: string;
    parentApplicable: boolean;
    parentId: string;
    facilityId: string;
    facilityName: string;
    storeId: string;
    storeName: string;
    tenantCodeConfigurationFacility: TenantCodeConfigurationFacility[];
}

export class TenantCodeConfigurationFacility extends EntityModel {
    codeType: string;
    formatType: string;
    prefix: string;
    seperator: string;
    codeDigit: number = 0;
    sequence: number = 0;
    codeSample: string;
    resetMonth: string;
    seriesType: string;
    parentApplicable: boolean;
    parentId: string;
    facilityId: string;
    facilityName: string;
    storeId: string;
    storeName: string;
    eventId: string;
    eventName: string;
    tenantCodeConfigurationDtlId: string;
}
