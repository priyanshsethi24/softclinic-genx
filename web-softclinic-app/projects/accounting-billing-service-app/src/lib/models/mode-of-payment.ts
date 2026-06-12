export class ModeOfPayment {
  id: string;
  settlementMasterId: string;
  paymentType: string = paymentType.Cash;
  currencyId: string;
  currencyName: string = "";
  baseCurrencyId: string;
  conversionRate: number;
  receivedAmount: any;
  returnAmount: number;
  bankName: string;
  //chequeAmount: number;
  chequeNumber: string;
  chequeDate: Date = new Date();
  drawerName: string;

  base64display: any;
  base64String: any;
  fileName: string;
  uploadFilePath: string;

  cardNumber: string;
  cardNumber1: string;
  cardNumber2: string;
  cardNumber3: string;
  cardNumber4: string;
  cardType: string = "";
  paidDate: any = new Date();
  //paidAmount: number;
  authorizationNumber: string;
  eWalletType: string = "";
  phoneNumber: string;
  totalAmount: number = 0;
  toBeCollected: number = 0;
  iseditmode: boolean; //for ui
  displayreceivedamount: string;
  displaybankName: string;
  facilityId: string;
}

export enum paymentType {
  Cash = "Cash",
  Cheque = "Cheque",
  Card = "Card",
  eWallet = "Ewallet",
}
