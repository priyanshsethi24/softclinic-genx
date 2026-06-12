import { EntityModel } from "pck-general-components";

export class DistrictModel extends EntityModel {
    code: string;
    ////districtName: string;
    shortName: string;
    stateID: string = "";
    stateName: string;
    countryID: string = "";
    countryName: string;
    facilityId: string;
}
