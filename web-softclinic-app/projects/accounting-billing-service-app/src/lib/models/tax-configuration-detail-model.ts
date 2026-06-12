import { EntityModel } from "pck-general-components";
import { TaxConfigurationDetailValuesModel } from './tax-configuration-detail-values-model';

export class TaxConfigurationDetaiModel {
    id: string;
    taxconfigurationCode: string;
    visitType: string;
    servicesMedications: string;
    taxConfigurationDetailValues: TaxConfigurationDetailValuesModel[];
}