import { EntityModel } from 'pck-general-components';

export class LeavetypeMaster extends EntityModel {
    leavetype: string;
    unpaidLeave: boolean;
    description: string;
    facilityId: string;
}