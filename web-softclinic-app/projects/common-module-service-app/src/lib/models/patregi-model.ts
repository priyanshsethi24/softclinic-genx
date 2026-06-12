import { EntityModel } from 'pck-general-components';

export class PatregiModel extends EntityModel {
    aliasName: string;
    registrationDate: any;
    validTill: Date;
    registrationtypeId: string;
    registrationtype: string;
    regCategory: string;
    patienttypeId: string;
    patientType: string;
    departmentId: string;
    departmentType: string;
    patientprefixId: string;
    patientPrefixName: string;
    firstName: string;
    middleName: string;
    lastName: string;
    genderId: string;
    gender: string;
    dob: any;
    newborn: boolean;
    motherCrNo: string;
    staffCode: string;
    fromTime: string;
    contactNo: string;
    cityName: string;
    cityId: string;
    age: string;
    language: string;
    ageType: string;
}