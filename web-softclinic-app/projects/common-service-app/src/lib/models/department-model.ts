import { EntityModel } from 'pck-general-components';

export class DepartmentModel extends EntityModel {
    code: string;
    departmentName: string;
    facilityId: string = "";
    facilityname: string;
    type: string = "";
    typeName: string;
    locationId: string = '';
    head: string;
}
