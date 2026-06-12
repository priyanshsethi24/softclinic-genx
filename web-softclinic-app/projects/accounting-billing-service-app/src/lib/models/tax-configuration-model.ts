import { Time } from '@angular/common';
import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from "pck-general-components";
import { TaxConfigurationDetailExceptionModel } from './tax-configuration-detail-exception-model';
import { TaxConfigurationDetaiModel } from './tax-configuration-detail-model';

export class TaxConfigurationModel extends EntityModel {
    fromDate: Date;
    fromTime: Time;
    toDate: Date;
    toTime: Time;
    facilityId: string;
    facilityName: string;
    serviceTax: Decimal;
    taxConfigurationDetails: TaxConfigurationDetaiModel[];
}
export class VisitTypeData {
    id: string;
    taxconfigurationCode: string;
    visitType: string;
    taxComponents: TaxComponents[];
}

export class TaxComponents {
    taxId: string;
    taxName: string;
    TaxConfigurationDetail: TaxConfigurationDetail[];
}

export class TaxConfigurationDetail {
    id: string;
    taxConfigurationType: string;
    taxId: string;
    taxParentId: string;
    applicable: boolean;
    standardTaxValue: number;
    isException: boolean;
    isexception: boolean;
    taxConfigurationDetailsId: string;
    taxconfigurationdetailCode: string;
    taxConfigurationDetailExceptions: TaxConfigurationDetailExceptionModel[];
}

export class UITaxModel extends EntityModel {
    fromDate: Date;
    fromTime: Time;
    toDate: Date;
    toTime: Time;
    visitTypeTaxConfiguration: VisitTypeData[];
}