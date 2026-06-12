import { Time } from '@angular/common';
import { EntityModel, InvoiceMasterDetail, InvoicePayment, ModeOfPayment, InvoicediscountModel } from 'pck-general-components';
import { InvoiceServiceDetail } from './invoice-service-detail';
import { SettlementDetailModel } from './settlement-detail-model';
import { SettlementInvoiceModel } from './settlement-invoice-model';
import { SettlementPaymentModel } from './settlement-payment-model';

export class SettlementModel extends EntityModel {
    //--
    patientId: string;
    doctorId: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: Date;
    roundOff: any;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    mobileNo: string;
    displayCode: string;
    //--
    createdAt: Date;
    displaycreatedAt: string;
    settlementById: string;
    location: string;
    moduleName: String;
    isWalkInPatient: boolean = false;
    settlementDetail: SettlementDetailModel = new SettlementDetailModel();
    settlementServiceDetails: InvoiceServiceDetail[] = [];
    settlementInvoice: SettlementInvoiceModel[] = [];
    settlementPayment: ModeOfPayment[] = [];
    settlementPayments: InvoicePayment = new InvoicePayment();

    invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();
    invoicePaymentDetails: ModeOfPayment[];
    invoicePayment: InvoicePayment = new InvoicePayment();
    invoiceDiscount: InvoicediscountModel = new InvoicediscountModel();
}
