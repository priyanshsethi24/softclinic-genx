import { EntityModel } from 'pck-general-components';

export class ReasonsAddmissionRequestModel extends EntityModel {
    code: string;
    comment: string;
    name: string;
    facilityId: string;
    facilityname: string;
}