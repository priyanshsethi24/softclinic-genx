import { EntityModel } from 'pck-general-components';

export class StoremasterModel extends EntityModel {
    storeName: string;
    code: string = "";
    parentStoreId: string;
    storeDescription: string = "";
    storeType: string = "General Store";
    storeStatus: string = "Free";
    allowInFlag: boolean = true;
    allowOutFlag: boolean = true;
    blockInactiveReason: string;
    facilityId: string;
    facilityname: string;
    length: number;
    height: number;
    width: number;
    uom: string;
    locationId: string;
    bedLocationHierarcy: string;
    storeGroup: boolean = true;
    locationtype: string;
    parentName: string;
    gstNumber: string;
    dlNumber: string;
    ipCreditIssue: boolean = false;
    serviceGroupId: string;
    serviceTypeId: string;
    accountCode: string;
}

