import { EntityModel } from "pck-general-components";

enum referredtypeselected {
  ReferredbyDoctor,
  ReferredbyHospital,
}
enum areatypeselected {
  Urban,
  Rural,
}

export class ReferralsModel extends EntityModel {
  referredName: string;
  addressLine1: string;
  referredBy: string;
  areaType: string;
  street: string;
  location: string;
  districtID: string = "";
  districtName: string;
  cityID: string = "";
  cityName: string;
  stateID: string = "";
  stateName: string;
  countryID: string = "";
  countryName: string;
  pin: string;
  homePhone: string;
  mobilePhone: string;
  emailAddress: string;
  postOffice: string;
  village: string;
  facilityId: string;
}
