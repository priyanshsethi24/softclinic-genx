import { EntityModel } from 'pck-general-components';

export class EmployeeLeaveRequest extends EntityModel {
    employeeId: string;
    leaveStartDate: Date | null | any;
    leaveEndDate: Date | null | any;
    leaveTypeId: string | null;
    leaveReasonId: string | null;
    totalDays: number;
    leaveStatus: string;
    remarks: string;
    facilityId: string;
}
