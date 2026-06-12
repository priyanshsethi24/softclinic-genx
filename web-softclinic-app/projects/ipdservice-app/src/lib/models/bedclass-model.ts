import { EntityModel } from 'pck-general-components';

export class BedclassModel extends EntityModel {
    name: string = "";
    displayName: string = "";
    code: string = "";
    currencyId: string;
    isPatientsFinancialBillingClass: boolean = true;
    ServiceCharger: string = "";
    facilityId: any;
    facilityname: string;
    minDepositAmount: any;
    sequenceNumber: string;
    depositCalculationPerDay: boolean;
    depositAmountPerDay: any;
    dailyBedCharge: boolean;
    dailyConsumable: boolean;
    hourlyCharges: boolean;
    classType: string;
    isBaseClass: boolean = false;
}