import { FacilityAddressModel } from "./facility-address-model";
import { FacilityAffiliationOrgDetailModel } from "./facility-affiliation-org-detail-model";
import { FacilityContactPersonDetailModel } from "./facility-contact-person-detail-model";
import { EntityModel } from "pck-general-components";

export class FacilityModel extends EntityModel {
  // facilityCode: string;
  facilityType: string;
  facilityTypeId: string = "";
  facilityShortName: string;
  website: string;
  parentLocationId: string = "00000000-0000-0000-0000-000000000000";
  parentLocation: string;
  postBoxNumber: string;
  licenceNumber: string;
  facilityLogo: any;
  base64LogoString: any;
  logoName: string;
  weeklyOffDay: string;
  specilitesTypeId: string = "";
  specilitesType: string;
  locationId: string;
  basecurrencyid: string;

  base64LetterHead: any;
  letterHeadImage: string;
  headerName: string;
  facilityTaxNo: string;

  base64FooterHead: any;
  footerImage: string;
  footerName: string;

  facilityAddress: FacilityAddressModel;
  facilityAffiliationOrgDetail: FacilityAffiliationOrgDetailModel;
  facilityContactPersonDetail: FacilityContactPersonDetailModel;
}
