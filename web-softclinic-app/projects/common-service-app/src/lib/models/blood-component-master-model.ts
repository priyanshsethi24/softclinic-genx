import { EntityModel } from 'pck-general-components';

export class BloodComponentMasterModel extends EntityModel {
    code: string;
    Name: string;
    status: string;
    displaySequence: number = 0;
    facilityId: string;
}
