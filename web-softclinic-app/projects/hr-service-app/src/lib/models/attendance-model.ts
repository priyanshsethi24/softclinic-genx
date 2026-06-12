import { EntityModel } from 'pck-general-components';

export class AttendanceModel extends EntityModel {
    employeeId: string;
    punchType: string;
    punchTime: any;
    punchDate: any;
    fromDate: string;
    toDate: string;
    startTime: string;
    endTime: string;
    markAs: string;
    userId: string;
    tenantId: string;
    facilityId: string;
}