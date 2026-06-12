import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel, OrderdetailModel } from "pck-general-components";


export class BillAdjustment extends EntityModel {
    patientId: string;
    visitTypeId: string;
    visitNumberId: string;
    appointmentId: string;
    invoiceAdjustedBy: string;
    adjustmentStatus: string;
    dateAndTime: Date;
    doctorId: string;
    doctor: string;
    facilityId: string;
    imagePath: any;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: any;
    gender: string;
    address: string;
    motherCrNo: string;
    displayCode: string;
    CrNo: string;
    doctorName: string;
    mobileNo: string;
    serviceName: string;
    serviceId: string;
    quantity: number;
    price: number;
    serviceItemName: string;
    servicesList: ServicesListModel[] = [];
    patientDepositDetails: PatientDepositDetailsModel = new PatientDepositDetailsModel();
    packageDetails: PackageDetailsModel = new PackageDetailsModel();
    billAdjustmentDiscount: billAdjustmentDiscountModel = new billAdjustmentDiscountModel();
}

export class BillAdjustmentOverview {
    billAmount: number = 0;
    depositAmount: number = 0;
    paidAmount: number = 0;
    refundAmount: number = 0;
}

export class ServicesListModel {
    id: string;
    billAdjustmentId: string;
    requisitionNumber: string;
    date: string;
    displayDate: string;
    itemId: string;
    quantity: number;
    price: number;
    amount: number;
    packageService: boolean;
    packageName: string;
    rendered: boolean;
    discount: number;
    percentage: number;
    netPrice: number;
    cancel: boolean;
    reasonForCancellation: string;
    pay: boolean;
    packageCode: string;
    patientAmount: number;
    patientDiscount: number;
    patientNetAmount: number;
    return: boolean;
    returnedQuantity: number;
    orderingConsultantId: string;
    transactionDateAndTime: Date;
    serviceDoctorId: string;
    batchNumber: string;
    isChargeable: boolean;
    variableTariff: boolean;
    billStatus: string;
    serviceGroupName: string;
    serviceGroupId: string;
    itemName: string;
    renderedselect: string;
    select: boolean;
    isDisabledRender: boolean = false;
    isRawDisabled: boolean = false;
    orderId: string;
    moduleId: string;
    preInvoiceId: string;
    userId: string;
}

export class billAdjustmentDiscountModel {
    id: string;
    billAdjustmentId: string;
    discountType: string;
    discountMethod: string;
    discountValue: number;
    discountAmount: number;
    recommendedBy: string;
    authorizedBy: string;
    discountReason: string;
}

export class PatientDepositDetailsModel {
    id: string;
    billAdjustmentId: string;
    totalDepositAmount: number;
    totalAdjustedDepositAmount: number;
    adjustDeposit: boolean;
    adjustingDepositAmount: number;
}

export class PackageDetailsModel {
    id: string
    billAdjustmentId: string
    availedPackageId: string
    numberOfPackageDays: number
    packageApplicableDays: number
}

export class ServicesGroupList {
    id: string;
    billAdjustmentId: string;
    requisitionNumber: string;
    date: string;
    itemId: string;
    quantity: number;
    price: number;
    amount: number;
    packageService: boolean;
    packageName: string;
    rendered: boolean;
    discount: number;
    cancel: number;
}

export class AddBillAdjustmentServicesModel extends OrderdetailModel {
    id: string;
    serviceId: string;
    doctorId: string;
    serviceName: string;
    date: Date;
    dateDisplay: string;
    quantity: number;
    amount: number;
    totalAmount: number;
    docShrAppFlag: string;
    docShrAmtPrcntFlag: string;
    docShrPrcnt: number;
    docShrAmt: number;
    docShrAmtSingleService: number;
}