import { EntityModel } from 'pck-general-components';

export class PayScaletypeMaster extends EntityModel {
    payScaletype: string;
    taxableType: string;
    payType: string;
    payPeriod: string;
    formula: string;
    description: string;
    formulafor: string;
    formulafordata: string;
    map: any;
    facilityId: string;
}