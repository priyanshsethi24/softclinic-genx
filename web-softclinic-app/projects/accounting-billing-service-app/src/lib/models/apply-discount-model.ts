import { EntityModel, ModeOfPayment, InvoicePayment, CommonDropdownModel } from 'pck-general-components';
import { DepositModel } from './deposit-model';
import { InvoiceMasterDetail } from './invoice-master-detail';
import { InvoiceServiceDetail } from './invoice-service-detail';
import { InvoicediscountModel } from './invoicediscount-model';
import { InvoiceServiceItemDetail } from './invoice-service-item-detail';

export class ApplyDiscountModel extends EntityModel {
    //--
    patientId: string;
    invoiceId: string;
    settlementId: string;
    doctorId: string;
    doctor: string;
    mobileNo: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: any;
    gender: string;
    displayName: string;
    address: string;
    motherCrNo: string;
    displayCode: string;
    ageGender: string;
    CrNo: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    invoiceDiscount: InvoicediscountModel = new InvoicediscountModel();
    invoiceServiceItems: InvoiceServiceItemDetail[]
}

export class CommonDropdownWithModuleIdModel extends CommonDropdownModel {
    moduleId: string;
    investigationId: string;
    serviceGroupName: string;
    serviceTypeName: string;
}
