import { DatePipe } from "@angular/common";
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
  InlineEditableTableComponent,
} from "pck-general-components";
import { InvoiceMaster } from "../../../models/invoice-master";
import { SettlementItemModel } from "../../../models/settlement-detail-model";
import { SettlementModel } from "../../../models/settlement-model";

@Component({
  selector: "acc-settlement-item",
  templateUrl: "./settlement-item.component.html",
  styleUrls: ["./settlement-item.component.scss"],
})
export class SettlementItemComponent implements OnInit {
  @ViewChild("SettlementServiceItem", { static: true })
  public SettlementServiceItem: InlineEditableTableComponent;
  @Input() item: any;
  itemChild: SettlementItemModel = new SettlementItemModel();
  @Output() addServiceItemPay = new EventEmitter<any>();
  @Input() PaymentData: any;
  constructor(
    public datepipe: DatePipe,
    public common: CommonMethod,
  ) {}

  ngOnInit() {
    console.log(this.item);
    console.log(this.PaymentData);
    // this.bindcompo();
  }

  public bindcompo() {
    this.SettlementServiceItem.bind(
      () =>
        new Promise((resolve, reject) => {
          resolve(this.item);
        }),
    );
  }

  public addItem(invoiceItem: any) {
    this.SettlementServiceItem.bind(
      () =>
        new Promise((resolve, reject) => {
          var current = this;
          if (current.item === undefined) {
            current.item = [];
          }
          invoiceItem.forEach((element) => {
            current.itemChild.code = element.code;
            current.itemChild.visitNumberId =
              element.visitNumberId === null ? 0 : element.visitNumberId;
            current.itemChild.invoiceDatetime = current.datepipe.transform(
              element.invoiceDatetime,
              current.common.inputMomentDateFormat,
            );
            element.invoiceServiceDetails.forEach((serivceelement) => {
              // serivceelement.invoiceServiceItemDetails.forEach(ele => {
              //   current.PaymentData.invoicePaymentDetails.forEach((details) => {
              //     current.itemChild.totalAmount += Number(ele.amount - details.receivedAmount);
              //     current.itemChild.settle = ele.isPay
              //   });
              // });

              serivceelement.invoiceServiceItemDetails.forEach((ele) => {
                current.itemChild.billamount += ele.amount;
                current.itemChild.settle = ele.isPay;
              });

              // current.itemChild.totalAmount += element.amount;

              // current.itemChild.totalAmount += element.amount;

              if (current.itemChild.settle) {
                current.itemChild.paidAmount = current.itemChild.totalAmount;
              }
            });
            current.PaymentData.invoicePaymentDetails.forEach((details) => {
              //current.itemChild.totalAmount += Number(ele.amount - details.receivedAmount);
              current.itemChild.receivedAmount += details.receivedAmount;
            });
            // current.itemChild.totalAmount += Number(current.itemChild.billamount - current.itemChild.receivedAmount);
            current.itemChild.totalAmount =
              current.PaymentData.invoicePayment.toBeCollected;
            current.item.push(current.itemChild);
            current.itemChild = new SettlementItemModel();
          });
          resolve(this.item);
        }),
    );
    this.SettlementServiceItem.refresh();
  }
  // current.bindcompo();

  public clearItem() {
    this.item = [];
    this.SettlementServiceItem.refresh();
  }
  payServiceItem(row) {
    this.addServiceItemPay.emit(row);
  }
  public removeItem(eventId: string) {}
}
