export class EmployeeServiceGroupAndActivity {
    id: string;
    employeeId: string;
    facilityId: string = "00000000-0000-0000-0000-000000000000";
    restrictionLevel: string = "servicegrouplevel";
    serviceGroupId: string = "00000000-0000-0000-0000-000000000000";
    serviceId: string = "00000000-0000-0000-0000-000000000000";
}

export enum RestrictionLevel {
    ServiceGroup,
    Service
}