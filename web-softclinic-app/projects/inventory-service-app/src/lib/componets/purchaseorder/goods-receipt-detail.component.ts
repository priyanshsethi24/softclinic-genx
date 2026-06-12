import { DatePipe } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  ButtonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { GoodReceiptModel } from "../../models/goods-receipt-model";
import { GoodsReceiptService } from "../../services/goodsreceipt-service";
import { GoodsItemListComponent } from "./goods-item-list/goods-item-list.component";
import jwt_decode from "jwt-decode";
@Component({
  selector: "invt-goods-receipt-detail",
  templateUrl: "./goods-receipt-detail.component.html",
  styleUrls: ["./goods-receipt-detail.component.css"],
})
export class GoodsReceiptDetailComponent implements OnInit {
  private goodsListComponent: GoodsItemListComponent;
  @ViewChild("itemDetail") set objectiveSearchcontent(
    content: GoodsItemListComponent
  ) {
    if (content && !this.goodsListComponent) {
      this.goodsListComponent = content;
    }
  }

  formGroup: FormGroup;
  item: GoodReceiptModel = new GoodReceiptModel();

  generatlTab: string;
  itemTab: string;
  trasnsportTab: string;
  billingTab: string;
  LCTab: string;
  advanceTab: string;
  submitted = false;
  showSubmitButton: boolean = true;
  fileNameOfPdf: string;
  pdfSrc: any;
  is64string: boolean;
  optionArray: Array<ButtonDropdownModel> = [];

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public commonmethod: CommonMethod,
    public goodsReceiptService: GoodsReceiptService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.generatlTab = this.translationService.translate(
      "GoodsReceipt.General"
    );
    this.itemTab = this.translationService.translate(
      "GoodsReceipt.ItemDetails"
    );
    this.trasnsportTab = this.translationService.translate(
      "GoodsReceipt.TransportDetails"
    );
    this.billingTab = this.translationService.translate(
      "GoodsReceipt.BillingDetails"
    );
    this.LCTab = this.translationService.translate("GoodsReceipt.LCDetails");
    this.advanceTab = this.translationService.translate(
      "GoodsReceipt.AdvanceDetails"
    );
    this.optionArray.push({
      text: this.translationService.translate("Common.SaveandPrint"),
    });
    this.BindFormgroup();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.showSubmitButton = false;
        this.goodsReceiptService.getDocumentItem(id).then((response) => {
          this.item = response;
          if (response.challanDate.toString() === "0001-01-01T00:00:00") {
            this.item.challanDate = "";
          }
          if (response.invoiceDate.toString() === "0001-01-01T00:00:00") {
            this.item.invoiceDate = "";
          }
          this.item.itemDetail = response.itemDetail;
          this.goodsListComponent.setItem(response.itemDetail);
        });
      } else {
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      facilityId: new FormControl("", Validators.required),
      storeId: new FormControl("", Validators.required),
      documentDate: new FormControl("", Validators.required),
      vendorId: new FormControl("", Validators.required),
      supplierType: new FormControl("", Validators.required),
      grnType: new FormControl("", Validators.required),
      documentStatus: new FormControl("", Validators.required),
      invoiceDate: new FormControl(null, Validators.required),
      invoiceNumber: new FormControl("", Validators.required),
      challanNumber: new FormControl(null),
      challanDate: new FormControl(null),
      vendorAddress: new FormControl(null),
      billTo: new FormControl(null),
      shipTo: new FormControl(null),
      paymentTerm: new FormControl(null),
      dueDate: new FormControl(null),
      creditDays: new FormControl(null),
      priceMatrix: new FormControl(null),
      billingStructure: new FormControl(null),
      remarks: new FormControl(null),
    });
  }

  onTabClick(event) { }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.item.itemDetail = this.goodsListComponent.getItem();

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      buttonElement.removeAttribute("disabled");
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (
      this.item.invoiceNumber === null ||
      this.item.invoiceNumber === undefined
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceNumber")
      );
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.invoiceDate === null || this.item.invoiceDate === undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceDate")
      );
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.itemDetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      buttonElement.removeAttribute("disabled");
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.preparedBy = decoded.UserId;

    if (this.item.id) {
      this.goodsReceiptService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.goodsReceiptService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.goodsReceiptService
            .pdfServiceGenerate(response["id"], "A4", "SAVE")
            .then((htmlresponse) => {
              //this.contentdata = htmlresponse.uiBodyHtml;
              //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
              this.fileNameOfPdf = "grnIvoice-" + htmlresponse.uuid;
              this.pdfSrc =
                "data:text/html;base64," + htmlresponse.base64String;
              //this.clearAll();
              this.is64string = true;
            });
          (buttonElement as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        }, //
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
    this.router.navigate(["inventory/goods-receipt"]);
  }

  onBackClick() {
    this.router.navigate(["inventory/goods-receipt"]);
  }
}
