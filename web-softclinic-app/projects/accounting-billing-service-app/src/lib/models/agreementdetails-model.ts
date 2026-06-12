import { AgreementAuthDetailsModel } from './agreementauthdetails-model';

export class AgreementDetailsModel{ 
    id:string;
    organisationId:string;
    agreementDate:any;
    effectiveDate:any;
    validUpto:any;
    agreementInformation:string;
    autoRenewal:boolean = true;
    registrationFeeApplicable :boolean;
    valDaysPreAuthorization:number;
    totalAdvanceAmount:number;
    advanceCurrencyId:string;
    totalOutstandingAmount:number;
    outstandingCurrencyId:string;
    creditLimit:number;
    creditCurrencyId:string;
    creditDays : number;
    organisationAgreementAuthDtls : AgreementAuthDetailsModel[]
}