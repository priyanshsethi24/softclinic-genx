import { EntityModel } from 'pck-general-components';
import { EmployeeLeaveMasterDetails } from './employee-leave-master-details';


export class EmployeeLeaveMaster extends EntityModel {
    employeeId: string;
    leaveStartDate: Date;
    leaveEndDate: Date;
    facilityId: string;
    employeeLeaveMasterDetails: EmployeeLeaveMasterDetails[];
}