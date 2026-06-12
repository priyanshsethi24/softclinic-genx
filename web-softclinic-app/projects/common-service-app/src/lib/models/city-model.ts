import { EntityModel } from "pck-general-components";

enum CityTypeList {
  City,
  Town,
  Area,
}

export class CityModel extends EntityModel {
  code: string;
  ////Name: string;
  place: string;
  shortName: string;
  telephoneNumber: string;
  districtName: string;
  districtID: string;
  stateName: string;
  stateID: string;
  countryName: string;
  countryID: string;
  cityId: string;
  pinCode: string;
  faciltyId: string;
}
