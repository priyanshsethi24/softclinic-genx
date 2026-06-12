import { EntityModel } from "pck-general-components";
import { UOMMasterConversionModel } from './uom-master-convertsion-model';

export class UOMMasterModel extends EntityModel {
    uomTypeId: string = "";
    uomCodePlural: string;
    isdefault: string;
    noofdecimal: Number = 0;
    isuomconversion: string;
    isdefaultchecked: boolean;
    isuomconversionchecked: boolean = false;
    facilityId: string;
    uomMasterConversion: UOMMasterConversionModel;
}
