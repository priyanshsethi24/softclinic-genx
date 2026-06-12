import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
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
  StockTransferModel,
} from "../../../models/stock-transfer-model";
import { SharedService } from "../../../services/shared.service";
import { StockTransferService } from "../../../services/stocktransfer-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "invt-stock-transfer-item-list",
  templateUrl: "./stock-transfer-item-list.component.html",
  styleUrls: ["./stock-transfer-item-list.component.css"],
})
export class StockTransferItemListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("loadmodalContent", { static: true })
  public modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Stock-Transfer-Item-list";
  @Input() item: ItemDetailModel[];
  @Input() allitem: StockTransferModel;

  itemInfo: ItemDetailModel = new ItemDetailModel();
  uomData: any;
  adjustmentData: any;

  batchData: any;
  batches: any = [];
  invName: string;
  submitted: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  itemList: CommonDropdownModel[] = [];

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;
  editItemData: any;
  showAvailableCol: boolean = true;

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required),
    itemName: new FormControl(""),
    batchId: new FormControl("", Validators.required),
    transferQty: new FormControl("", Validators.required),
    reason: new FormControl("", Validators.required),
  });
  modalReference: NgbModalRef;

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public stockTransferService: StockTransferService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    //this.showAvailableCol = false;
    this.tableComponent.refresh();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          var items = this.item.map((x) => x.itemId);
          var alluoms = this.item.map((x) => x.uomId);

          if (alluoms.length > 0) {
            this.BindMasterData(alluoms, items).then(() => {
              this.item.forEach((element) => {
                var month = new Date(element.expiryDate).toLocaleString(
                  "en-us",
                  { month: "short" }
                );
                var year = new Date(element.expiryDate)
                  .getFullYear()
                  .toString();
                if (year == "NaN") {
                  element.expiryDateShow = "";
                } else {
                  element.expiryDateShow = month + "/" + year;
                }

                const uom = this.uomData.find((x) => x.id == element.uomId);
                if (uom) {
                  element.uomName = uom.displayName;
                }
                const itemname = this.editItemData.find(
                  (x) => x.id == element.itemId
                );
                if (itemname) {
                  element.itemName = itemname.displayName;
                  element.itemCode = itemname.code;
                }
              });
            });
          }
          resolve(this.item);
        })
    );
  }

  private BindMasterData(alluoms, items): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + alluoms + ")",
          "id,name,displayName",
          true
        ),
        this.sharedService.getItemsData(
          "id in (" + items + ")",
          "id,displayName,name,code"
        ),
      ]).then(function (response: any) {
        current.uomData = response[0].value;
        current.editItemData = response[1].value;
        resolve();
      });
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onBatchChange(event) {
    this.itemInfo.batchId = event;
  }

  onItemChange(event) {
    this.itemInfo.itemId = event.item.id;
    this.batchData = [];
    this.itemInfo.transferQty = 0;
    if (event["item"]["id"]) {
      this.itemInfo.itemId = event["item"]["id"];
      this.itemInfo.itemCode = event["item"]["code"];
      this.itemInfo.itemName = event["item"]["name"];
    } else {
      //this.itemInfo.itemId = event.item.inventoryId;
      //this.itemInfo.itemName = event.item.name;
    }

    this.sharedService
      .getClostingStock(
        "storeId eq " +
          this.allitem.sourceStore +
          " and facilityId eq " +
          this.allitem.facilityId +
          " and itemId eq " +
          event.item.id,
        "*",
        false
      )
      .then((response: any) => {
        if (response.value.length > 0) {
          this.batchData = [];
          response.value.forEach((element) => {
            var batch: any = [];
            batch.id = element.batchItemInfoId;
            batch.name = element.batchNumber;
            batch.displayName = element.batchNumber;
            batch.closingStock = element.closingstockQuantity;
            batch.batchRate = element.rate;
            batch.expiryDate = element.expiryDate;
            batch.prNetRate = element.netRate;
            batch.sellPrice = element.sellPrice;
            batch.taxAmount = element.taxAmount;
            batch.mrp = element.mrp;
            batch.netRate = element.netRate;
            batch.uomId = element.uom;
            batch.itemId = element.itemId;
            batch.combineNameExp =
              batch.id + "," + batch.name + "," + batch.expiryDate;
            this.batches.push(batch);
            this.batchData.push(batch);
          });
        }
      });
  }

  onBatchSelect(id) {
    const temp = id.split(",");
    this.itemInfo.combineNameExp = id;
    this.itemInfo.batchId = temp[0];
    this.itemInfo.batchNumber = temp[1];
    this.itemInfo.expiryDate = temp[2];
    var batchqty = this.batchData.find(
      (x) =>
        x.expiryDate === this.itemInfo.expiryDate &&
        x.name === this.itemInfo.batchNumber
    );
    if (batchqty != undefined) {
      this.itemInfo.transferQty = batchqty.closingStock;
      this.itemInfo.uomId = batchqty.uomId;
      this.itemInfo.batchNumber = batchqty.name;
      this.itemInfo.batchId = batchqty.id;
      /*const uom = this.uomData.find(x => x.id == batchqty.uomId);
      if(uom) {
        this.itemInfo.uomName = uom.displayName;
      }*/
      this.itemInfo.availableQty = batchqty.closingStock;
      this.itemInfo.expiryDate = batchqty.expiryDate;

      this.itemInfo.adjustmentAmount =
        Number(this.itemInfo.transferQty) * Number(batchqty.batchRate);
      this.itemInfo.rate = batchqty.batchRate;
      this.itemInfo.sellPrice = batchqty.sellPrice;
      this.itemInfo.netRate = batchqty.netRate;
      this.itemInfo.mrp = batchqty.mrp;
    }
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  onTextValueChange(field) {
    this.itemInfo[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.itemInfo[field.text] = field.value;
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
  ];

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
              term = term.toLowerCase();
              if (!this.allitem.sourceStore || !this.allitem.facilityId) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "StockAdjustment.AnyItemCategory"
                  )
                );
                return;
              }
              this.BindMasterSearchData(term).then(() => {
                resolve(this.itemList);
                return this.itemList;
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
        this.sharedService.getItemNameSearch(
          this.allitem.facilityId,
          this.allitem.sourceStore,
          term
        ),
      ]).then(function (response: any) {
        current.itemList = response[0].body;
        resolve();
      });
    });
  }

  redirectToEdit(row) {
    console.log(this.batchData);
    this.batchData = this.batches.filter((x) => x.itemId == row.itemId);
    console.log(this.batchData);
    this.IsEditMode = true;
    this.itemInfo = row;
    this.invName = row.itemName;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.item.forEach((s) => (s.iseditmode = false));
    this.item[this.edititemIndex].iseditmode = true;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addNewItem();
  }

  addNewItem() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    // if (
    //   this.allitem.adjustmentType == "STOCKOUT" &&
    //   Number(this.itemInfo.adjustmentQty) >= Number(this.itemInfo.availableQty)
    // ) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("StockAdjustment.BatchQuantityCheck")
    //   );
    //   return;
    // }
    if (
      this.allitem.stockTransferType == "REQUESTSTOCKTRANSFER" &&
      Number(this.itemInfo.transferQty) > Number(this.itemInfo.requestedQty)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockAdjustment.BatchQuantityCheck")
      );
      return;
    }

    if (
      Number(this.itemInfo.transferQty) === 0 ||
      Number(this.itemInfo.transferQty) > Number(this.itemInfo.availableQty)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockAdjustment.BatchQuantityCheck")
      );
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.itemInfo;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.itemInfo.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.itemInfo);
    }
    this.stockTransferService.itemInfoDetails.next(this.itemInfo);
    this.tableComponent.refresh();
    this.itemInfo = new ItemDetailModel();
    this.invName = "";
    this.submitted = false;
  }

  loadRequest(event) {
    if (
      this.allitem.sourceStore == undefined ||
      this.allitem.sourceStore == null
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockConsumption.StoreValidation")
      );
      return;
    }

    if (
      this.allitem.facilityId == undefined ||
      this.allitem.facilityId == null
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockConsumption.FacilityValidation")
      );
      return;
    }

    if (
      this.allitem.destinationStore == undefined ||
      this.allitem.destinationStore == null
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "StockConsumption.DestStoreValidation"
        )
      );
      return;
    }

    // this.isAddButtonDisabled = true;
    this.allitem.stockTransferType = "REQUESTSTOCKTRANSFER";
    this.formGroup.controls["reason"].setValidators(null);
    this.formGroup.controls["reason"].setErrors(null);
    this.formGroup.controls["itemId"].disable();
    this.formGroup.updateValueAndValidity();
    this.openModal();
  }

  openModal() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose(row) {
    this.modalReference.close();
    this.updatePOTable(row);
  }

  updatePOTable(services: any[]) {
    console.log(this.item);
    console.log(services);
    if (services.length > 0) {
      services.forEach((element) => {
        let item = new ItemDetailModel();
        item.itemId = element.itemId;
        item.itemName = element.itemName;
        item.itemCode = element.itemCode;
        item.uomId = element.uomId;
        item.uomName = element.uomName;
        item.requestedQty = element.transferApprovedQty;
        this.batchData = [];
        element.batchDetails.forEach((element) => {
          var batch: any = [];
          batch.id = element.batchItemInfoId;
          batch.itemId = element.itemId;
          batch.name = element.batchNumber;
          batch.displayName = element.batchNumber;
          batch.closingStock = element.closingstockQuantity;
          batch.batchRate = element.rate;
          batch.expiryDate = element.expiryDate;
          batch.prNetRate = element.netRate;
          batch.sellPrice = element.sellPrice;
          batch.taxAmount = element.taxAmount;
          batch.mrp = element.mrp;
          batch.netRate = element.netRate;
          batch.uomId = element.uom;
          batch.itemId = element.itemId;
          batch.combineNameExp =
            batch.id + "," + batch.name + "," + batch.expiryDate;
          this.batches.push(batch);
          this.batchData.push(batch);
        });
        const getNearestExpiryBatch = (batches) => {
          return batches.reduce((nearestBatch, currentBatch) => {
            // Convert expiryDate to Date objects for comparison
            const currentExpiryDate = new Date(currentBatch.expiryDate);
            const nearestExpiryDate = new Date(nearestBatch.expiryDate);

            // If current batch's expiry date is closer than the nearest batch's expiry date, update nearest batch
            return currentExpiryDate < nearestExpiryDate
              ? currentBatch
              : nearestBatch;
          });
        };

        const nearestBatch = getNearestExpiryBatch(this.batchData);
        console.log(nearestBatch);
        if (nearestBatch != null) {
          item.transferQty =
            Number(element.transferApprovedQty) <=
            Number(nearestBatch.closingStock)
              ? element.transferApprovedQty
              : nearestBatch.closingStock;
          item.uomId = nearestBatch.uomId;
          item.batchNumber = nearestBatch.name;
          item.batchId = nearestBatch.id;

          item.availableQty = nearestBatch.closingStock;
          item.expiryDate = nearestBatch.expiryDate;

          item.rate = nearestBatch.batchRate;
          item.sellPrice = nearestBatch.sellPrice;
          item.netRate = nearestBatch.netRate;
          item.mrp = nearestBatch.mrp;
          item.adjustmentAmount = Number(item.transferQty) * Number(item.rate);
        }
        this.item.push(item);
      });
    }
    this.tableComponent.refresh();
  }
}
