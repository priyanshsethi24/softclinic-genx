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
import { EmployeeSalaryModel } from './employee-salary-model';
export class EmployeeModel extends EntityModel {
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
    employeeProfessionalDetail: EmployeeProfessionalDetail;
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
    workLocation: string;
    work_location: string;
    date_Of_Joining: any;
    designation: string;
    employeesalarydetail: EmployeeSalaryModel[];
    postOffice: string = '';
    village: string = '';
    street: string = '';
    location: string = '';
    pincode: string = '';
    district: string = '';
    city: string = '';
    state: string = '';
    country: string;
    pan: string = '';
    countryName: string;
    stateName: string;
    department?: any;
    doj: any;
    post_office: string = '';
    source: string = "00000000-0000-0000-0000-000000000000";
    facilityId: string;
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
