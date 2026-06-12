export class EmployeeDependentDetail {
    id: string;
    employeeId: string;
    prefix: string = "";
    prefixText: string;
    relation: string = "";
    relationText: string;
    gender: string;
    genderText: string;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: Date;
    crNumber: string;
    validTill: Date;
    guardian: boolean;
    dependentNumber: number;
    iseditmode: boolean;
}