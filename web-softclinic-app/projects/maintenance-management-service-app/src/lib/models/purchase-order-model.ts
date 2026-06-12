import { EntityModel } from "pck-general-components";

export class PurchaseOrderModel extends EntityModel {
  id: string;
  code: string;
  name: string;
  purchaseOrderDate: any;
  validityDate: any;
  storeId: string;
  storeName: string;
  facilityId: string;
  organisationId: string;
  organisationName: string;
  documentStatus: string;
  documentStatusName: string;
  vendorId: string;
  vendorName: string;
  vendorType: string;
  supplierType: string;
  displayVendorName: string;
  purchaseOrderType: string;
  purchaseOrderTypeName: string;
  purchaseType: string;
  purchaseTypeName: string;
  isLetterCredit: boolean;
  amedmentFlag: boolean = false;
  amendmentNo: string;
  vendorAddress: string;
  shipTo: string;
  billTo: string;
  preparedBy: string;
  preparedByName: string;
  paymentTerm: string;
  dueDate: any;
  creditDays: string;
  remarks: String;

  letterCreditNumber: string;
  startDate: any;
  endDate: any;
  agentId: string;
  bankAddress: string;
  termRemarks: string;
  priceMatrixId: string;
  billStructureId: string;
  inspCommtId: string;
  documentDateShow: string;
  displayAmount: any;
  purchaseOrderBy: string;

  purchaseorderdetail: ItemDetailModel[];
  purchasebillingdetail: BillingDetailModel[];
  purchaseAdvanceDetail: AdvanceDetailModel;
  purchasetermdetail: TermDetailModel[];
}

export class ItemDetailModel {
  id: string;
  purchaseOrderId: string;
  itemId: string;
  itemName: string;
  itemCategory: string;
  itemCategoryName: string;
  itemCode: string;
  uomId: string;
  uomName: string;
  freeOfCharge: boolean;
  itemFreeOnId: string;
  receivedQty: any;
  approvedQty: any;
  purchaseRate: string;
  taxStructure: string;
  taxStructureName: string;
  taxPercentage: number;
  taxAmount: any;
  discountPer: string;
  discountAmount: string;
  netAmount: number;
  discountPerTwo: string;
  discountAmountTwo: string;

  purchaseAmount: any;
  displayNetAmount: any;
  itemMrp: string;
  displayItemName: string;
  iseditmode: boolean;
  taxAmtValue: any;
  taxableValue: any;
  grandTotal: any;
  POBillSrno: number = 0;
}

export class BillingDetailModel {
  id: string;
  purchaseOrderId: string;
  billSrNo: string;
  description: string;
  formula: string;
  currencyId: string;
  currencyName: string;
  amount: string;
  exchangeRate: string;
  debitAmount: string;
  creditAmount: string;
  formRequired: string;
  formName: string;
  formReceived: string;
  isPrint: boolean;
  isAddToStock: boolean;
  iseditmode: boolean;
}

export class AdvanceDetailModel {
  id: string;
  purchaseOrderId: string;
  advNumber: string;
  recoveryType: string;
  advancePercentage: string;
  advanceAmount: string;
  advanceCurr: string;
  balanceAmount: string;
  balanceCurr: string;
  amountPaid: string;
  amountCurr: string;
  beneficiaryName: string;
  description: string;
  remarks: string;
  termDetails: TermDetailModel[];
}

export class TermDetailModel {
  id: string;
  purchaseOrderId: string;
  srNo: number;
  termName: string;
  termType: string;
  termTypeName: string;
  iseditmode: boolean;
  directEdit: number;
}

export class PurchaseUpdateModel {
  documentStatus: string;
}

export class PurchaseSearchModel {
  storeId: string;
  fromDate: any;
  toDate: any;
  documentStatus: string;
  supplierId: string = "";
  equipmentId: string;
  poNumber: string;
}

export class itemSearchModel {
  equipmentId: string;
  name?: string;
  manufacturerCode: string;
  manufacturer?: string;
  itemCategoryCode?: string;
  itemCategoryCodeName?: string;
  modelName?: string;
  serialNumber?: string;
}
