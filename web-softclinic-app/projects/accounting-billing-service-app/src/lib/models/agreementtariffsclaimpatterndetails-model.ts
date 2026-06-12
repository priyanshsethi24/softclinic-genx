export class AgreementTariffsClaimPatternDetailsModel {
    id: string;
    organisationId: string;
    orgTariffType: string = 'Organisation';
    fcltyStdTariffRevisionFlag: boolean = true;
    serviceTariffHeaderId: string;
    stdTariffModificationPattern: string = 'Discount';
    stdTariffModificationType: string = "Percentage";
    stdTariffModificationValue: number = 0;
    itemDispenceApplicableFlag: boolean = true;
    itemDispenceFlag: string;
    itemDispenceAddOnPrcnt: number;
    organisationRatePlanId: string;
    approvalLimitValidOn: string = 'Net Amount';
    paymentReimburseOn: string = 'Invoice';
    applicableVisitTypes: string;
    preAuthRequired: boolean = true;
    preAuthApplicableVisits: string;
    preAuthSubmissionFormat: string;
    claimSubmissionFormat: string;
    claimSubmissionPattern: string;
    maintainOrgServiceCodes: boolean;
}