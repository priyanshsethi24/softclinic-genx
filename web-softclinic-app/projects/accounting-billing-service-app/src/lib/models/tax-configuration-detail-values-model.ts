import { EntityModel } from "pck-general-components";
import { TaxConfigurationDetailExceptionModel } from './tax-configuration-detail-exception-model';

export class TaxConfigurationDetailValuesModel {
    id: string;
    visitTypeId: string;
    taxconfigurationdetailCode: string;
    taxComponentSubComponent: string;
    taxComponentSubComponentName: string;
    parentId: string;
    applicable: boolean;
    standardTaxValue: number;
    isException: boolean;
    isexception: boolean;
    taxConfigurationDetailExceptions: TaxConfigurationDetailExceptionModel[];
}