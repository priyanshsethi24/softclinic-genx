import { EntityModel } from "pck-general-components";

export class depositReportList extends EntityModel {
    crNo: string;
    ipNo: string;
    visitType: any;
    billDate: any;
    admissionId: string;
    settlementId: string;
    appointmentId: string;
    doctorId: string;
    patientId: string;
    patientName: string;
    mobileNo: string;
    age: string;
    gender: string;
    address: string;
    doctorName: string;
    invoiceId: string;
    storeName: string;
    depositAmount: string;
    depositUtilize: string;
    depositRefund: string;
    depositBalance: string;
}

export class depFilter extends EntityModel {
    fromDate: any;
    toDate: any;
    visitType: string;
    facilityId: string;
    storeId: string;
    doctorId: string;
    patientId: string;
    patientName: any;
}
