import { EntityModel } from 'pck-general-components';
import { PayScaleMasterSalaryCalculation } from './PayScaleMasterSalaryCalculation';

export class PayScaleMaster extends EntityModel {
    payScaleName: string;
    basicSalary: number;
    remarks: string;
    totalMonthlySalary: number;
    totalAnnualSalary: number;
    deductProfessionTaxFlag: boolean;
    deductProfessionTaxAmount: number;
    totalAnnualTaxableAmount: number;
    totalTdsAmount: number;
    monthlyTdsAmount: number;
    totalTakehomeAmount: number;
    facilityId: string;
    payScaleMasterSalaryCalculation: PayScaleMasterSalaryCalculation[];
}