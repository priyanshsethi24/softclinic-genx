import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';


export class OpdtransactionlistDetails extends EntityModel {
    crno: string;
    patientName: string;
    age: string;
    gender: string;
    mobileNo: string;
    address: string;
    doctorName: string;
    billNo: string;
    billDate: string;
    serviceName: string;
    serviceAmount: string;
    createByUserName: string;
    createDateTime: string;
    serviceGroupName: string;
    patientId: string;
    doctorId: string;
    serviceId: string;
    createByUser: string;

}

export class OPDTransactionFilterModel {
    facilityId: string;
    fromdate: string;
    todate: string;
    servicegroupid: string[];
    serviceId: string[];
    doctorid: string;
    visittype: string;
    filterby: string;
}
