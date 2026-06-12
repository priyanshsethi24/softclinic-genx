import { EntityModel } from 'pck-general-components';

export class ProcurementTaxModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    facilityId: any;
    facilityName: string;
    applicableTo: string;
    applicableToName: string;
    taxStructureId: string;
    taxStructureName: string;
    fromDate: string;
    fromDateShow: string;
    toDate: string;
    toDateShow: string;
    toDateCheck: boolean;
    status: string;
    statusName: string;
    totalTaxAmount: string;
    procurementTaxConfiguration: ProcurementTaxConfiguration[];
    taxStructureApplicableItem: TaxStructureApplicableItem[];
}

export class ProcurementTaxConfiguration {
    id: string
    taxConfigurationId: string;
    taxComponentId: string;
    taxComponentName: string;
    applicable: boolean;
    standardTaxValue: string;
    script: string;
    inputAccount: string;
    outputAccount: string;
}
export class TaxStructureApplicableItem {
    id: string;
    taxConfigurationId: string;
    itemCategoryId: string;
    isItemCategory: boolean;
    itemName: string;
    iseditmode: boolean;
}

export class SearchModel {
    facilityId: string;
    applicableTo: string;
    taxStructureId: string;
    status: string;
}

