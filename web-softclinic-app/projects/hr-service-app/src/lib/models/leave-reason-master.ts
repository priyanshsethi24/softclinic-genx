import { EntityModel } from 'pck-general-components';

export class LeaveReasonMaster extends EntityModel {
    leaveReason: string;
    interval: number;
    leaveType: string;
    description: string;
    facilityId: string;
}