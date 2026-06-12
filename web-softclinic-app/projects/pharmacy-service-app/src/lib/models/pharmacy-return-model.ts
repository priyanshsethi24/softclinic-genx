import { EntityModel, Filter } from 'pck-general-components';
import { InvoicediscountModel, InvoiceMasterDetail, InvoicePayment, ModeOfPayment } from 'pck-general-components';
export class PharmacyReturnModel extends EntityModel {
    id: string;
    userId: string;
    empId: string;
    requisitionId: string;
    code: string;
    facilityId: string;
    departmentId: string;
    storeId: string;
    dispenseReturnType: string;
    docNumber: string;
    date: Date;
    rate: number;
    tax: number;
    crNo: string;
    patientId: string;
    patientName: string;
    patientType: string = 'OPD';
    ipdPos: IpdPosModel = new IpdPosModel();
    doctorId: string;
    doctorName: string;
    admissionNo: string;
    billType: string;
    referredBy: string;
    billRoundOffAmount: number;
    invoicePayment: InvoicePayment;
    invoicePaymentDetails: ModeOfPayment[];
    invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();
    invoiceDiscount: InvoicediscountModel = new InvoicediscountModel();
    pharmacyItems: ItemData[];
    visitTypeId: string;
}
export class ItemData {
    storeId: string;
    dispenseReturntype: string;
    srNo: number;
    uom: string;
    quantity: number;
    rate: number;
    amount: number;
    taxId: string;
    taxAmount: number;
    batchNo: string;
    displayExpiryDate: string;
    expiryDate: any;
    requsetNo: number;
    requestBy: string;
    docId: string;
    docNumber: string;
    ipBillNo: string;
    cost: number;
    saleOn: number;
    invoiceNo: string;
    returnQuantity: number;
    rentableQuantity: number = 0;
    isChecked: boolean;
    itemName: string;
    discount: number;
    tax: number;
    totalAmount: number;
    taxableValue: number;
    invoiceDate: string;
    itemId: string;



}
export class IpdPosModel {
    facilityId: string;
    wardId: string;
    wardName: string;
    roomId: string;
    roomName: String;
    bedClassId: string;
    bedId: string;
    bedName: string;
    doctorId: string;
    admissionId: string;
}

export class batchData {
    id: string;
    name: string;
    displayName: string;
    expiryDate: string;
}
export class invoiceSelect {
    fromDate: any;
    toDate: any;
    batchNo: string;
    invoiceId: string;
    itemId: string;
    itemName: string
    preparedBy: string;
    invoiceDate: string;
    totalAmount: number;

}