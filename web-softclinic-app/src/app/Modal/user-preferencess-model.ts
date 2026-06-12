
import { EntityModel } from 'pck-general-components';

export class UserPreferencessModel extends EntityModel {
    roleId: string;
    clinicId: string;
    departmentId: string;
    facilityId: string;
    userId: string;
    roles: any = [];
    storeId: string;
    doctorId: string;
}