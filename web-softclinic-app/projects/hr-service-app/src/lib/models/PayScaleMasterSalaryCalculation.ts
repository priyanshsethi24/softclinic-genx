import { EntityModel } from 'pck-general-components';

export class PayScaleMasterSalaryCalculation extends EntityModel {
    id: string; // Guid
    srNo: number;
    tenantId: string; // Guid
    code: string;
    payScaleMasterId: string; // Nullable Guid
    payScaleName: string;
    amount: number;
    formula: string;
}