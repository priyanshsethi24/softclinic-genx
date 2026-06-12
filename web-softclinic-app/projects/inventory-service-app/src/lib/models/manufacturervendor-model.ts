import { EntityModel } from 'pck-general-components';
import { ManufacturervendorcontactdetailsModel } from './manufacturervendorcontactdetails-model';
import { VendorregistrationModel } from './vendorregistration-model';
import { VendordistributerModel } from './vendordistributer-model';
import { VendorbankdetailModel } from './vendorbankdetail-model';

export class ManufacturervendorModel extends EntityModel {
    vendorType: string;
    supplierType: string;
    accountCode: string;
    registrationStatus: string;
    pan: string;
    exportLicenseNumber: string;
    manufacturerVendorContactDetails: ManufacturervendorcontactdetailsModel;
    vendorBankDetail: VendorbankdetailModel;
    vendorDistributer: VendordistributerModel[];
    vendorRegistration: VendorregistrationModel[];
}
