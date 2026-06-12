export class OrganisationFacilityDetailsModel{
    id:string;
    organisationId:string;
    facilityId:string;
    name:string;
    followupDays:number = 0;
    routineDays:number = 0;
    isActive: boolean = false;
}