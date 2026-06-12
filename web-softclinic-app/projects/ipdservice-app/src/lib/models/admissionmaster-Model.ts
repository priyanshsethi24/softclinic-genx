import { EntityModel } from 'pck-general-components';

export class admissionmasterModel extends EntityModel {
    admissionVisitType: any = 'MEDICAL';
    facilityid: any;
    facilityname: string;
    amount: string;
    currency: string;
}