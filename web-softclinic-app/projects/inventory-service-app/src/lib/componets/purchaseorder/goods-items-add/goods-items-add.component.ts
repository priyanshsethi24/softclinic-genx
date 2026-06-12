import {
  animate,
  animateChild,
  query,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { DecimalPipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatTextboxComponent,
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
  GoodReceiptModel,
  ItemDetailModel,
} from "../../../models/goods-receipt-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { SharedService } from "../../../services/shared.service";
import { GoodsItemBatchComponent } from "../goods-item-batch/goods-item-batch.component";
import { ItemcategoryService } from "../../../services/itemcategory-service";
import { ItemService } from "../../../services/ItemService";

@Component({
  selector: "invt-goods-items-add",
  templateUrl: "./goods-items-add.component.html",
  styleUrls: ["./goods-items-add.component.css"],
  animations: [
    trigger("ngIfAnimation", [
      transition(":enter, :leave", [query("@*", animateChild())]),
    ]),
    trigger("easeInOut", [
      transition("void => *", [
        style({
          opacity: 0,
        }),
        animate(
          "500ms ease-in",
          style({
            opacity: 1,
          })
        ),
      ]),
      transition("* => void", [
        style({
          opacity: 1,
        }),
        animate(
          "500ms ease-in",
          style({
            opacity: 0,
          })
        ),
      ]),
    ]),
  ],
})
export class GoodsItemsAddComponent implements OnInit {
  private goodsItemBatchComponent: GoodsItemBatchComponent;
  @ViewChild("itemBatchDetail") set objectiveSearchcontent(content: GoodsItemBatchComponent
  ) {
    if (content && !this.goodsItemBatchComponent) {
      this.goodsItemBatchComponent = content;
    }
  }
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  @Output() closeModal = new EventEmitter<any>();
  @Input() editItem: ItemDetailModel;
  @Input() itemcheck: GoodReceiptModel;
  @Input() itemFreeOnList: ItemDetailModel[];
  item: ItemDetailModel[];

  itemStock: ItemDetailModel = new ItemDetailModel();
  itemList: CommonDropdownModel[] = [];
  categoryData: CommonDropdownModel[] = [];
  taxData: any;
  modalReference: NgbModalRef;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  submitted: boolean = false;
  isShown: boolean = false;
  taxPercentage: number = 0;
  batchShow: number = 0;
  itemDatas: any;
  batchratewithtax: any;
  batchtaxamount: any;
  valid: boolean = false;
  isItemTaxAvailable: boolean = false;

  formGroup = new FormGroup({
    itemName: new FormControl("", Validators.required),
    uomName: new FormControl(""),
    itemFreeOn: new FormControl(""),
    itemCategoryName: new FormControl(""),
    receivedQty: new FormControl(""),
    acceptedQty: new FormControl(""),
    rejectedQty: new FormControl(""),
    purchaseAmount: new FormControl(""),
    taxStructure: new FormControl(""),
    taxAmount: new FormControl(""),
    purchaseOrderQty: new FormControl(""),
    pendingQty: new FormControl(""),
    taxAmountValue: new FormControl(""),
  });

  constructor(public goodsReceiptService: GoodsReceiptService,
    public sharedservice: SharedService,
    private _decimalPipe: DecimalPipe,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private itemcategoryService: ItemcategoryService,
    private itemservice: ItemService) {
    this.goodsReceiptService.batchInfoDetails.subscribe((value: any) => {
      // this.itemStock.itemBatch.push(value);
      this.addBatchToItem(value);
    });
    this.goodsReceiptService.deltaxCalculate.subscribe((value) => {
      this.delTaxCalculate(value);
    });
  }

  ngOnInit(): void {
    if (this.itemStock.itemId) {
      this.itemStock.itemBatch = this.editItem.itemBatch;
      this.itemStock.taxAmount = this.itemStock.taxPercentage;
      this.itemStock.taxStructure = this.itemStock.taxStructureName;
      this.batchShow = 1;
    } else {
      this.itemStock = new ItemDetailModel();
      this.itemStock.itemBatch = [];
    }
    this.BindMasterData();
  }

  ngOnChanges(changes: SimpleChanges) {
    /*if(changes.patientConsultationSoapId && !this.isMode && this.patientConsultationSoapId) {
      this.item.patientConsultationSoapId = changes.patientConsultationSoapId.currentValue;
      this.create("create");
    }*/
    //console.log(changes.editItem.currentValue.receivedQty)
    if (changes.editItem.currentValue) {
      this.itemStock = changes.editItem.currentValue;
      this.invName = changes.editItem.currentValue.itemName;
      if (changes.editItem.currentValue.itemBatch) {
        this.itemStock.itemBatch = changes.editItem.currentValue.itemBatch;
      } else {
        this.itemStock.itemBatch = [];
      }
      //this.itemStock.itemId = changes.item.currentValue.itemId;
      //this.itemStock.receivedQty = changes.item.currentValue.receivedQty;
      //console.log(changes);
    }
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  get f() {
    return this.formGroup.controls;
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
              if (this.itemList.length == 0) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "PurchaseOrder.ItemFailure"
                  )
                );
                resolve(this.itemList);
                return this.itemList;
              } else {
                resolve(this.itemList);
                return this.itemList;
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
        current.itemList = response[0].body;
        current.categoryData = response[1].value;
        resolve();
      });
    });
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

  onItemCheck(event) {
    this.itemcategoryService
      .fetchOdata(
        "id in (" + event.item.itemCategoryCode + ")",
        "id,displayName,name,code"
      )
      .then((response) => {
        var tenantMaster = response.value;
        response.value.forEach((ele) => {
          if (ele) {
            this.itemStock.itemCategoryName = ele.displayName;
          }
        });
      });

    this.itemservice.getitem(event.item.itemId).then((itemData) => {
      if (itemData && itemData != null) {
        if (itemData.itemtaxData && itemData.itemtaxData != null && itemData.itemtaxData.length > 0 && itemData.itemtaxData[0].isItemCategory == false) {
          this.isItemTaxAvailable = true;
        }
        else {
          this.isItemTaxAvailable = false;
        }
      }
    }).then(() => {
      if (event.item.trackUomCode && this.isItemTaxAvailable == true) {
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
    })

    // this.itemservice.getitem(event.item.itemId).then((itemData) => {
    //   this.itemDatas = itemData;
    //   if(itemData) {
    //     itemData.itemtaxData.forEach((ele) => {
    //       var tax = this.taxData.find(x => x.id === ele.taxStructureId);
    //       if(tax) {
    //         // this.itemStock.taxStructure = tax.name;
    //         this.invName = this.itemDatas.name;
    //         this.sharedservice.getBaseUOMList("id eq " + itemData.itemuomaccount.baseUomCode, "id,name,displayName", true).then((response) => {
    //           this.itemStock.uomName = response.value[0]['displayName'];
    //           this.onItemChange(event);
    //         });
    //       }
    //     });
    //   }
    // });
  }

  onItemChange(event) {
    this.batchShow = 1;
    this.itemStock.itemId = event.item.itemId;
    this.invName = event.item.name;
    this.itemStock.itemCode = event.item.code;
    this.itemStock.itemName = event.item.name;
    this.itemStock.uomId = event.item.trackUomCode;
    this.itemStock.itemCategory = event.item.itemCategoryCode;
    this.itemStock.batchTracked = event.item.batchTracked;

    var categoryda = this.categoryData.find(
      (x) => x.id === event.item.itemCategoryCode
    );
    if (categoryda != undefined) {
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
        const txName = this.taxData.find(
          (x) => x.id == response.body[0].taxComponentId
        );
        if (txName) {
          this.itemStock.taxAmount = txName.taxPercentage;
          this.itemStock.taxStructure = txName.displayName;
        } else {
          this.itemStock.taxAmtValue = 0;
          this.itemStock.taxAmount = response.body[0].standardTaxValue;
        }
        this.itemStock.taxPercentage = this.taxPercentage;
        this.goodsReceiptService.batchTrackedCheck.next(this.itemStock);
      });
    // this.goodsReceiptService.batchTrackedCheck.next(this.itemStock);
  }

  onTextValueChange(field) {
    this.itemStock[field.text] = field.value;
  }

  onGroupCheck(event) {
    if (event.checked == false) {
      this.itemStock.freeOfCharge = false;
    } else {
      this.itemStock.freeOfCharge = true;
    }
  }

  showMoreInfo() {
    this.isShown = !this.isShown;
  }

  addBatchToItem(data) {
    // if(data != null) {
    //   this.itemStock['itemBatch'].push(data);
    // }
    if (data.batchStock) {
      var info = this.itemStock.itemBatch.find(
        (x) => x.directEdit == data.batchStock.directEdit
      );
      var index = this.itemStock.itemBatch.findIndex(
        (x) => x.directEdit == data.batchStock.directEdit
      );
      data.batchStock.itemTax = this.itemStock.taxPercentage;
    }
    let netAmount: number = 0;
    if (this.itemDatas) {
      this.itemDatas.itemtaxData.forEach((ele) => {
        var tax = this.taxData.find((x) => x.id === ele.taxStructureId);
        if (tax) {
          this.itemStock.taxPercentage = ele.standardTaxValue;
        }
      });
    }
    netAmount =
      Number(data.batchStock.batchRate) *
      Number(data.batchStock.batchQuantity) +
      Number(data.batchStock.batchRate) *
      Number(data.batchStock.batchQuantity) *
      (this.itemStock.taxPercentage / 100);
    data.batchStock.netAmount = netAmount;
    data.batchStock.stockItemCode = this.itemStock.itemCode;
    if (info) {
      if (data.batchStock.directEdit) {
        this.itemStock.itemBatch[data.batchStock.directEdit] = data.batchStock;
      } else {
        // var found = this.itemStock.itemBatch.findIndex(
        //   (x) => x.stockItemCode == info.stockItemCode
        // );
        if (index > -1) {
          this.itemStock.itemBatch[index] = data.batchStock;
        }
      }
    } else {
      this.itemStock["itemBatch"].push(data.batchStock);
    }

    var totalReceivedQty: number = 0;
    var totalPurchaseAmt: number = 0;
    var taxAmount: number = 0;
    this.itemStock.itemBatch.forEach((ele) => {
      totalReceivedQty = Number(ele.batchQuantity);
      totalPurchaseAmt = Number(ele.batchRate) * Number(ele.batchQuantity);
      // taxAmount = taxAmount + (((Number(ele.batchRate) * Number(ele.batchQuantity)) / 100) * (this.itemStock.taxPercentage));
      if (data.text == "batchRate") {
        taxAmount =
          (Number(ele.batchQuantity) *
            Number(ele.batchRate) *
            Number(this.itemStock.taxAmount)) /
          100;
        if (isNaN(taxAmount) == false) {
          this.itemStock.taxAmtValue = Number(Number(taxAmount).toFixed(3));
          this.itemStock.taxAmtValue = taxAmount;
        }
      }
    });
    this.itemStock.receivedQty = totalReceivedQty;
    this.itemStock.acceptedQty = totalReceivedQty;
    this.itemStock.purchaseAmount = totalPurchaseAmt;
    if (this.itemDatas) {
      var data = this.itemDatas.find(
        (x) => x.name === this.itemStock.taxStructure
      );
    }

    // if (isNaN(taxAmount) == false) {
    //   this.itemStock.taxAmount = Number(taxAmount).toFixed(3); //this._decimalPipe.transform(Number(taxAmount), "1.2-2");
    // }

    this.formGroup.controls["itemName"].disable();

    /*var info = this.item.find(x => x.itemCode == data.stockItemCode)?.itemBatch;
    var batchdetail = info.find(x => x.batchNumber == data.batchNumber);
    if(batchdetail) {
      batchdetail.batchQuantity = data.batchQuantity;
      batchdetail.batchRate = data.batchRate;
    } else {
      this.item.find(x => x.itemCode == data.stockItemCode)?.itemBatch?.push(data);
    }*/
    //var amt: number = 0;
    //var quantity: number = 0;
    //info.forEach((ele) => {
    //  quantity = quantity + Number(ele.batchQuantity);
    //  amt = amt + (ele.batchQuantity * ele.batchRate);
    //});
    //this.item.find(x => x.itemCode == data.stockItemCode).amount = amt;
    //this.item.find(x => x.itemCode == data.stockItemCode).quantity = quantity;
  }

  delTaxCalculate(itemStock) {
    let index = this.itemStock["itemBatch"].findIndex((x) => x == itemStock);
    this.itemStock["itemBatch"].splice(index, 1);

    var totalReceivedQty: number = this.itemStock.receivedQty;
    var totalPurchaseAmt: number = this.itemStock.purchaseAmount;
    var taxAmount: number = this.itemStock.taxAmount;

    totalReceivedQty = totalReceivedQty - Number(itemStock.batchQuantity);
    totalPurchaseAmt = totalPurchaseAmt - Number(itemStock.batchRate);
    taxAmount =
      taxAmount -
      Number(itemStock.batchRate) *
      Number(itemStock.batchQuantity) *
      (this.taxPercentage / 100);

    this.itemStock.receivedQty = totalReceivedQty;
    this.itemStock.acceptedQty = totalReceivedQty;
    this.itemStock.purchaseAmount = totalPurchaseAmt;
    this.itemStock.taxAmount = Number(taxAmount).toFixed(3); //this._decimalPipe.transform(Number(taxAmount), "1.2-2");
  }

  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if (this.formGroup.invalid) {
      // (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.itemStock.itemBatch.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.BatchRequired")
      );
      // (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.goodsReceiptService.itemInfoDetails.next(this.itemStock);
    this.closeModal.emit("close");
  }

  savenew(event) {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    this.itemStock.itemBatch.forEach((items) => {
      this.itemStock.discountAmount = items.discountAmount;
      this.itemStock.discountAmountTwo = items.discountAmountTwo;
      this.itemStock.discountPer = items.discountPer;
      this.itemStock.discountPerTwo = items.discountPerTwo;
    });

    this.itemStock.itemBatch.forEach((ele) => {
      if (ele.batchNumber === undefined || ele.batchNumber === null) {
        this.valid = true;
      } else {
        this.valid = false;
      }
    });

    if (this.valid === true) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.BatchNumberRequired")
      );
      return;
    }

    if (this.itemStock.itemBatch.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.BatchRequired")
      );
      return;
    }

    if (this.itemStock.receivedQty <= 0 || this.itemStock.receivedQty == "" || this.itemStock.receivedQty.toString() == "NaN") {
      this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.Invalidqty"));
      return;
    }

    if (this.itemStock.itemBatch.length > 0) {
      this.itemStock.itemBatch.forEach((ele) => {
        this.batchratewithtax =
          Number(ele.batchRate) +
          Number(ele.batchRate) * (Number(this.itemStock.taxAmount) / 100);
        this.batchtaxamount =
          Number(ele.batchRate) * (Number(this.itemStock.taxAmount) / 100);
        ele.taxAmount = Number(this.itemStock.taxAmount);

        if (Number(ele.batchMrp) < Number(this.batchratewithtax)) {
          this.submitted = false;
          this.formValidationService.showFailerToast(
            this.translationService.translate("GoodsReceipt.MRPValidation")
          );
          return;
        }

        if (this.batchratewithtax < ele.batchRate) {
          this.submitted = false;
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "GoodsReceipt.SellingPriceValidation"
            )
          );
          return;
        }
        if (ele.batchSellingPrice > ele.batchMrp ||
          ele.batchSellingPrice < this.batchratewithtax
        ) {
          this.submitted = false;
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "GoodsReceipt.SellingPriceValidation"
            )
          );
          return;
        }

        if (ele.discountAmount != "") {
          if (
            ele.discountType == "Percentage" &&
            Number(ele.discountAmount) > 100
          ) {
            this.submitted = false;
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "GoodsReceipt.DiscountValidation"
              )
            );
            return;
          } else if (
            ele.discountType == "Amount" &&
            Number(ele.discountAmount) > ele.batchRate
          ) {
            this.submitted = false;
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "GoodsReceipt.DiscountValidation"
              )
            );
            return;
          }
        }
      });
    }

    if (!this.submitted) {
      return;
    } else {
      this.batchShow = 0;
      this.goodsReceiptService.itemInfoDetails.next(this.itemStock);
      this.itemStock = new ItemDetailModel();
      this.itemStock.itemBatch = [];
      this.invName = "";
      this.formGroup.controls["itemName"].enable();
      this.goodsItemBatchComponent.setItem();
      this.closeModal.emit("refresh");
    }
  }

  saveclose(event) {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    if (this.itemStock.itemBatch.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.BatchRequired")
      );
      return;
    }
    this.goodsReceiptService.itemInfoDetails.next(this.itemStock);
    this.closeModal.emit("close");
  }

  onBackClick() {
    this.closeModal.emit("close");
  }

  onTaxChange(event) {
    this.itemStock.taxStructure = event;
  }

  Modalpopup() {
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

  OnModalContentClose(event) {
    this.modalReference.close();
  }

  getItemNew(event) {
    this.batchShow = 1;
    this.itemStock.itemId = event.itemId;
    this.itemStock.itemCode = event.itemCode;
    this.itemStock.uomId = event.uomId;
    this.itemStock.itemCategory = event.categoryId;
    this.itemStock.batchTracked = event.batchTracked;

    this.itemStock.taxStructure = event.taxStructureId;
    const txName = this.taxData.find(
      (x) => x.id == this.itemStock.taxStructure
    );
    if (txName) {
      this.itemStock.taxStructureName = txName.displayName;
      this.itemStock.taxStructure = txName.displayName;
    }
    this.taxPercentage = event.standardTaxValue;
    this.itemStock.taxPercentage = this.taxPercentage;
    this.itemStock.taxAmount = event.standardTaxValue;

    var categoryda = this.categoryData.find((x) => x.id === event.categoryId);
    if (categoryda != undefined) {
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

  itemFreeOnChange(event) {
    this.itemStock.itemFreeOnId = event;
    this.changeOfFOC();
  }

  changeOfFOC() {
    if (this.itemStock.freeOfCharge) {
      var itemdetail = this.itemFreeOnList.find(
        (x) => x.itemId == this.itemStock.itemFreeOnId
      ).itemBatch;

      if (itemdetail?.length > 0) {
        this.goodsItemBatchComponent.batchStock.batchNumber =
          itemdetail[0].batchNumber;
        this.goodsItemBatchComponent.batchStock.expiryDate =
          itemdetail[0].expiryDate;
        this.goodsItemBatchComponent.batchStock.batchQuantity = 0;
        this.goodsItemBatchComponent.batchStock.batchRate = 0;
        this.goodsItemBatchComponent.formGroup.controls["batchRate"] =
          new FormControl("");
        this.goodsItemBatchComponent.formGroup.controls["batchQuantity"] =
          new FormControl("", Validators.required);
        this.goodsItemBatchComponent.formGroup.updateValueAndValidity();
        this.goodsItemBatchComponent.isBatchRateDisable = true;
        this.goodsItemBatchComponent.batchStock.batchMrp =
          itemdetail[0].batchMrp;
        this.goodsItemBatchComponent.batchStock.batchSellingPrice =
          itemdetail[0].batchSellingPrice;
        this.goodsItemBatchComponent.batchStock.discountType =
          itemdetail[0].discountType;
      }
    } else {
      this.goodsItemBatchComponent.formGroup.controls["batchRate"] =
        new FormControl("", Validators.required);
      this.goodsItemBatchComponent.formGroup.controls["batchQuantity"] =
        new FormControl("", Validators.required);
      this.goodsItemBatchComponent.formGroup.updateValueAndValidity();
      this.goodsItemBatchComponent.isBatchRateDisable = false;
    }
  }
}
