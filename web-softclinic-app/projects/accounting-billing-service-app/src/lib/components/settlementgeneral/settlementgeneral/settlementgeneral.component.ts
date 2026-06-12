import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  InvoicePayment,
  ModeOfPayment,
  PaymentModeComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { InvoiceMaster } from "../../../models/invoice-master";
import { InvoiceMasterDetail } from "../../../models/invoice-master-detail";
import { InvoicediscountModel } from "../../../models/invoicediscount-model";
import { SettlementModel } from "../../../models/settlement-model";
import { SharedService } from "../../../services/shared.service";
import { BillingdiscountComponent } from "../../billingdiscount/billingdiscount.component";

@Component({
  selector: "acc-settlementgeneral",
  templateUrl: "./settlementgeneral.component.html",
  styleUrls: ["./settlementgeneral.component.scss"],
})
export class SettlementgeneralComponent implements OnInit {
  Discount: string;
  Settlement: string;
  Payment: string;
  submitted = false;
  @ViewChild("paymentModeComponent", { static: false })
  paymentmodeComponent: PaymentModeComponent;
  @ViewChild("billingdiscountComponent", { static: false })
  billingdiscountComponent: BillingdiscountComponent;

  @Input() item: ModeOfPayment[];
  @Input() invoicePayment: InvoicePayment = new InvoicePayment();
  @Input() itemPayment: ModeOfPayment = new ModeOfPayment();
  @Input() settlementItem: SettlementModel = new SettlementModel();
  @Input() itemDiscout: InvoicediscountModel = new InvoicediscountModel();
  @Input() itemInvoice: InvoiceMaster = new InvoiceMaster();
  @Input() invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();

  AuthorizedByData: CommonDropdownModel[] = [];

  bankName: any;
  modalReference: NgbModalRef;
  mainBillAmount: number;
  tabindex: number = 0;
  partialSettlement: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public sharedService: SharedService,
  ) {}

  formGroup = new FormGroup({
    TotalInvoiceAmount: new FormControl(""),
    TotalPayableAmount: new FormControl(""),
    TotalDepositeAmount: new FormControl(""),
    TotalAdjustDeposiAmount: new FormControl(""),
    AdjustDeposiAmount: new FormControl(""),
    NetPayableAmount: new FormControl(""),
    RefundAmount: new FormControl(""),
    AdjustAmount: new FormControl(null),
    PartiaSettlementReason: new FormControl(""),
  });

  ngOnInit(): void {
    this.radioChange("FullSettlement");
    this.settlementItem.settlementDetail.settlementType = "FullSettlement";
    this.Payment = this.translationService.translate("Payment.Title");
    //this.paymentmodeComponent.invoicePayment.totalBillAmount = this.paymentmodeComponent.invoicePayment.totalBillAmount + Number(this.billingdiscountComponent.itemDiscout.discountAmount);
    if (this.paymentmodeComponent) {
      this.settlementItem.settlementDetail.totalInvoiceAmount =
        this.paymentmodeComponent.invoicePayment.totalBillAmount +
        Number(this.billingdiscountComponent.itemDiscout.discountAmount);
      this.settlementItem.settlementDetail.totalDepositeAmount =
        this.paymentmodeComponent.invoicePayment.totalBillAmount;
    }
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
  }

  onTextValueChange(field) {
    this.settlementItem.settlementDetail[field.text] = field.value;
  }
  radioChange(val) {
    if (val === "FullSettlement") {
      this.partialSettlement = false;
      this.itemInvoice.invoiceMasterDetail.isSettlement = false;
      this.itemInvoice.invoiceMasterDetail.settlementType = "FullSettlement";
      this.formGroup.get("PartiaSettlementReason").setErrors(null);
    } else if (val === "PartialSettlement") {
      this.itemInvoice.invoiceMasterDetail.isSettlement = true;
      this.itemInvoice.invoiceMasterDetail.settlementType = "PartialSettlement";
      this.partialSettlement = true;
      this.formGroup.get("PartiaSettlementReason").setErrors({ require: true });
    }
    this.formGroup.updateValueAndValidity();
  }
}
