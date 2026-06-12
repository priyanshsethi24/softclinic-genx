
export class PatientAddressModel {
    id: string;
    name: string;
    status: string;
    displayName: string;
    code: string;
    tenantId?: string;
    patientId: string;
    encryptedAddressOne: string;
    encryptedAddressTwo: string;
    encryptedAddressThree: string;
    encryptedCityCode: string;
    cityId: string;
    stateCode: string;
    stateId: string;
    pincode: string;
    countryCode: string;
    countryId: string;
    contactOne: string;
    contactTwo: string;
    defaultFlag: boolean = false;
    entryFrom: string;
    facilityId: string;
}

