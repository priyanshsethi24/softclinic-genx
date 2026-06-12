import { EntityModel } from "pck-general-components";
import { EmployeeContactDetailModel } from './employee-contact-detail';
import { EmployeeEducationDetail } from './employee-education-detail';
import { EmployeeBiometrics } from './employee-biometrics';
import { EmployeeHierarchy } from './employee-hierarchy';
import { EmployeeProfessionalDetail } from './employee-professional-detail';
import { EmployeeServiceGroupAndActivity } from './employee-service-group-activity';
import { EmployeeDepartmentCaptureArea } from './employeed-department-capture-area';
import { EmployeeDependentDetail } from './employee-dependent-detail';
import { EmployeeMoreInformationModel } from './employee-more-information-model';
import { BankDetails } from './bank-details';
import { FileManagerModel } from './file-manager-model';
import { EmployeeSalaryDetailComponent } from '../components/employee-salary-detail/employee-salary-detail.component';
import { EmployeeSalaryModel } from './employee-salary-model';

export class NewEmployeeModel extends EntityModel {
    code: string;
    name: string;
    employeeNumber: string;
    firstName: string;
    middleName: string;
    lastName: string;
    prefix: string = "00000000-0000-0000-0000-000000000000";
    gender: string = "";
    dob: any;
    mobileNumber: string;
    emailAddress: string;
    loginAccessenable: boolean;
    relationshipPrefix: string = "00000000-0000-0000-0000-000000000000";
    nationality: string = "00000000-0000-0000-0000-000000000000";
    religion: string = "00000000-0000-0000-0000-000000000000";
    maritalStatus: string = "00000000-0000-0000-0000-000000000000";
    bloodGroup: string = "00000000-0000-0000-0000-000000000000";
    crnumber: string;
    IsCreateUser: boolean = false;
    UserId: string = "";
    roleIds: any;
    userRoles: any;
    employeeMoreInformation: EmployeeMoreInformationModel;
    employeeContactDetail: EmployeeContactDetailModel[];
    employeeEducationDetail: EmployeeEducationDetail[];
    employeeBiometrics: EmployeeBiometrics[];
    employeeHierarchy: EmployeeHierarchy;
    employeeServiceGroupAndActivity: EmployeeServiceGroupAndActivity[];
    employeeDepartmentCaptureArea: EmployeeDepartmentCaptureArea[];
    employeeDependentDetail: EmployeeDependentDetail[];
    bankDetails: BankDetails;
    fileManager: FileManagerModel[];
    employeeGender: string;
    employeeNationality: string;
    employeeDesignation: string;
    employeeDepartment: string;
    prefixnName: string;
    work_location: string;
    date_Of_Joining: any;
    doj: any;
    designation: string;
    employeesalarydetail: EmployeeSalaryModel[];
    department?: any;
    post_office: string = '';
    village: string = '';
    street: string = '';
    location: string = '';
    pincode: string = '';
    pan: string = '';
    city: string;
    cityName: string;
    state: string;
    stateName: string;
    country: string;
    countryName: string;
    source: string = "00000000-0000-0000-0000-000000000000";
}

export enum CodeBlueStatus {
    Blue,
    Green,
    Red
}

export enum ContactType {
    'Parmanent',
    'Present'
}
