import { EntityModel } from "pck-general-components";

export class VendorRegistrationModel extends EntityModel {
  vendorType: string = '';
  vendorSubType: string = '';
  tenantId: string = '';
  gstNumber: string = '';
  phoneNumber: string;
  email: string = '';
  line1: string = '';
  line2: string = '';
  line3: string = '';
  countryCode: string = '';
  stateCode: string = '';
  cityCode: string = '';
  remark: string = '';
  pincode: string = '';
}


export enum vendorType {
  Owner = "OWNER",
  Service = "Service",
  Seller = "Seller"
}
