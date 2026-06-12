import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class InsuranceApprovalModel extends EntityModel {
    insuranceRegistrationId: string;
    insuranceApplicationId: string;
    patientId: string;
    admissionId: string;
    approvalStatus: string;
    appliedAmount: number;
    approvedAmount: number;
    previousApprovedAmount: number;
    balanceAmount: number;
    remarks: string;
    dateTime: any;
    ApplicationCode: string;
    rejectionApprovalId: string;
    rejectionBalanceAmount: number;

    firstName: string;
    middleName: string;
    lastName: string;
    displayCode: string;
    doctorName: string;
    dob: any;
    gender: string;
    address: string;
    motherCrNo: string;
    CrNo: string;
    mobileNo: string;
    imagePath: any;
    tpiDetails: string;
    facilityId: string;
}