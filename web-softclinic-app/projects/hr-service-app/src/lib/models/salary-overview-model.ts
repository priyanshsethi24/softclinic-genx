import { EntityModel } from 'pck-general-components';

export class SalaryOverviewModel extends EntityModel {

    employeeName: string;
    employeeId: string;
    selectedDate: string;
    workingDays: number;
    presentDays: number;
    absentDays: number;
    paidLeave: number;
    unPaidLeave: number;
    totalSalary: number;
    otherDeduction: string;
    tdsAmount: number;
    pTax: string;
    salary: number;
    payScaleId: string;
    payScaleName: string;
}