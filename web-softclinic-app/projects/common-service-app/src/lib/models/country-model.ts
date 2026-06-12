import { EntityModel } from "pck-general-components";

export class CountryModel extends EntityModel {
  code: string;
  name: string;
  shortName: string;
  telephoneCode: string;
  facilityId: string;
}
