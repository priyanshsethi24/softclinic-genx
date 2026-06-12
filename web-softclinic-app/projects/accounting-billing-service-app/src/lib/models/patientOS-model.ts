import { EntityModel } from "pck-general-components";

export class patientOsList extends EntityModel {
    crNo: string;
    billNo: string;
    visitType: any;
    billDate: any;
    admissionId: string;
    settlementId: string;
    patientId: string;
    visitToDate: Date;
    patientName: string;
    organizationName: string;
    mobileNo: string;
    doctorName: string;
    storeName: string;
    admissionStatus: string;
    admissionDate: any;
    disChargeDate: any;
    bedNo: string;
    invoiceId: string;
    transactionAmount: string;
    billedAmount: string;
    unBilledAmount: string;
    settledAmount: string;
    depositUtilizeAmount: string;
    discountAmount: string;
    doctorId: string;
    patientClass: string;
    unSettledAmount: string;
    depositBalanceAmount: string;
    netOutStanding: string;
}

export class patOsFilter extends EntityModel {
    fromDate: string;
    toDate: string;
    visitType: string;
    facilityId: string;
    storeId: string;
    doctorId: string;
    patientId: string;
    patientName: any;
}
