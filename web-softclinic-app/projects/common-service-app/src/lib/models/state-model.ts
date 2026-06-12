import { EntityModel } from "pck-general-components";

export class StateModel extends EntityModel {
  code: string;
  // stateName: string;
  stateType: string;
  stateShortName: string;
  countryName: string;
  countryID: string = '';
  facilityId: string;
}
