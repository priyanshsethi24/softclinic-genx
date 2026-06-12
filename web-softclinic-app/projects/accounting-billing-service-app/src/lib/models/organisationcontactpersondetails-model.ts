import { EntityModel } from 'pck-general-components';

export class OrganisationContactPersonDetailsModel extends EntityModel{
    id:string;
    organisationId: string;
    salutation: string;
    contactPersonName: string;
    designation: string;
    designationDisplayName: string;
    phone1: string;
    extension: string;
    phone2: string;
    emailId: string;
    iseditmode: boolean = false;
}