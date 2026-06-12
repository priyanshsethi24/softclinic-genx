export class EmployeeSalaryModel {
    id: string;
    employeeId: string;
    annual_salary: number;
    pay_scale_type_master_id: string;
    calculation_type: string;
    monthly: number;
    annually: number;
    iseditmode: boolean = false;
    component: String;
}