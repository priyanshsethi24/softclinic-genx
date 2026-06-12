import { DecimalPipe } from "@angular/common";
import {
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewChildren,
  QueryList,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import {
  ItemDetailModel,
  PurchaseOrderModel,
} from "../../../models/purchase-order-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { PurchaseOrderService } from "../../../services/purchase-order-service";
import { SharedService } from "../../../services/shared.service";
import { min } from 'date-fns';

@Component({
  selector: "invt-purchase-items-add",
  templateUrl: "./purchase-items-add.component.html",
  styleUrls: ["./purchase-items-add.component.css"],
})
export class PurchaseItemsAddComponent implements OnInit, AfterViewChecked {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("lastPurchaseModal", { static: true }) lastPurchaseModal: TemplateRef<any>;
  @ViewChildren("lastPurchaseTable") lastPurchaseTableList: QueryList<any>;

  @Output() closeModal = new EventEmitter<any>();
  @Input() editItem: ItemDetailModel;
  @Input() itemcheck: PurchaseOrderModel;
  @Input() itemFreeOnList: ItemDetailModel[];
  item: ItemDetailModel[];

  itemStock: ItemDetailModel = new ItemDetailModel();
  txName: any;
  itemList: CommonDropdownModel[] = [];
  categoryData: CommonDropdownModel[] = [];
  taxData: CommonDropdownModel[];
  modalReference: NgbModalRef;
  lastPurchaseModalRef: NgbModalRef;
  lastPurchaseData: any[] = [];
  showLastPurchaseModal: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  submitted: boolean = false;
  isShown: boolean = false;
  taxPercentage: number = 0;
  batchShow: number = 0;
  private userPrefFacilityId: string = "";
  private userPrefStoreId: string = "";

  formGroup = new FormGroup({
    itemName: new FormControl("", Validators.required),
    uomName: new FormControl(""),
    itemFreeOn: new FormControl(""),
    itemCategoryName: new FormControl(""),
    receivedQty: new FormControl("", [
      Validators.maxLength(12),
      Validators.min(1),
      Validators.required,
      Validators.pattern("^[0-9]+(\.[0-9]+)?$"),
    ]),
    itemMrp: new FormControl(""),
    purchaseRate: new FormControl("", Validators.required),
    purchaseAmount: new FormControl(""),
    netAmount: new FormControl(""),
    taxStructure: new FormControl(""),
    taxAmount: new FormControl(""),
    discountPer: new FormControl(""),
    discountAmount: new FormControl(""),
    discountPerTwo: new FormControl(""),
    discountAmountTwo: new FormControl(""),
    purchaseOrderQty: new FormControl(""),
    pendingQty: new FormControl(""),
    taxAmtValue: new FormControl(""),
  });

  constructor(
    public sharedservice: SharedService,
    private _decimalPipe: DecimalPipe,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public goodsReceiptService: GoodsReceiptService,
    public purchaseOrderService: PurchaseOrderService,
    public translationService: ResourceTranslationService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if(this.editItem && this.editItem.itemId) {
      this.itemStock = { ...this.editItem };
      this.invName = this.editItem.itemName;
      this.formGroup.patchValue({ taxStructure: this.itemStock.taxStructure }, { emitEvent: false });
    } else {
      this.itemStock = new ItemDetailModel();
    }
    this.BindMasterData();
    this.loadUserPreference();
  }

  private loadUserPreference(): void {
    const userId = this.common.getTokenValue("UserId");
    if (!userId) {
      return;
    }
    this.sharedservice.getSystemSetting(userId)
      .then((response: any) => {
        if (response) {
          this.userPrefFacilityId = response.facilityId || "";
          this.userPrefStoreId = response.storeId || "";
        }
      })
      .catch((error) => {
        console.error("[loadUserPreference] Error:", error);
      });
  }

  private checkItemStockStatus(itemId: string): void {
    if (!itemId) {
      return;
    }
    const facilityId = this.userPrefFacilityId || (this.itemcheck && this.itemcheck.facilityId) || "";
    const storeId = (this.itemcheck && this.itemcheck.storeId) || this.userPrefStoreId || "";
    if (!facilityId || !storeId) {
      return;
    }
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 10;
    this.sharedservice.getItemStock(filter, facilityId, storeId, itemId)
      .then((response: any) => {
        const rows = (response && response.body) || [];
        if (!rows.length) {
          return;
        }
        const row = rows[0];
        const type = row.type || row.Type;
        const itemName = row.itemName || row.ItemName || this.itemStock.itemName;
        if (type === "Stock is Maximum") {
          this.formValidationService.showFailerToast(
            `${itemName} has reached maximum stock level (Qty: ${row.qty ?? row.Qty}, Max: ${row.maxQty ?? row.MaxQty}).`
          );
        }
      })
      .catch((error) => {
        console.error("[checkItemStockStatus] Error:", error);
      });
  }

  ngAfterViewChecked(): void {
    // Removed - using setTimeout approach instead
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.gettaxs("", "id,name,displayName,taxPercentage"),
      ]).then(function (response: any) {
        current.taxData = response[0].value;
        resolve();
      });
    });
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
            term = term.toLowerCase();
            //var categoryid = this.item.item;
            this.BindMasterSearchData(term).then(() => {
              if(this.itemList["body"].length == 0) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "PurchaseOrder.ItemFailure"
                  )
                );
                resolve(this.itemList["body"]);
                return this.itemList["body"];
              } else {
                resolve(this.itemList["body"]);
                return this.itemList["body"];
              }
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.goodsReceiptService.getItemNameSearchNew(term),
        this.sharedservice.getItemsCategoryData("groups eq false", ""),
      ]).then(function (response: any) {
        current.itemList = response[0];
        current.categoryData = response[1].value;
        resolve();
      });
    });
  }

  onItemCheck(event) {
    if (event && event.item && event.item.itemId) {
      this.checkItemStockStatus(event.item.itemId);
    }
    if(event.item.trackUomCode) {
      this.invName = event.item.name;
      this.itemStock.itemName = event.item.name;
      this.onItemChange(event);
    } else {
      this.itemStock.itemId = event.item.itemId;
      this.invName = event.item.name;
      this.itemStock.itemCode = event.item.code;
      this.itemStock.itemName = event.item.name;
      this.Modalpopup();
    }
  }

  latestPurchasedate() {
    this.sharedservice.getLatestPurchaseRate(this.itemStock.itemId)
      .then((response: any) => {

        this.itemStock.purchaseRate = response.body.latestPurchaseRate;
        console.log("purchaseRate", this.itemStock.purchaseRate)
      });
  }

  onItemChange(event) {
    this.batchShow = 1;
    this.itemStock.itemId = event.item.itemId;
    this.invName = event.item.name;
    this.itemStock.itemCode = event.item.code;
    this.itemStock.itemName = event.item.name;
    this.itemStock.uomId = event.item.trackUomCode;
    this.itemStock.itemCategory = event.item.itemCategoryCode;
    this.latestPurchasedate();
    var categoryda = this.categoryData.find(
      (x) => x.id === event.item.itemCategoryCode
    );
    if(categoryda != undefined) {
      this.itemStock.itemCategoryName = categoryda.displayName;
    }

    this.sharedservice
      .getBaseUOMList(
        "id eq " + this.itemStock.uomId,
        "id,name,displayName",
        true
      )
      .then((response) => {
        this.itemStock.uomName = response.value[0]["displayName"];
      });

    this.sharedservice
      .getItemTax(
        this.itemcheck.facilityId,
        this.itemStock.itemId,
        "BOTH",
        event.item.itemCategoryCode
      )
      .then((response) => {
        this.itemStock.taxStructure = response.body[0].taxComponentId;
        this.txName = this.taxData.find(
          (x) => x.id == response.body[0].taxComponentId
        );
        if(this.txName) {
          this.itemStock.taxStructure = this.txName.displayName;
          console.log("temStock.taxStructure", this.itemStock.taxStructure);
          this.itemStock.taxPercentage = this.txName.taxPercentage;
          console.log("itemStock.taxPercentage", this.itemStock.taxPercentage);

          this.onTaxChange(this.txName.id);
        } else {
          this.taxPercentage = response.body[0].standardTaxValue;
          console.log("taxPercentage", this.taxPercentage);

          this.itemStock.taxPercentage = this.taxPercentage;
          console.log("itemStock.taxPercentage", this.itemStock.taxPercentage);

        }
      });
  }

  onTextValueChange(field) {
    this.itemStock[field.text] = field.value;
    if(field.text == "discountPer") {
      if(this.itemStock.discountPerTwo) {
        this.itemStock.discountAmount = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPer)) /
          100
        ).toFixed(3);
        this.itemStock.discountAmountTwo = Number(
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount)) *
            Number(this.itemStock.discountPerTwo)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount) -
            Number(this.itemStock.discountAmountTwo)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) -
          Number(this.itemStock.discountAmountTwo) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      } else {
        this.itemStock.discountAmount = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPer)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      }
    } else if(field.text == "receivedQty") {
      if(this.itemStock.purchaseRate) {
        this.itemStock.purchaseAmount = Number(
          Number(this.itemStock.receivedQty) *
          Number(this.itemStock.purchaseRate)
        ).toFixed(3);
      }
      if(this.itemStock.discountPer) {
        if(this.itemStock.discountPerTwo) {
          this.itemStock.discountAmount = Number(
            (Number(this.itemStock.purchaseAmount) *
              Number(this.itemStock.discountPer)) /
            100
          ).toFixed(3);
          this.itemStock.discountAmountTwo = Number(
            ((Number(this.itemStock.purchaseAmount) -
              Number(this.itemStock.discountAmount)) *
              Number(this.itemStock.discountPerTwo)) /
            100
          ).toFixed(3);
          this.itemStock.taxAmtValue =
            ((Number(this.itemStock.purchaseAmount) -
              Number(this.itemStock.discountAmount) -
              Number(this.itemStock.discountAmountTwo)) *
              Number(this.itemStock.taxPercentage)) /
            100;
          this.itemStock.taxAmtValue = Number(
            Number(this.itemStock.taxAmtValue).toFixed(3)
          );
          this.itemStock.displayNetAmount = (
            Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount) -
            Number(this.itemStock.discountAmountTwo) +
            Number(this.itemStock.taxAmtValue)
          ).toFixed(3);
        } else {
          this.itemStock.discountAmount = Number(
            (Number(this.itemStock.purchaseAmount) *
              Number(this.itemStock.discountPer)) /
            100
          ).toFixed(3);
          this.itemStock.taxAmtValue =
            ((Number(this.itemStock.purchaseAmount) -
              Number(this.itemStock.discountAmount)) *
              Number(this.itemStock.taxPercentage)) /
            100;
          this.itemStock.taxAmtValue = Number(
            Number(this.itemStock.taxAmtValue).toFixed(3)
          );
          this.itemStock.displayNetAmount = (
            Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount) +
            Number(this.itemStock.taxAmtValue)
          ).toFixed(3);
        }
      } else {
        if(this.itemStock.discountPerTwo) {
          this.itemStock.discountAmountTwo = Number(
            (Number(this.itemStock.purchaseAmount) *
              Number(this.itemStock.discountPerTwo)) /
            100
          ).toFixed(3);
          this.itemStock.taxAmtValue =
            ((Number(this.itemStock.purchaseAmount) -
              Number(this.itemStock.discountAmountTwo)) *
              Number(this.itemStock.taxPercentage)) /
            100;
          this.itemStock.taxAmtValue = Number(
            Number(this.itemStock.taxAmtValue).toFixed(3)
          );
          this.itemStock.displayNetAmount = (
            Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmountTwo) +
            Number(this.itemStock.taxAmtValue)
          ).toFixed(3);
        } else {
          this.itemStock.taxAmtValue =
            (this.itemStock.purchaseAmount * this.itemStock.taxPercentage) /
            100;
          this.itemStock.taxAmtValue = Number(
            Number(this.itemStock.taxAmtValue).toFixed(3)
          );
          this.itemStock.displayNetAmount = (
            Number(this.itemStock.purchaseAmount) +
            Number(this.itemStock.taxAmtValue)
          ).toFixed(3);
        }
      }
    } else if(field.text == "discountAmount") {
      this.itemStock.discountPer = Number(
        (Number(this.itemStock.discountAmount) * 100) /
        Number(this.itemStock.purchaseAmount)
      ).toFixed(3);
      this.itemStock.taxAmtValue =
        ((Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount)) *
          Number(this.itemStock.taxPercentage)) /
        100;
      this.itemStock.taxAmtValue = Number(
        Number(this.itemStock.taxAmtValue).toFixed(3)
      );
      this.itemStock.displayNetAmount = (
        Number(this.itemStock.purchaseAmount) -
        Number(this.itemStock.discountAmount) +
        Number(this.itemStock.taxAmtValue)
      ).toFixed(3);
    } else if(field.text == "discountPerTwo") {
      if(this.itemStock.discountAmount) {
        this.itemStock.discountAmountTwo = Number(
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount)) *
            Number(this.itemStock.discountPerTwo)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount) -
            Number(this.itemStock.discountAmountTwo)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) -
          Number(this.itemStock.discountAmountTwo) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      } else {
        this.itemStock.discountAmountTwo = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPerTwo)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmountTwo)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmountTwo) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      }
    } else if(field.text == "discountAmountTwo") {
      this.itemStock.discountPerTwo = Number(
        (Number(this.itemStock.discountAmountTwo) * 100) /
        (Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount))
      ).toFixed(3);
      this.itemStock.taxAmtValue =
        ((Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) -
          Number(this.itemStock.discountAmountTwo)) *
          Number(this.itemStock.taxPercentage)) /
        100;
      this.itemStock.taxAmtValue = Number(
        Number(this.itemStock.taxAmtValue).toFixed(3)
      );
      this.itemStock.displayNetAmount = (
        Number(this.itemStock.purchaseAmount) -
        Number(this.itemStock.discountAmount) -
        Number(this.itemStock.discountAmountTwo) +
        Number(this.itemStock.taxAmtValue)
      ).toFixed(3);
    }
  }

  getItemNew(event) {
    this.batchShow = 1;
    this.itemStock.itemId = event.itemId;
    this.itemStock.itemCode = event.itemCode;
    this.itemStock.uomId = event.uomId;
    this.itemStock.itemCategory = event.categoryId;

    this.itemStock.taxStructure = event.taxStructureId;
    const txName = this.taxData.find(
      (x) => x.id == this.itemStock.taxStructure
    );
    if(txName) {
      this.itemStock.taxStructure = txName.displayName;
      this.onTaxChange(txName.id);
    }
    this.taxPercentage = event.standardTaxValue;
    this.itemStock.taxPercentage = this.taxPercentage;

    var categoryda = this.categoryData.find((x) => x.id === event.categoryId);
    if(categoryda != undefined) {
      this.itemStock.itemCategoryName = categoryda.displayName;
    }

    this.sharedservice
      .getBaseUOMList(
        "id eq " + this.itemStock.uomId,
        "id,name,displayName",
        true
      )
      .then((response) => {
        this.itemStock.uomName = response.value[0]["displayName"];
      });
    this.goodsReceiptService.batchTrackedCheck.next(this.itemStock);
  }

  formatter(value: any) {
    if(value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  onBackClick() {
    this.closeModal.emit("close");
  }

  onGroupCheck(event) {
    if(event.checked == false) {
      this.itemStock.itemFreeOnId = "00000000-0000-0000-0000-000000000000";
      this.itemStock.freeOfCharge = false;
      this.formGroup.controls['purchaseRate'] = new FormControl("", Validators.required);
      this.formGroup.controls["purchaseRate"].enable();
      this.formGroup.controls["discountPer"].enable();
      this.formGroup.controls["discountAmount"].enable();
      this.formGroup.controls["discountPerTwo"].enable();
      this.formGroup.controls["discountAmountTwo"].enable();
      this.formGroup.updateValueAndValidity();
    } else {
      this.itemStock.freeOfCharge = true;
      this.formGroup.controls['purchaseRate'] = new FormControl("");
      this.formGroup.controls["purchaseRate"].disable();
      this.formGroup.controls["discountPer"].disable();
      this.formGroup.controls["discountAmount"].disable();
      this.formGroup.controls["discountPerTwo"].disable();
      this.formGroup.controls["discountAmountTwo"].disable();
      this.formGroup.updateValueAndValidity();
    }
  }

  buttonMode: string = 'Add';

  Modalpopup() {
    this.buttonMode = 'Add';
    this.itemStock = new ItemDetailModel();
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "centre-popup-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  openForEdit() {
    this.buttonMode = 'Update';
    this.Modalpopup();
  }

  OnModalContentClose(event) {
    this.modalReference.close();
  }

  onTaxChange(event) {
    this.itemStock.taxStructure = event;
  }

  itemFreeOnChange(event) {
    this.itemStock.itemFreeOnId = event;
    this.changeOfFOC();
  }

  changeOfFOC() {
    if(this.itemStock.freeOfCharge) {
      var itemdetail = this.itemFreeOnList.find(x => x.itemId == this.itemStock.itemFreeOnId);
      if(itemdetail && itemdetail != null) {
        this.itemStock.purchaseRate = String(0);
        this.itemStock.discountPer = String(0);
        this.itemStock.discountPerTwo = String(0);
        this.itemStock.discountAmount = String(0);
        this.itemStock.discountAmountTwo = String(0);
        this.itemStock.taxAmtValue = 0;
        this.itemStock.purchaseAmount = 0;
        this.itemStock.displayNetAmount = 0;
        // this.goodsItemBatchComponent.batchStock.batchNumber = itemdetail[0].batchNumber;
        // this.goodsItemBatchComponent.batchStock.expiryDate = itemdetail[0].expiryDate;
        // this.goodsItemBatchComponent.batchStock.batchQuantity = 0;
        // this.goodsItemBatchComponent.batchStock.batchRate = 0;
        // this.goodsItemBatchComponent.formGroup.controls['batchRate'] = new FormControl("");
        // this.goodsItemBatchComponent.formGroup.controls['batchQuantity'] = new FormControl("", Validators.required);
        // this.goodsItemBatchComponent.formGroup.updateValueAndValidity();
        // this.goodsItemBatchComponent.isBatchRateDisable = true;
        // this.goodsItemBatchComponent.batchStock.batchMrp = itemdetail[0].batchMrp;
        // this.goodsItemBatchComponent.batchStock.batchSellingPrice = itemdetail[0].batchSellingPrice;
        // this.goodsItemBatchComponent.batchStock.discountType = itemdetail[0].discountType;
        // this.goodsItemBatchComponent.batchStock.discountAmount = itemdetail[0].discountAmount;
      }
    } else {
      /*this.goodsItemBatchComponent.formGroup.controls['batchRate'] = new FormControl("", Validators.required);
      this.goodsItemBatchComponent.formGroup.controls['batchQuantity'] = new FormControl("", Validators.required);
      this.goodsItemBatchComponent.formGroup.updateValueAndValidity();
      this.goodsItemBatchComponent.isBatchRateDisable = false;*/
    }
  }

  onRateValueChange(event) {
    this.itemStock.purchaseRate = event.value;
    this.itemStock.purchaseAmount = Number(
      Number(this.itemStock.receivedQty) * Number(event.value)
    ).toFixed(3);
    this.itemStock.taxAmtValue =
      (this.itemStock.purchaseAmount * this.itemStock.taxPercentage) / 100;
    this.itemStock.taxAmtValue = Number(
      Number(this.itemStock.taxAmtValue).toFixed(3)
    );
    this.itemStock.displayNetAmount = (
      Number(this.itemStock.purchaseAmount) + Number(this.itemStock.taxAmtValue)
    ).toFixed(3);
    if(this.itemStock.discountPer) {
      if(this.itemStock.discountPerTwo) {
        this.itemStock.discountAmount = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPer)) /
          100
        ).toFixed(3);
        this.itemStock.discountAmountTwo = Number(
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount)) *
            Number(this.itemStock.discountPerTwo)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount) -
            Number(this.itemStock.discountAmountTwo)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) -
          Number(this.itemStock.discountAmountTwo) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      } else {
        this.itemStock.discountAmount = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPer)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmount)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmount) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      }
    } else {
      if(this.itemStock.discountPerTwo) {
        this.itemStock.discountAmountTwo = Number(
          (Number(this.itemStock.purchaseAmount) *
            Number(this.itemStock.discountPerTwo)) /
          100
        ).toFixed(3);
        this.itemStock.taxAmtValue =
          ((Number(this.itemStock.purchaseAmount) -
            Number(this.itemStock.discountAmountTwo)) *
            Number(this.itemStock.taxPercentage)) /
          100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) -
          Number(this.itemStock.discountAmountTwo) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      } else {
        this.itemStock.taxAmtValue =
          (this.itemStock.purchaseAmount * this.itemStock.taxPercentage) / 100;
        this.itemStock.taxAmtValue = Number(
          Number(this.itemStock.taxAmtValue).toFixed(3)
        );
        this.itemStock.displayNetAmount = (
          Number(this.itemStock.purchaseAmount) +
          Number(this.itemStock.taxAmtValue)
        ).toFixed(3);
      }
    }
  }

  savenew(event) {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }

    this.purchaseOrderService.itemInfoDetails.next(this.itemStock);
    this.itemStock = new ItemDetailModel();
    this.formGroup.controls["itemName"].enable();
    this.closeModal.emit("close");
  }

  update() {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }

    this.purchaseOrderService.itemInfoDetails.next({ ...this.itemStock, isUpdate: true });
    this.closeModal.emit("close");
  }

  openLastPurchaseReceipts() {
    if(!this.itemStock.itemId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("OpeningStock.ItemNameRequired")
      );
      return;
    }

    this.sharedservice.getLastPurchaseReceipts(this.itemStock.itemId, 20)
      .then((response: any) => {
        const data = response?.body || response || [];
        this.lastPurchaseData = data.map(item => ({
          ...item,
          receiptDate: item.receiptDate ? this.formatDate(item.receiptDate) : '',
          expiryDate: item.expiryDate ? this.formatDate(item.expiryDate) : ''
        }));
        this.showLastPurchaseModal = true;
        
        this.lastPurchaseModalRef = this.common.OpenNgbModal(
          this.lastPurchaseModal,
          false,
          true,
          null,
          "xl"
        );
        
        this.lastPurchaseModalRef.result.finally(() => {
          this.showLastPurchaseModal = false;
        });
      })
      .catch((error) => {
        console.error('[openLastPurchaseReceipts] Error:', error);
      });
  }

  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}-${month}-${year}`;
  }
}
