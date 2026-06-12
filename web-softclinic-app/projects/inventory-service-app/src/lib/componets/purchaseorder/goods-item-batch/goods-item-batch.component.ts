import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  GoodReceiptModel,
  ItemBatchInfoModel,
} from "../../../models/goods-receipt-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-goods-item-batch",
  templateUrl: "./goods-item-batch.component.html",
  styleUrls: ["./goods-item-batch.component.css"],
})
export class GoodsItemBatchComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public batchTableComponent: TableComponent;
  @Input() tableListName: string = "Goods-Item-Batch-list";
  item: ItemBatchInfoModel[];
  @Input() allItem: any;
  @Input() itemcheck: GoodReceiptModel;
  public isBatchRateDisable: boolean = false;
  @Output() batchData = new EventEmitter<any>();
  submitted: boolean = false;
  itemData: any = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  expDate: Date;
  curDate: Date;
  directIndex: number = 0;
  isAddButtonEnable: boolean = false;
  isEditModeOn: boolean = false;

  isItemBatchTracked: boolean = true;
  isDisabled: boolean = false;
  discountMethodData: any;
  isSameBatch: boolean = false;

  formGroup = new FormGroup({
    batchNumber: new FormControl("", Validators.required),
    expiryDate: new FormControl("", Validators.required),
    batchQuantity: new FormControl("", [
      Validators.maxLength(10),
      Validators.min(1),
      Validators.required,
      Validators.pattern("^[0-9]+$"),
    ]),
    batchRate: new FormControl("", Validators.required),
    batchMrp: new FormControl("", Validators.required),
    discountType: new FormControl(""),
    discountAmount: new FormControl(null),
    batchSellingPrice: new FormControl("", Validators.required),
    discountPer: new FormControl(null),
    discountPerTwo: new FormControl(null),
    discountAmountTwo: new FormControl(null),
  });

  batchStock: ItemBatchInfoModel = new ItemBatchInfoModel();

  constructor(
    public goodsReceiptService: GoodsReceiptService,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod
  ) {
    this.goodsReceiptService.batchTrackedCheck.subscribe((value) => {
      this.batchValidation(value);
    });
  }

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    if (this.allItem.itemBatch.length > 0) {
      this.isAddButtonEnable = true;
      this.isEditModeOn = true;
      this.item = this.allItem.itemBatch;
    }
    this.sharedservice.getDiscountType().then((response) => {
      this.discountMethodData = response;
    });
    // this.formGroup.controls["discountAmount"].disable();
    this.prepareDataSource();

    if (this.allItem.batchTracked == false) {
      this.isItemBatchTracked = false;
      this.isDisabled = true;
      this.formGroup.get("batchNumber").setErrors(null);
      this.formGroup.get("batchNumber").setValue({ value: "" });
      this.formGroup.get("batchNumber").setValidators(null);
      this.formGroup.get("expiryDate").setErrors(null);
      this.formGroup.get("expiryDate").setValidators(null);
      this.formGroup.updateValueAndValidity();
    }
    this.formGroup.controls["discountPer"].disable();
    this.formGroup.controls["discountAmount"].disable();
    this.formGroup.controls["discountPerTwo"].disable();
    this.formGroup.controls["discountAmountTwo"].disable();
  }

  public prepareDataSource() {
    this.batchTableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.item.forEach((element) => {
            var month = new Date(element.expiryDate).toLocaleString("en-us", {
              month: "short",
            });
            var year = new Date(element.expiryDate).getFullYear().toString();
            if (year == "NaN") {
              element.expiryDateShow = "";
            } else {
              element.expiryDateShow = month + "/" + year;
            }
          });
          resolve(this.item);
        })
    );
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    this.addNewBatch();
  }

  addNewBatch() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    var month = new Date(this.batchStock.expiryDate).toLocaleString("en-us", {
      month: "short",
    });
    var year = new Date(this.batchStock.expiryDate).getFullYear().toString();

    if (year == "NaN") {
      this.batchStock.expiryDate = new Date();
    }
    let batchratewithtax =
      Number(this.batchStock.batchRate) +
      Number(this.batchStock.batchRate) *
        (Number(this.allItem.taxAmount) / 100);
    let batchtaxamount =
      Number(this.batchStock.batchRate) *
      (Number(this.allItem.taxAmount) / 100);
    // this.batchStock.taxAmount = batchtaxamount;

    if (Number(this.batchStock.batchMrp) < Number(batchratewithtax)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.MRPValidation")
      );
      return;
    }

    if (batchratewithtax < this.batchStock.batchRate) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.SellingPriceValidation")
      );
      return;
    }

    if (
      this.batchStock.batchSellingPrice > this.batchStock.batchMrp ||
      this.batchStock.batchSellingPrice < batchratewithtax
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.SellingPriceValidation")
      );
      return;
    }

    if (this.batchStock.discountAmount != "") {
      if (
        this.batchStock.discountType == "Percentage" &&
        Number(this.batchStock.discountAmount) > 100
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("GoodsReceipt.DiscountValidation")
        );
        return;
      } else if (
        this.batchStock.discountType == "Amount" &&
        Number(this.batchStock.discountAmount) > this.batchStock.batchRate
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("GoodsReceipt.DiscountValidation")
        );
        return;
      }
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.batchStock;
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
      if (this.isEditModeOn) {
        this.isAddButtonEnable = true;
      }
    } else {
      this.batchStock.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.batchStock);
    }
    this.isSameBatch = false;
    this.formGroup.controls["expiryDate"].enable();
    this.formGroup.controls["batchMrp"].setErrors({ required: true });
    this.formGroup.controls["expiryDate"].setErrors({ required: true });
    this.batchStock.expiryDateShow = month + "/" + year;
    this.goodsReceiptService.batchInfoDetails.next(this.batchStock);
    this.batchTableComponent.refresh();
    this.batchStock = new ItemBatchInfoModel();
    this.submitted = false;
    this.formGroup.controls["batchNumber"].enable();
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
    if (this.allItem.taxAmtValue === 0) {
      this.allItem.taxAmtValue = 0;
    } else {
      this.allItem.taxAmtValue = this.allItem.taxAmtValue;
    }
    // this.allItem.taxAmtValue = 0;
  }

  onClearClick() {
    this.formGroup.reset();
    this.batchStock = new ItemBatchInfoModel();
    //this.click = false;
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onRateValueChange(event) {
    this.batchStock.batchRate = event.value;
    this.allItem.purchaseAmount = Number(
      Number(this.batchStock.batchQuantity) * Number(event.value)
    ).toFixed(3);
    this.allItem.taxAmtValue =
      (this.allItem.purchaseAmount * this.allItem.taxAmount) / 100;
    this.allItem.taxAmtValue = Number(
      Number(this.allItem.taxAmtValue).toFixed(3)
    );
    this.allItem.displayNetAmount = (
      Number(this.allItem.purchaseAmount) + Number(this.allItem.taxAmtValue)
    ).toFixed(3);
    if (this.batchStock.discountPer) {
      if (this.batchStock.discountPerTwo) {
        this.batchStock.discountAmount = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPer)) /
            100
        ).toFixed(3);
        this.batchStock.discountAmountTwo = Number(
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount)) *
            Number(this.batchStock.discountPerTwo)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount) -
            Number(this.batchStock.discountAmountTwo)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) -
          Number(this.batchStock.discountAmountTwo) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      } else {
        this.batchStock.discountAmount = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPer)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      }
    } else {
      if (this.batchStock.discountPerTwo) {
        this.batchStock.discountAmountTwo = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPerTwo)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmountTwo)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmountTwo) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      } else {
        this.allItem.taxAmtValue =
          (this.allItem.purchaseAmount * this.allItem.taxAmount) / 100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) + Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      }
    }
  }

  onTextValueChange(field) {
    this.batchStock[field.text] = field.value;
    if (field.text === "batchMrp") {
      if (
        this.allItem.purchaseAmount != null ||
        this.allItem.purchaseAmount != ""
      ) {
        this.formGroup.controls["discountPer"].enable();
        this.formGroup.controls["discountAmount"].enable();
        this.formGroup.controls["discountPerTwo"].enable();
        this.formGroup.controls["discountAmountTwo"].enable();
      } else {
        this.formGroup.controls["discountPer"].disable();
        this.formGroup.controls["discountAmount"].disable();
        this.formGroup.controls["discountPerTwo"].disable();
        this.formGroup.controls["discountAmountTwo"].disable();
      }
    }
    if (field.text === "batchRate") {
      if (this.batchStock.batchRate) {
        this.allItem.purchaseAmount = Number(
          Number(this.batchStock.batchQuantity) *
            Number(this.batchStock.batchRate)
        ).toFixed(3);
      }
      if (this.batchStock.discountPer) {
        if (this.batchStock.discountPerTwo) {
          this.batchStock.discountAmount = Number(
            (Number(this.allItem.purchaseAmount) *
              Number(this.batchStock.discountPer)) /
              100
          ).toFixed(3);
          this.batchStock.discountAmountTwo = Number(
            ((Number(this.allItem.purchaseAmount) -
              Number(this.batchStock.discountAmount)) *
              Number(this.batchStock.discountPerTwo)) /
              100
          ).toFixed(3);
          this.allItem.taxAmtValue =
            ((Number(this.allItem.purchaseAmount) -
              Number(this.batchStock.discountAmount) -
              Number(this.batchStock.discountAmountTwo)) *
              Number(this.allItem.taxAmount)) /
            100;
          this.allItem.taxAmtValue = Number(
            Number(this.allItem.taxAmtValue).toFixed(3)
          );
          this.allItem.displayNetAmount = (
            Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount) -
            Number(this.batchStock.discountAmountTwo) +
            Number(this.allItem.taxAmtValue)
          ).toFixed(3);
        } else {
          this.batchStock.discountAmount = Number(
            (Number(this.allItem.purchaseAmount) *
              Number(this.batchStock.discountPer)) /
              100
          ).toFixed(3);
          this.allItem.taxAmtValue =
            ((Number(this.allItem.purchaseAmount) -
              Number(this.batchStock.discountAmount)) *
              Number(this.allItem.taxAmount)) /
            100;
          this.allItem.taxAmtValue = Number(
            Number(this.allItem.taxAmtValue).toFixed(3)
          );
          this.allItem.displayNetAmount = (
            Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount) +
            Number(this.allItem.taxAmtValue)
          ).toFixed(3);
        }
      } else {
        if (this.batchStock.discountPerTwo) {
          this.batchStock.discountAmountTwo = Number(
            (Number(this.allItem.purchaseAmount) *
              Number(this.batchStock.discountPerTwo)) /
              100
          ).toFixed(3);
          this.allItem.taxAmtValue =
            ((Number(this.allItem.purchaseAmount) -
              Number(this.batchStock.discountAmountTwo)) *
              Number(this.allItem.taxAmount)) /
            100;
          this.allItem.taxAmtValue = Number(
            Number(this.allItem.taxAmtValue).toFixed(3)
          );
          this.allItem.displayNetAmount = (
            Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmountTwo) +
            Number(this.allItem.taxAmtValue)
          ).toFixed(3);
        } else {
          this.allItem.taxAmtValue =
            (this.allItem.purchaseAmount * this.allItem.taxAmount) / 100;
          this.allItem.taxAmtValue = Number(
            Number(this.allItem.taxAmtValue).toFixed(3)
          );
          this.allItem.displayNetAmount = (
            Number(this.allItem.purchaseAmount) +
            Number(this.allItem.taxAmtValue)
          ).toFixed(3);
        }
      }
    }
    if (field.text == "discountPer") {
      if (this.batchStock.discountPerTwo) {
        this.batchStock.discountAmount = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPer)) /
            100
        ).toFixed(3);
        this.batchStock.discountAmountTwo = Number(
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount)) *
            Number(this.batchStock.discountPerTwo)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount) -
            Number(this.batchStock.discountAmountTwo)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) -
          Number(this.batchStock.discountAmountTwo) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      } else {
        this.batchStock.discountAmount = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPer)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      }
    } else if (field.text == "discountAmount") {
      this.batchStock.discountPer = Number(
        (Number(this.batchStock.discountAmount) * 100) /
          Number(this.allItem.purchaseAmount)
      ).toFixed(3);
      this.allItem.taxAmtValue =
        ((Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount)) *
          Number(this.allItem.taxAmount)) /
        100;
      this.allItem.taxAmtValue = Number(
        Number(this.allItem.taxAmtValue).toFixed(3)
      );
      this.allItem.displayNetAmount = (
        Number(this.allItem.purchaseAmount) -
        Number(this.batchStock.discountAmount) +
        Number(this.allItem.taxAmtValue)
      ).toFixed(3);
    } else if (field.text == "discountPerTwo") {
      if (this.batchStock.discountAmount) {
        this.batchStock.discountAmountTwo = Number(
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount)) *
            Number(this.batchStock.discountPerTwo)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount) -
            Number(this.batchStock.discountAmountTwo)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) -
          Number(this.batchStock.discountAmountTwo) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      } else {
        this.batchStock.discountAmountTwo = Number(
          (Number(this.allItem.purchaseAmount) *
            Number(this.batchStock.discountPerTwo)) /
            100
        ).toFixed(3);
        this.allItem.taxAmtValue =
          ((Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmountTwo)) *
            Number(this.allItem.taxAmount)) /
          100;
        this.allItem.taxAmtValue = Number(
          Number(this.allItem.taxAmtValue).toFixed(3)
        );
        this.allItem.displayNetAmount = (
          Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmountTwo) +
          Number(this.allItem.taxAmtValue)
        ).toFixed(3);
      }
    } else if (field.text == "discountAmountTwo") {
      this.batchStock.discountPerTwo = Number(
        (Number(this.batchStock.discountAmountTwo) * 100) /
          (Number(this.allItem.purchaseAmount) -
            Number(this.batchStock.discountAmount))
      ).toFixed(3);
      this.allItem.taxAmtValue =
        ((Number(this.allItem.purchaseAmount) -
          Number(this.batchStock.discountAmount) -
          Number(this.batchStock.discountAmountTwo)) *
          Number(this.allItem.taxAmount)) /
        100;
      this.allItem.taxAmtValue = Number(
        Number(this.allItem.taxAmtValue).toFixed(3)
      );
      this.allItem.displayNetAmount = (
        Number(this.allItem.purchaseAmount) -
        Number(this.batchStock.discountAmount) -
        Number(this.batchStock.discountAmountTwo) +
        Number(this.allItem.taxAmtValue)
      ).toFixed(3);
    }
    this.batchData.emit({ batchStock: this.batchStock, text: field.text });
  }

  onTextValueChangeBatch(event) {
    if (event.value) {
      this.sharedservice
        .getStockBatch(
          "storeId eq " +
            this.itemcheck.storeId +
            " and facilityId eq " +
            this.itemcheck.facilityId +
            " and itemId eq " +
            this.allItem.itemId +
            " and batchNumber eq '" +
            event.value +
            "'",
          "*",
          false
        )
        .then((response) => {
          if (response.value[0]) {
            this.batchStock.expiryDate = response.value[0].expiryDate;
            this.batchStock.batchMrp = response.value[0].mrp;
            this.isSameBatch = true;
            this.formGroup.controls["expiryDate"].disable();
            this.formGroup.get("batchMrp").setErrors(null);
            this.formGroup.get("batchMrp").setValidators(null);
            this.formGroup.get("expiryDate").setErrors(null);
            this.formGroup.get("expiryDate").setValidators(null);
            this.formGroup.controls["discountPer"].enable();
            this.formGroup.controls["discountAmount"].enable();
            this.formGroup.controls["discountPerTwo"].enable();
            this.formGroup.controls["discountAmountTwo"].enable();
            this.formGroup.updateValueAndValidity();
          }
        });
      this.batchStock.batchNumber = event.value;
    }
  }

  onDateChange(datevalue) {
    this.batchStock.expiryDate = datevalue;

    if (this.batchStock.expiryDate) {
      let expd = new Date(this.batchStock.expiryDate);
      let currentDate = new Date();
      this.expDate = new Date(
        expd.getFullYear(),
        expd.getMonth(),
        expd.getDate()
      );
      this.curDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      );
      if (this.expDate > this.curDate) {
      } else {
        this.formGroup.controls["expiryDate"].setErrors({ incorrect: true });
        return;
      }
    }
  }

  redirectToEdit(row) {
    const itemInfo = this.allItem.itemBatch.find(
      (x) => x.stockItemCode == row.stockItemCode
    );
    //this.batchDisabled = true;

    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    row.directEdit = this.edititemIndex;
    this.batchStock = row;
    this.IsEditMode = true;
    this.isAddButtonEnable = false;
  }

  deleteItem(row: ItemBatchInfoModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.batchTableComponent.refresh();
    this.goodsReceiptService.deltaxCalculate.next(row);
  }

  batchValidation(data) {
    this.formGroup.reset();
    if (data.batchTracked == false) {
      this.isItemBatchTracked = false;
      this.isDisabled = true;
      this.batchStock.batchNumber = "";
      this.formGroup.controls["expiryDate"].disable();
      this.formGroup.get("batchNumber").setErrors(null);
      this.formGroup.get("batchNumber").setValue({ value: "" });
      this.formGroup.get("batchNumber").setValidators(null);
      this.formGroup.get("expiryDate").setErrors(null);
      this.formGroup.get("expiryDate").setValidators(null);
      this.formGroup.updateValueAndValidity();
    } else {
      this.formGroup.controls["batchNumber"].setErrors({ required: true });
      this.formGroup.controls["expiryDate"].setErrors({ required: true });
      this.formGroup.updateValueAndValidity();
      this.isDisabled = false;
      this.isItemBatchTracked = true;
    }
  }

  onDiscountType(event) {
    if (event == "Amount" || event == "Percentage") {
      // this.formGroup.controls["discountAmount"].enable();
      this.formGroup.controls["discountAmount"].setErrors({ required: true });
      this.batchStock.discountType = event;
    } else {
      this.batchStock.discountAmount = "";
      // this.formGroup.controls["discountAmount"].disable();
      this.formGroup.controls["DiscountValue"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  setItem() {
    this.item = [];
    this.prepareDataSource();
    this.batchTableComponent.refresh();
  }
}
