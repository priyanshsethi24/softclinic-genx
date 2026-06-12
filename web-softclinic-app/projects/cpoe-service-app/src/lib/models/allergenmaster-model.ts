import { EntityModel } from 'pck-general-components';

export class AllergenmasterModel extends EntityModel {
    allergyCategory: string = "";
    terminology: string = "";
    terminologyCode: string;
    terminologyName: string;
    freeText: boolean;
    facilityId: string;
}
