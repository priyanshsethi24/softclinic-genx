import { EntityModel } from 'pck-general-components';

export class EmployeeSpecialityModel extends EntityModel {
    serviceGroup: any = "00000000-0000-0000-0000-000000000000";
    serviceGroups: string;
    resultEntryType: string = "";
    serviceGroupChecked: boolean
    facilityId: string;
}
