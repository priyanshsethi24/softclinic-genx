import { EntityModel, InvoicePayment, ModeOfPayment } from 'pck-general-components';

export class DepositModel extends EntityModel {
    patientId: string;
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
    visitTypeId: string;
    doctorName: string;
    visitNumberId: string;
    appointmentId: string;
    mobileNo: string;
    depositBy: string;
    createdAt: Date;
    displaycreatedAt: string;
    depositType: string;
    depositDate: any = new Date();
    depositDateDisplay: string;
    depositAmount: number;
    comments: String;
    location: string;
    moduleName: String;
    isAdjust: boolean;
    utilizedAmount: number;
    adjustingAmount: number;
    depositPaymentDetails: ModeOfPayment[];
    depositPayment: InvoicePayment = new InvoicePayment();
}
