export class EmployeeMoreInformationModel {
    id: string;
    employeeId: string;
    relationshipPrefix: string = "";
    prefix: string = "";
    firstName: string;
    middleName: string;
    lastName: string;
    nationality: string = "00000000-0000-0000-0000-000000000000";
    religion: string = "00000000-0000-0000-0000-000000000000";
    maritalStatus: string = "00000000-0000-0000-0000-000000000000";
    bloodGroup: string = "00000000-0000-0000-0000-000000000000";
    crnumber: string;
}
