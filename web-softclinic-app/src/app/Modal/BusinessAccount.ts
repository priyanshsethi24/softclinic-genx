export class BusinessAccount {
  name: string;
  primaryContactPerson: string;
  displayName: string;
  code: string;
  email: string;
  recaptchaReactive: string;
  ContactDetails: string;
  password: string;
  confirmPassword: string;
  subscriptionKey: string;
  businessAccountLicenseDetail: BusinessAccountLicenseDetail[];
  modules: Modules[];
  id: string;
}
export class ContactDetail {
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

export class BusinessAccountLicenseDetail {
  id: string;
  accountId: string;
  moduleName: string;
  licenceType: string;
  status: string;
  validUpto: string;
  licenceSerialNo: string;
  licenseDetails: string;
  subscriptionUsers: string;
}

export class Modules {
  id: string;
  accountId: string;
  Module: string;
  IsEnabled: boolean;
  validUpto: string;
  SubscriptionId: string;
}

export class subscriptiondetail {
  subscriptiondetailkey: string;
  subscriptiondetailEmail: string;
  subscriptionPassword: string;
}
