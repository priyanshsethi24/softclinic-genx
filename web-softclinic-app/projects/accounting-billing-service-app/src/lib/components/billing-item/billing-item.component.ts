import { DecimalPipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { InvoiceMaster } from "../../models/invoice-master";

@Component({
  selector: "acc-billing-item",
  templateUrl: "./billing-item.component.html",
  styleUrls: ["./billing-item.component.scss"],
})
export class BillingItemComponent implements OnInit {
  @ViewChild("InvoicesServiceItem", { static: true })
  public Invoices: TableComponent;
  @Input() item: any;
  @Input() invoiceItem: InvoiceMaster;
  @Input() isLineWiseDiscount: boolean = false;
  @Input() isLineWiseDiscountWithPercentage: boolean = false;
  @Input() roundOff: any = "NoRoundOFF";
  @Output() onDeleteService = new EventEmitter<any>();
  @Output() onChangeQtyService = new EventEmitter<any>();
  @Output() onDiscountValueChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() onInlineDiscountChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDoctorShareAmountChange = new EventEmitter<any>();
  @Output() allData = new EventEmitter<any>();
  @Input() DiscountData: any;
  @Input() DoctorItems: any[] = []; // Add DoctorItems input to access doctor data

  constructor(
    private _decimalPipe: DecimalPipe,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
  ) { }

  ngOnInit() {
    this.bindcompo();
    this.Invoices.bindFooterRow(
      () =>
        new Promise((resolve, reject) => {
          var totldata = this.Invoices.dataSource.data;
          var qty = 0;
          var amt = 0;
          var disc = 0;
          var tax = 0;
          var netamt = 0;

          for (var i = 0; i < totldata.length; i++) {
            qty = qty + parseInt(totldata[i].quantity);
            disc = disc + parseFloat(totldata[i].discount);
            amt = amt + parseFloat(totldata[i].amt);
            tax = tax + parseFloat(totldata[i].taxAmount);
            netamt = netamt + parseFloat(totldata[i].netamonunt);
          }

          console.log(
            "Footer calculation - amt:",
            amt,
            "disc:",
            disc,
            "tax:",
            tax,
            "netamt:",
            netamt,
          );

          const roundedAmt = this.applyRoundOffToAmount(amt);
          var footerRow: any = {};
          footerRow["serviceName"] = "Grand Total";
          footerRow["serviceDoctorName"] = "";
          footerRow["displayserviceDate"] = "";
          footerRow["displayprice"] = "";
          footerRow["quantity"] = "";
          footerRow["displaynetamonunt"] = this._decimalPipe.transform(
            Number(netamt),
            "1.2-2",
          );
          footerRow["discount"] = this._decimalPipe.transform(
            Number(disc),
            "1.2-2",
          );
          footerRow["displaytax"] = this._decimalPipe.transform(
            Number(tax),
            "1.2-2",
          );
          footerRow["displayamount"] = this._decimalPipe.transform(
            Number(roundedAmt),
            "1.2-2",
          );
          this.onDiscountValueChange.emit(footerRow["discount"]);
          resolve(footerRow);
        }),
    );
    SwalLoaderUtility.hideLoader();
  }

  public bindcompo() {
    this.Invoices.bind(
      () =>
        new Promise((resolve, reject) => {
          SwalLoaderUtility.showLoader();
          if (!Array.isArray(this.item)) {
            this.item = [];
          }
          this.item.forEach((element) => {
            if (element.discount == null || element.discount == undefined) {
              element.discount = 0;
            }
            if (element.taxAmount == null || element.taxAmount == undefined) {
              element.taxAmount = 0;
            }

            element.displayserviceDate = new Date();
            if (this.DiscountData !== undefined) {
              const disc = this.DiscountData.find(
                (x) =>
                  x.catgId === element.serviceId &&
                  element.price > x.min &&
                  element.price < x.maxamt,
              );
              if (disc) {
                element.discount =
                  (Number(element.price) * Number(disc.discPrcnt)) / 100;
                element.percentage = (element.discount / element.price) * 100;
                element.hasDiscountData = true;
                element.EnableDiscount = false;
              } else {

                element.displayamount = Number(element.amount);
                console.log(
                  "element.displayamount",
                  element.amount,
                  element.displayamount,
                );
                element.displaytax = this._decimalPipe.transform(
                  Number(element.taxAmount),
                  "1.2-2",
                );
                element.hasDiscountData = false;
                element.EnableDiscount = true;
              }
            } else {
              element.EnableDiscount = true;
            }
            element.amt = Number(element.amount) - parseFloat(element.discount);
            element.displayamount = this._decimalPipe.transform(
              element.amt,
              "1.2-2",
            );
            console.log(
              "element.displayamount ",
              element.displayamount,
              element.amt,
            );

            element.displaydiscount = this._decimalPipe.transform(
              element.discount,
              "1.2-2",
            );
            console.log(
              " element.displaydiscount ",
              element.displaydiscount,
              element.discount,
            );
            element.displayprice = this._decimalPipe.transform(
              Number(element.price),
              "1.2-2",
            );
            element.displaynetamonunt = this._decimalPipe.transform(
              Number(element.netamonunt),
              "1.2-2",
            );
            element.displaytax = this._decimalPipe.transform(
              Number(element.taxAmount),
              "1.2-2",
            );

            if (element.docShrAmt && element.docShrAmt > 0) {
              element.displayDocShrAmt = this._decimalPipe.transform(
                Number(element.docShrAmt),
                "1.2-2",
              );
              console.log('Formatted doctor share amount for display:', {
                serviceName: element.serviceName,
                docShrAmt: element.docShrAmt,
                displayDocShrAmt: element.displayDocShrAmt,
                docShrAppFlag: element.docShrAppFlag,
                docShrAmtPrcntFlag: element.docShrAmtPrcntFlag,
                docShrPrcnt: element.docShrPrcnt
              });
            } else {
              element.docShrAmt = 0;
              element.displayDocShrAmt = "0.00";
              console.log('No doctor share amount - set to 0.00 for service:', element.serviceName);
            }
          });

          this.allData.emit(this.item);
          resolve(this.item);

          SwalLoaderUtility.hideLoader();
        }),
    );
    // InlineEditableTableComponent also calls refresh() from ngAfterContentInit after
    // bind() is set; calling refresh here races the first fetch and causes
    // "The datasource is already fetching data" / "No fetchdata function" errors.
  }

  addingHeaderDiscountToServices(
    discountAmount: number,
    discountPercentage: number,
    discountType: string,
  ) {
    if (!Array.isArray(this.item) || this.item.length === 0) {
      return;
    }
    let discountAddForSingleService = discountAmount / this.item.length;
    let totaldiscount = 0;
    console.log("call headder method");

    this.item.forEach((element) => {

      if (element.price > 0) {
        discountPercentage = Number(
          this._decimalPipe.transform(Number(discountPercentage), "1.2-2"),
        );
        element.discount = (Number(element.amount) * discountPercentage) / 100;
        totaldiscount = totaldiscount + element.discount;
        element.percentage = discountPercentage;
      }
    });
    if (discountType == "Amount") {
      var remainDiscount = discountAmount - totaldiscount;
      if (remainDiscount) {
        const lastElement = this.item[this.item.length - 1];
        const lastDiscount = Number(lastElement.discount);
        const adjustedDiscount = lastDiscount + remainDiscount;
        lastElement.discount = adjustedDiscount;

      }
    }

    this.Invoices.refresh();
  }

  public async addItem(groupitem: any) {
    if (
      this.item.filter((x) => x.serviceId == groupitem.serviceId).length <= 0
    ) {
      this.item.push(groupitem);
      const discount = this.invoiceItem?.invoiceDiscount;
      console.log("discount", discount);

      if (
        discount &&
        discount?.discountAmount > 0 &&
        discount?.discountValue > 0 &&
        discount?.discountMethod != null &&
        discount?.discountMethod == "Percentage" &&
        discount?.discountType === "Header"
      ) {
        await this.addingHeaderDiscountToServices(
          discount.discountAmount,
          discount.discountValue,
          discount.discountMethod,
        );
      }
      this.Invoices.refresh();
    }
  }
  public clearItem() {
    this.item = [];
    this.Invoices.refresh();
  }
  public removeItem(eventId: string) {
    var _item = this.item.filter((x) => x.serviceId == eventId)[0];
    if (_item != null && _item != undefined) {
      var indx = this.item.indexOf(_item);
      this.item.splice(indx, 1);
    }
    this.Invoices.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        if (
          this.invoiceItem.invoicePaymentDetails &&
          this.invoiceItem.invoicePaymentDetails.length > 0
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.ClearPaymentDetails"),
          );
          return;
        }
        this.removeItem(row.serviceId);
        if (this.item.length === 0) {
          this.invoiceItem.invoiceDiscount.discountValue = 0.0;
        }

        this.onDeleteService.emit(row.serviceId);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return row.isInBillingServiceAdded;
      },
    },
  ];
  onChangeQty(event: any, row: any, field: string) {
    if (
      this.invoiceItem.invoicePaymentDetails &&
      this.invoiceItem.invoicePaymentDetails.length > 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClearPaymentDetails"),
      );
      event.target.value = row[field];
      return;
    }

    row[field] = Number(event.target.value);
    if (Number(row.quantity) <= 0) {
      row.quantity = 1;
    }

    if (row.percentage && row.percentage > 0) {
      const totalAmount = row.price * row.quantity;
      row.discount = (totalAmount * row.percentage) / 100;
    }

    if (row.docShrAmtPrcntFlag === "Percentage" && row.docShrPrcnt > 0) {
      const netAmount = row.price * row.quantity;
      row.docShrAmt = (netAmount * row.docShrPrcnt) / 100;
      console.log('Recalculated percentage-based doctor share after quantity change:', row.docShrAmt);
    } else if (row.docShrAmtPrcntFlag === "Amount" && row.docShrAmtSingleService > 0) {
      row.docShrAmt = row.quantity * row.docShrAmtSingleService;
      console.log('Recalculated amount-based doctor share after quantity change:', row.docShrAmt);
    }

    if (row.docShrAmt && row.docShrAmt > 0) {
      row.displayDocShrAmt = this._decimalPipe.transform(
        Number(row.docShrAmt),
        "1.2-2",
      );
    } else {
      row.docShrAmt = 0;
      row.displayDocShrAmt = "0.00";
    }

    this.onChangeQtyService.emit(row);
    this.Invoices.refresh();
  }

  onServiceDate(event: any, row: any) {
    row.serviceDate = new Date(event.target.value);
  }

  private updateDisplayValues(row: any) {
    row.displayamount = this._decimalPipe.transform(
      Number(row.price) - Number(row.discount),
      "1.2-2",
    );
    row.displaydiscount = this._decimalPipe.transform(
      Number(row.discount),
      "1.2-2",
    );
    row.displayprice = this._decimalPipe.transform(Number(row.price), "1.2-2");
    this.onInlineDiscountChange.emit();
  }

  onChangeDiscount(event: any, row: any) {
    console.log(event);
    if (row.discount < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidationZero"),
      );
      row.discount = 0;
      return;
    }

    const totalAmount = row.price * row.quantity;
    if (row.discount > totalAmount) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidation"),
      );
      row.discount = 0;
      return;
    }

    if (
      this.invoiceItem.invoicePaymentDetails &&
      this.invoiceItem.invoicePaymentDetails.length > 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClearPaymentDetails"),
      );
      row.discount = 0;
      return;
    }

    row.percentage = (row.discount / totalAmount) * 100;
    this.updateDisplayValues(row);
    this.Invoices.refresh();
    console.log(event);
  }

  onChangePercentage(event: any, row: any) {
    if (row.percentage < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PercentageValidationZero"),
      );
      row.percentage = 0;
      return;
    }

    if (row.percentage > 100) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PercentageValidation"),
      );
      row.percentage = 0;
      return;
    }

    if (
      this.invoiceItem.invoicePaymentDetails &&
      this.invoiceItem.invoicePaymentDetails.length > 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClearPaymentDetails"),
      );
      row.percentage = 0;
      return;
    }

    const totalAmount = row.price * row.quantity;
    row.discount = (totalAmount * row.percentage) / 100;
    this.updateDisplayValues(row);
    this.Invoices.refresh();
    console.log(event);
  }

  // onChangeDiscount(event: any, row: any) {
  //   console.log(event);
  //   if(row.discount < 0) {
  //     this.formValidationService.showFailerToast(this.translationService.translate("Common.discountValidationZero"));
  //     row.discount = 0;
  //     return;
  //   }

  //   if(row.discount > row.price) {
  //     this.formValidationService.showFailerToast(this.translationService.translate("Common.discountValidation"));
  //     row.discount = 0;
  //     return;
  //   }
  //   // this.onDiscountValueChange.emit(event.target.value);
  // }

  // onChangePercentage(event: any, row: any) {
  //   if(row.percentage > 100) {
  //     this.formValidationService.showFailerToast(this.translationService.translate("Common.PercentageValidation"));
  //     row.percentage = 0;
  //     return;
  //   }
  //   var discount = (row.price * row.percentage) / 100;
  //   row.discount = this._decimalPipe.transform(Number(discount), "1.2-2");
  //   this.Invoices.refresh();
  //   console.log(event);
  //   // this.onDiscountValueChange.emit(event.target.value);
  // }

  applyRoundOffToAmount(amount: number): number {
    switch (this.roundOff?.toLowerCase()) {
      case "upper":
        return Math.ceil(amount);
      case "lower":
        return Math.floor(amount);
      case "nrcurrency":
        const decimalPart = amount - Math.floor(amount);
        return decimalPart >= 0.5 ? Math.ceil(amount) : Math.floor(amount);
      case "noundoff":
        return amount;
      default:
        return amount;
    }
  }

  getPrimaryConsultantName(row: any): string {
    if (row.consultantdocid && row.consultantdocid !== '00000000-0000-0000-0000-000000000000' && this.DoctorItems && this.DoctorItems.length > 0) {
      const doctor = this.DoctorItems.find(d => d.id === row.consultantdocid);
      if (doctor) {
        return doctor.displayName || doctor.name || '';
      }
    }

    return row.serviceDoctorName || '';
  }

  onDocShrAmtChange(event: any, row: any) {
    row.docShrAmt = Number(event.target.value);

    if (row.docShrAmt < 0) {
      row.docShrAmt = 0;
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.AmountCannotBeNegative") || "Amount cannot be negative"
      );
    }

    if (row.docShrAmt > row.netamonunt) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DoctorShareExceedsNetAmount") || "Doctor share amount cannot exceed net amount"
      );
      row.docShrAmt = row.netamonunt;
    }

    if (row.docShrAmtPrcntFlag === "Percentage" && row.netamonunt > 0) {
      row.docShrPrcnt = (row.docShrAmt / row.netamonunt) * 100;

    }

    row.displayDocShrAmt = this._decimalPipe.transform(
      Number(row.docShrAmt),
      "1.2-2",
    );

    console.log('Doctor share amount changed manually:', {
      serviceName: row.serviceName,
      newAmount: row.docShrAmt,
      recalculatedPercentage: row.docShrPrcnt,
      netAmount: row.netamonunt
    });

    this.onDoctorShareAmountChange.emit({
      serviceId: row.serviceId,
      docShrAmt: row.docShrAmt,
      docShrPrcnt: row.docShrPrcnt
    });

    this.Invoices.refresh();
  }
}
