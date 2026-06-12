import { Decimal } from "../typings/angular-l10n-decimal-stub";

export class PatientinsurancedetailModel {
    id: string;
    patientId: string;
    sponsorType: string;
    organizationName: string;
    patientOrganizationName: string;
    orgName: string;
    eligibilityName: string;
    policyHolderName: string;
    groupId: string;
    policyHolderRelation: string;
    policyNo: string;
    percentage: boolean;
    deductible: boolean;
    coPayments: boolean;
    value: Decimal;
    amount: Decimal;
    sequenceNo: Decimal;
    billingSequence: Decimal;
    maximumAmountIpOp: Decimal;
    maximumAmountOpVisits: Decimal;
    availedAmountIpOp: Decimal;
    availedAmountOpVisits: Decimal;
    certificateNumber: string;
    employeeNo: string;
    currency: Decimal;
    startDate: Date;
    endDate: Date;
    status: string = 'Active';
    srNo: number;
    iseditmode: boolean = false;
}

export class OrganisationSearchModel {
    organisationId: string;
    organisationName: string;
    sponserTypeId: string;
    sponserTypeName: string;
    status: string = 'Active';
    srNO: number;
}


