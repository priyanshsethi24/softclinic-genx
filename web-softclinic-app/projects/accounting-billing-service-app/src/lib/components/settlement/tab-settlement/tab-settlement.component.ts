import { DecimalPipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  PaymentModeComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { InvoiceMaster } from "../../../models/invoice-master";
import { InvoiceMasterDetail } from "../../../models/invoice-master-detail";
import { InvoicePayment } from "../../../models/invoice-payment";
import { InvoicediscountModel } from "../../../models/invoicediscount-model";
import { ModeOfPayment } from "../../../models/mode-of-payment";
import { SettlementModel } from "../../../models/settlement-model";
import { SharedService } from "../../../services/shared.service";
import { SettlementgeneralComponent } from "../../settlementgeneral/settlementgeneral/settlementgeneral.component";
import { BillingdiscountComponent } from "../../billingdiscount/billingdiscount.component";
//import { BillingdiscountComponent } from "../../Payment-option/billingdiscount/billingdiscount.component1";
/* import { SettlementgeneralComponent } from '../../settlementgeneral/settlementgeneral.component'; */

@Component({
  selector: "acc-tab-settlement",
  templateUrl: "./tab-settlement.component.html",
  styleUrls: ["./tab-settlement.component.scss"],
})
export class TabSettlementComponent implements OnInit {
  Discount: string;
  Settlement: string;
  Payment: string;
  submitted = false;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("paymentModeComponent", { static: true })
  paymentmodeComponent: PaymentModeComponent;
  @ViewChild("billingdiscountComponent", { static: false })
  billingdiscountComponent: BillingdiscountComponent;
  @ViewChild("settlmentComponent", { static: true })
  settlmentComponent: SettlementgeneralComponent;
  @Input() item: ModeOfPayment[];
  @Input() invoicePayment: InvoicePayment = new InvoicePayment();
  @Input() itemPayment: ModeOfPayment = new ModeOfPayment();
  @Input() itemDiscout: InvoicediscountModel = new InvoicediscountModel();
  @Input() invoiceNetAmount: number = 0;
  @Input() showDiscout: true;
  @Input() itemInvoice: InvoiceMaster = new InvoiceMaster();
  @Input() invoiceMasterDetail: InvoiceMasterDetail = new InvoiceMasterDetail();
  Discountmethod: CommonDropdownModel[] = [];
  Discounttype: CommonDropdownModel[] = [];
  RecommendedByData: CommonDropdownModel[] = [];
  AuthorizedByData: CommonDropdownModel[] = [];
  bankName: any;
  modalReference: NgbModalRef;
  mainBillAmount: number;
  tabindex: number = 0;
  @Input() settlementItem: SettlementModel = new SettlementModel();
  applieddiscount: boolean;

  constructor(
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    private _decimalPipe: DecimalPipe,
    public sharedService: SharedService,
  ) {}

  ngOnInit(): void {
    this.Discount = this.translationService.translate("mainBilling.Discount");
    this.Settlement = this.translationService.translate("Settlement.Title");
    this.Payment = this.translationService.translate("Payment.Title");
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
  }
  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTabClick(event) {
    this.tabindex = Number(event.index);

    if (event.index === 0) {
      if (this.paymentmodeComponent && this.settlmentComponent)
        this.settlmentComponent.settlementItem.settlementDetail.totalInvoiceAmount =
          this.paymentmodeComponent.invoicePayment.totalBillAmount;
      const roundedAmount = Math.round(
        this.paymentmodeComponent.invoicePayment.toBeCollected,
      );
      this.settlmentComponent.settlementItem.settlementDetail.netPayableAmount =
        roundedAmount;
      this.settlmentComponent.settlementItem.settlementDetail.totalPayableAmount =
        roundedAmount;
    } else if (event.index == 1) {
    }
  }

  onBackClick() {}

  onStatusChange(status) {
    //this.item.status = status;
  }
}
