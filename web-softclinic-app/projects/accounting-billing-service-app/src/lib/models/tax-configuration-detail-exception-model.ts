import { EntityModel } from "pck-general-components";

export class TaxConfigurationDetailExceptionModel {
    id: string;
    taxconfigurationdetailvalueCode: string;
    exceptionConfigurationLevel: string;
    exceptionItem: string;
    iseditmode: boolean = false;
    taxConfigure: TaxConfigure[];
    exceptionItemDisplay: string;
    taxComponentStandardTaxValue: string;
    taxComponentStandardTaxValueArrayList: any;
}

export class TaxConfigure {
    taxComponentStandardTax: string;
    taxComponentStandardTaxName: string;
    taxComponentStandardTaxValue: string;

}