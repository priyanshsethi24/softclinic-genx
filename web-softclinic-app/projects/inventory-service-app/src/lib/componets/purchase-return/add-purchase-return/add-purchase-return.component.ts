import { Component, OnInit, OnDestroy, ViewChild, TemplateRef } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import {
  PurchaseReturnItemDetailsModel,
  PurchaseReturnModel,
} from "../../../models/purchase-return-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { PurchaseReturnService } from "../../../services/purchase-return-service";
import { SharedService } from "../../../services/shared.service";
import jwt_decode from "jwt-decode";
import { GoodReceiptModel } from "../../../models/goods-receipt-model";
import { RejectedResponse } from "pck-api";
import { AddItemdetailsPurchaseReturnComponent } from "../add-itemdetails-purchase-return/add-itemdetails-purchase-return.component";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";

@Component({
  selector: "invt-add-purchase-return",
  templateUrl: "./add-purchase-return.component.html",
  styleUrls: ["./add-purchase-return.component.css"],
})
export class AddPurchaseReturnComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private itemPurchaseComponent: AddItemdetailsPurchaseReturnComponent;
  @ViewChild("itemDetail") set objectiveSearchcontent(content: AddItemdetailsPurchaseReturnComponent
  ) {
    if (content && !this.itemPurchaseComponent) {
      this.itemPurchaseComponent = content;
    }
  }
  @ViewChild("documentstatus", { static: false })
  public DocumentComponent: MatSelectComponent;
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("currencylist", { static: true })
  public currencylistComponent: MatSelectComponent;
  @ViewChild("vendor", { static: true })
  public vendorlistComponent: MatSelectComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  item: PurchaseReturnModel = new PurchaseReturnModel();
  getGRNItem: GoodReceiptModel = new GoodReceiptModel();
  modalReference: NgbModalRef;
  items: any;

  GEN: string;
  ID: string;
  selectedIndex: number = 0;
  module: string = "PURCHASERETURN";
  submitted: boolean = false;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    documentDate: new FormControl(),
    documentStatus: new FormControl(),
    netAmount: new FormControl(),
    currencyId: new FormControl(),
    storeId: new FormControl(),
    vendorId: new FormControl(),
    vendorAddress: new FormControl(),
    shipTo: new FormControl(),
    billTo: new FormControl(),
  });

  constructor(public translationService: ResourceTranslationService,
    private route: ActivatedRoute,
    private router: Router,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
    private sharedService: SharedService,
    private purchaseReturnService: PurchaseReturnService,
    public goodsReceiptService: GoodsReceiptService) {
    this.purchaseReturnService.itemReturn.pipe(takeUntil(this.destroy$)).subscribe((value: any) => {
      if (value) {
        this.sharedService
          .gettaxs("status eq 'ACTIVE'", "")
          .then((res) => {
            if (res.value) {
              value.forEach((ele) => {
                const data = res.value.find((x) => x.name === ele.taxStructure);
                if (data) {
                  ele.taxStructure = data.id;
                }
              });
            }
          })
          .then(() => {
            this.addNetAmount(value);
          });
      }
    });

    this.purchaseReturnService.saveReturn.pipe(takeUntil(this.destroy$)).subscribe((event: any) => {
      this.finalSaveReturn(event);
    });
  }

  ngOnInit(): void {
    this.GEN = this.translationService.translate("PurchaseReturn.GEN");
    this.ID = this.translationService.translate("PurchaseReturn.ID");

    //this.BindMasterData();
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);

    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      var id = params["id"];
      this.BindMasterData(id);
      if (id) {
        this.goodsReceiptService.getDocumentItem(id).then((response) => {
          this.item.storeId = response.storeId;
          this.item.facilityId = response.facilityId;
          this.item.documentStatus = response.documentStatus;
          this.item.vendorId = response.vendorId;
          this.item.vendorAddress = response.vendorAddress;
          this.item.shipTo = response.shipTo;
          this.item.billTo = response.billTo;
          this.item.invoiceNo = response.invoiceNumber;
          this.item.invoiceDate = response.invoiceDate;
          this.item.vendorId = response.vendorId;
          this.item.vendorType = response.supplierType;
          if (response.grnType === "POGRN") {
            this.item.purchaseType = "POGRN";
          } else {
            this.item.purchaseType = "DIRECT";
          }
          this.item.purchaseReturnDate = new Date();
          this.item.preparedBy = decoded.UserId;
          this.item.purchaseReturnStatus = "DOCUMENTAPPROVED";
          this.formGroup.patchValue({
            documentStatus: this.item.documentStatus,
            storeId: this.item.storeId,
            vendorId: this.item.vendorId,
          }, { emitEvent: false });
          this.setCurrency(response.facilityId);
          //this.item.purchaseItemDetail = response.itemDetail;
          //this.goodsListComponent.setItem(response.itemDetail);
          this.getGRNItem = response;
        });
      }
    });

    this.item.documentDate = new Date();
    this.formGroup.controls["documentDate"].disable();
    this.item.purchaseItemDetail = new Array<PurchaseReturnItemDetailsModel>();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "documentDate") {
      this.item.documentDate = datevalue;
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  changeStatus(event) {
    this.item.documentStatus = event;
  }

  changeStore(event) {
    this.item.storeId = event;
  }

  onSupplierChange(event) {
    this.item.vendorId = event;
  }

  onbaseCurrencyIdSelection(event) {
    this.item.currencyId = event;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  setCurrency(facilityid) {
    this.sharedService
      .getFacilityInfo(
        "id eq " + facilityid,
        "displayName, id, name, baseCurrencyid"
      )
      .then((response: any) => {
        if (response.value && response.value.length > 0) {
          this.item.currencyId = response.value[0].basecurrencyid;
          this.formGroup.controls["currencyId"].setValue(this.item.currencyId, { emitEvent: false });
        }
      });
  }

  private BindMasterData(id): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getVendorsSupplier(
          "vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
        this.sharedService.getBaseCurrencyList("", ""),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        current.StoreComponent.setDataSource(response[1].value);
        current.vendorlistComponent.setDataSource(response[2].value);
        current.currencylistComponent.setDataSource(response[3].value);
        resolve();
      });
    });
  }

  onBackClick() {
    this.router.navigate(["inventory/purchasereturn"]);
  }

  nextTab(event) {
    this.selectedIndex = 1;
    this.purchaseReturnService.nextInfo.next(this.item);
  }

  saveReturn(event) {
    this.item.purchaseItemDetail = this.itemPurchaseComponent.getItem();

    const button =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      button.removeAttribute("disabled");
      return;
    }

    if (this.item.purchaseItemDetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      button.removeAttribute("disabled");
      return;
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.preparedBy = decoded.UserId;

    this.item.noOfRows = this.item.purchaseItemDetail.length;
    if (this.item.id) {
      this.purchaseReturnService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.purchaseReturnService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  addNetAmount(data) {
    var netamount = 0;
    data.forEach((element) => {
      netamount = netamount + element.prReturnAmount;
    });
    this.item.netAmount = netamount;
  }

  finalSaveReturn(event) {
    this.item.purchaseItemDetail = this.itemPurchaseComponent.getItem();

    const button =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      button.removeAttribute("disabled");
      return;
    }

    if (this.item.purchaseItemDetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      button.removeAttribute("disabled");
      return;
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.preparedBy = decoded.UserId;

    this.item.noOfRows = this.item.purchaseItemDetail.length;
    if (this.item.id) {
      this.purchaseReturnService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.purchaseReturnService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  create() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom sidebarModal-95percent"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose(event) {
    this.items = event;
    this.modalReference.close();
    // Process selected GRN data here
    console.log('Selected GRN data:', event);
  }

  ngOnDestroy(): void {
    this.destroy$.next(undefined);
    this.destroy$.complete();
  }
}
