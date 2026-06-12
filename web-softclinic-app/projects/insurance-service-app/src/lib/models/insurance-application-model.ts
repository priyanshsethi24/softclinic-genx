import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';

export class InsuranceApplicationModel extends EntityModel {
    insuranceRegistrationId: string;
    patientId: string;
    crNo: string;
    admissionId: string;
    admissionStatus: string;
    organizationId: string;
    estimatedAmount: number;
    appliedAmount: number;
    diagnosisId: string;
    applicationStatus: string;
    dateTime: any;
    insuranceApplicationDetails: InsuranceApplicationDetailsModel[];
    facilityId: string;
    firstName: string;
    middleName: string;
    lastName: string;
    displayCode: string;
    doctorName: string;
    dob: any;
    gender: string;
    address: string;
    tpiDetails: string;
    motherCrNo: string;
    CrNo: string;
    mobileNo: string;
    imagePath: any;
}

export class InsuranceApplicationDetailsModel {
    id: string;
    insuranceApplicationId: string;
    freeTextFlag: boolean = false;
    freeText: string;
    serviceGroupId: string;
    serviceGroupName: string;
    amount: number;
};

export class SearchModel {
    fromDate: any;
    toDate: any;
}