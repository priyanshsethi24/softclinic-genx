import { collapseAnimation } from 'angular-calendar';
import { PatregiModel } from './patregi-model';
import { EntityModel, Filter } from 'pck-general-components';
import { InvoicediscountModel, InvoiceMasterDetail, InvoicePayment, ModeOfPayment } from 'pck-general-components';
import { StreamInvocationMessage } from '@microsoft/signalr';
import { DepositModel } from 'accounting-billing-service-app';



export class PharmacyPosModel extends EntityModel {
    id: string;
    requisitionId: string;
    roundOff: any;
    code: string;
    facilityId: string;
    departmentId: string;
    empId: string;
    userId: string;
    mobileNo: string;
    patientId: string;
    motherCrNo: string;
    patientprefixId: string;
    registrationtypeId: string;
    patientPrefixName: string;
    firstName: String;
    middleName: string;
    lastName: string;
    displayCode: string;
    email: string;
    genderId: string;
    gender: string;
    ageYear: any;
    dob: any;
    referredBy: string;
    referredByName: string;
    patientType: string = 'OPD';
    ipdPos: IpdPosModel = new IpdPosModel();
    inventoryItems: inventoryItems[];
    invoiceId: string;
    invoiceCode: any;
    invoicePayment: InvoicePayment;
    invoicePaymentDetails: ModeOfPayment[];
    invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();
    invoiceDiscount: InvoicediscountModel = new InvoicediscountModel();
    billType: string;
    crNo: string;
    patientAdmissionNo: string;
    appointmentId: string;
    doctorName: string;
    rate: number = 0;
    tax: number = 0;
    discount: number = 0;
    dispenseType: string;
    billRoundOffAmount: number = 0;
    storeId: string;
    uom: string;
    isInvoiceGenerated: boolean = true;
    createdAt: any;
    createdBy: string;
    orderId: string;
    dispId: string;
    isRequisitionUpdate: boolean = false;
    discountData: any;
    allService: any;
    serviceId: any;
    invoiceDepositDetails: DepositModel[];
    entryFrom: string = "SOFTCLINICGENX";
    patientAddress: string;
    address: string;
    visitTypeId: string;
}

export class inventoryItems {
    id: string;
    billId: string;
    itemId: string;
    itemName: string;
    batchId: string;
    batchNumber: string;
    expiryDate: any;
    expiryDateShow: string;
    quantity: number;
    oldQuantity: number;
    rate: number;
    taxAmount: any = 0;
    taxAmountDisplay: string;
    taxPercantage: number = 0;
    taxId: string;
    amount: number;
    searchType: String;
    filterSearchData: any;
    iseditmode: boolean;
    closingStockId: string;
    closingstockQuantity: number;
    mrp: number;
    saleOn: number;
    storeId: string;
    taxableValue: number = 0;
    taxableValueDisplay: string;
    dispenseType: string
    cost: number = 0;
    uom: string;
    discount: number = 0;
    discountMethod: string;
    discountMethodValue: number;
    requisitionentryId: number;
    srNo: number;
    dispQuantity: number;
    issueQtyTotal: number;
    itemClass: string;
    colorCode: string;
    combineNameExp: string;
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

export class BillingMainList {
    filter: Filter;
    Status: string;
    visitEntriesList: any;
}

export class BillingListModel {
    requisitionId: string;
    patientId: string;
    facilityId: string;
    visitType: string;
    statusType: string;
    appointmentIdRefId: string;
    departmentId: string;
    clinicId: string;
    serviceId: string;
    createdAt: any;
    code: string;
    doctorId: string;
    createdBy: string;
}

export class AppointmentdetailModel {
    id: string;
    code: string;
    visitType: string = "OUTPATIENT";
    visitNumber: string;
    episodNumber: string;
    externalPatient: boolean = false;
    referralPatient: boolean = false;
    appointmentCategoryId: string = "";
    patientCondition: string = "";
    name: string;
    patientId: string;
    facilityId: string;
    clinicId: string;
    doctorId: string;
    serviceId: string = "";
    appointmentDate: any;
    startTime: any;
    endTime: any;
    appointmentStatus: string = "";
    patientComplaint: string;
    departmentId: string;
    hospital: string;
    firstName: string;
    middleName: string;
    dob: Date;
    gender: string;
    CrNo: string;
    mobileNo: string;
    address: string;
    imagePath: any;
    age: number;
    registrationDate: string;
    cash: string;
    isInvoice: boolean;
    isSettlement: boolean;
    isPartialSettlement: boolean;
    invoiceId: string;
    settlementId: string;
    appointmentId: string;
    ageCalculation: string;
    inoviceCode: string;
    statusType: string;
    preparedBy: string;
    doctorName: string;
    email: String;
    consultantName: string;
    createdBy: string;
    createdAt: any;
}

export class BillingModel extends EntityModel {
    patientId: string;
    patientName: string;
    facilityId: string;
    fromDate: Date;
    toDate: Date;
    visitType: string;
    statusType: string;
    preparedby: string;
    userId: any;
}
export class batchData {
    id: string;
    name: string;
    displayName: string;
    expiryDate: string;
    closingstockQuantity: number;
    combineNameExp: string;
}

export enum StatusType {
    'S1',
    'S2'
}
export enum VisitType {
    'V1',
    'V2'
}

export class PreInvoiceModel {
    id: string;
    patientId: string;
    facilityId: string;
    appointmentId: string;
    trnType: string;
    orderIpPharmacy: string;
    orderId: string;
    visitId: string;
    admissionId: string;
    ptnClsId: string;
    bedNoId: string;
    wardId: string;
    admDocId: string;
    reqDocId: string;
    serviceGrpId: string;
    serviceType: string;
    serviceId: string;
    investigationId: string;
    serviceName: string;
    labRefId: string;
    docShrAppFlag: string;
    docShrAmtPrcntFlag: string;
    docShrAmtPrcnt: number;
    shrDocId: string;
    render: boolean;
    renderUpdateByUserId: string;
    renderUpdateDateTm: any;
    cancellation: boolean;
    cancellationRemark: string;
    cancellationUpdateByUserId: string;
    cancellationUpdateDateTm: any;
    cancellationTrnRefId: string;
    storeId: string;
    itemId: string;
    itemBatchNo: string;
    itemCostRate: string;
    itemExpDt: any;
    itemVoucherNo: any //data type init
    itemVoucherType: string;
    itemDispenceVoucherRefNo: string;
    itemDispenceOrgDate: any;
    itemDispenceTrnDate: any;
    serviceItemMrp: number;
    serviceItemQty: any; //data type init
    serviceItemAmt: number;
    serviceOrdDt: any;
    serviceEntryDate: any;
    billRefId: string;
    billRefIdCancelled: string;
    bedTypId: string;
    updateUserId: string;
    sponcererId: string;
    aggrementId: string;
    taxId: string;
    taxPrcnt: number;
    taxAmt: number;
    payFlag: boolean;
    incudedPackageFlag: boolean;
    packageId: string;
    sponsorAmount: number;
    patientDiscount: number;
    patientEligibilityDiscount: number;
    sponsorDiscount: number;
    sponsorEligibilityDiscount: number;
    deductibleAmount: number;
    coPaymentAmount: number;
    isChargeableFlag: boolean;
    variableTariffFlag: string;
    billStatus: string;
    coverIndicatorFlag: boolean;
}