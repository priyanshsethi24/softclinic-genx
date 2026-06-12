export class AgreementAuthDetailsModel{
    id:string;
    organisationAgreementId:string;
    salutation:string;
    authorizerName:string;
    primaryFlag:boolean = true;
    designation:string;
    designationDisplayName:string;
    mobilePhoneNumber:string;
    officePhoneNumber:string;
    extension:string;
    faxNumber:string;
    iseditMode:boolean = false;
}