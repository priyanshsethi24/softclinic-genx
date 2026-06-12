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
  StockConsumptionModel,
} from "../../../models/stock-consumption-model";
import { SharedService } from "../../../services/shared.service";
import { StockConsumptionService } from "../../../services/stockconsumption-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "invt-stock-consumption-item",
  templateUrl: "./stock-consumption-item.component.html",
  styleUrls: ["./stock-consumption-item.component.css"],
})
export class StockConsumptionItemComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("loadmodalContent", { static: true })
  public modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Stock-Consumption-Item-list";
  @Input() item: ItemDetailModel[];
  @Input() allitem: StockConsumptionModel;
  additem: ItemDetailModel = new ItemDetailModel();

  batchData: any;

  submitted = false;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  searchList: any = [];

  uomData: any = [];
  itemData: any = [];
  storeData: any = [];

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;
  isLoadButtonDisabled: boolean = false;
  isAddButtonDisabled: boolean = false;

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required), //Validators.required
    batchId: new FormControl("", Validators.required),
    consumptionQty: new FormControl("", Validators.required),
    reason: new FormControl("", Validators.required),
  });
  modalReference: NgbModalRef;
  batches: any = [];

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public stockConsumptionService: StockConsumptionService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  public prepareDataSource() {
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
                const itemname = this.itemData.find(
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

  private BindMasterData(uomids, itemsId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getItemsData(
          "id in (" + itemsId + ")",
          "id,displayName,name,code"
        ),
        this.sharedService.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + uomids + ")",
          "id,name,displayName",
          true
        ),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        resolve();
      });
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onTextValueChange(field) {
    this.additem[field.text] = field.value;
  }

  onBatchSelect(id) {
    this.additem.batchId = id;
    var batchqty = this.batchData.find((x) => x.id === id);
    if (batchqty != undefined) {
      this.additem.consumptionQty = batchqty.closingStock;
      this.additem.uomId = batchqty.uomId;
      this.additem.batchNumber = batchqty.name;
      this.additem.batchId = batchqty.id;

      this.additem.availableQty = batchqty.closingStock;
      this.additem.expiryDate = batchqty.expiryDate;

      this.additem.rate = batchqty.batchRate;
      this.additem.sellPrice = batchqty.sellPrice;
      this.additem.netRate = batchqty.netRate;
      this.additem.mrp = batchqty.mrp;
      this.additem.wtavgCost = batchqty.wtavgCost;
    }
  }

  redirectToEdit(row: ItemDetailModel) {
    console.log(this.batchData);
    this.batchData = this.batches.filter((x) => x.itemId == row.itemId);
    console.log(this.batchData);
    this.IsEditMode = true;
    this.additem = row;
    this.invName = row.itemName;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.item.forEach((s) => (s.iseditmode = false));
    this.item[this.edititemIndex].iseditmode = true;
  }

  addConsumptionItem(event) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (
      this.allitem.consumptionType == "REQUEST" &&
      Number(this.additem.consumptionQty) > Number(this.additem.requestedQty)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockAdjustment.BatchQuantityCheck")
      );
      return;
    }

    if (
      Number(this.additem.consumptionQty) > Number(this.additem.availableQty)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockAdjustment.BatchQuantityCheck")
      );
      return;
    }

    /*var itemValue = this.allitem.consumptionItemDetail.find((x) => x.itemId === this.additem.itemId);
    if(itemValue != undefined) {
      this.additem.uomId = itemValue.uomId;
    }*/

    /*var checkSamebatch = this.item.filter((x) => x.batchId === this.additem.batchId);
    if(checkSamebatch.length > 0) {
      var chkQty = 0;
      checkSamebatch.forEach(element => {
        chkQty = chkQty + Number(element.consumptionQty);
      })
      if ((Number(this.additem.consumptionQty) + Number(chkQty)) > Number(this.additem.currentStock)) {
        this.formValidationService.showFailerToast(this.translationService.translate("StockAdjustment.BatchQuantityCheck"));
        return;
      }
    }*/

    this.additem.amount =
      Number(this.additem.consumptionQty) * Number(this.additem.rate);

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.additem;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.additem.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.additem);
    }

    //this.stockConsumptionService.itemInfoDetails.next(this.item);
    this.tableComponent.refresh();
    this.invName = "";
    this.additem = new ItemDetailModel();
    this.submitted = false;
  }

  onTextAreaValueChange(field) {
    this.additem[field.text] = field.value;
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  filtersearch = (text$: Observable<string>) =>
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
              this.BindMasterAllSearchData(
                this.allitem.facilityId,
                this.allitem.storeId,
                term
              ).then(() => {
                resolve(this.searchList);
                return this.searchList;
              });
            })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterAllSearchData(facilityId, storeId, term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        //this.sharedService.getStockSearch(term)
        this.sharedService.getItemNameSearch(facilityId, storeId, term),
      ]).then(function (response: any) {
        current.searchList = response[0].body;
        resolve();
      });
    });
  }

  onSearchSelection(event) {
    this.isLoadButtonDisabled = true;
    this.additem.itemId = event.item.id;
    if (event["item"]["id"]) {
      this.additem.itemId = event["item"]["id"];
      this.additem.itemCode = event["item"]["code"];
      this.additem.itemName = event["item"]["name"];
    } else {
      this.additem.itemId = event.item.inventoryId;
      this.additem.itemCode = event.item.code;
      this.additem.itemName = event.item.name;
    }
    /*this.sharedService.getItemTax(this.allitem.facilityId, this.additem.itemId, 'PURCHASE', event.item.itemCategoryCode).then((response) => {
      this.additem.taxId = response.body[0].taxComponentId;
      this.additem.taxPercentage = response.body[0].standardTaxValue;
    });*/
    this.additem.taxId = "00000000-0000-0000-0000-000000000000";
    this.additem.taxPercentage = "0";

    this.sharedService
      .getClostingStock(
        "storeId eq " +
          this.allitem.storeId +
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
            batch.wtavgCost = element.wtavgCost;
            this.batchData.push(batch);
          });
        }
      });
  }

  getItem(): ItemDetailModel[] {
    return this.item;
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  ChangeNumber() {}

  deleteItem(row: ItemDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
    this.stockConsumptionService.deletePurchaseItem.next(index);
  }

  loadRequest(event) {
    if (this.allitem.storeId == undefined || this.allitem.storeId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockConsumption.StoreValidation")
      );
      return;
    }

    if (
      this.allitem.departmentId == undefined ||
      this.allitem.departmentId == null
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockConsumption.DeptValidation")
      );
      return;
    }

    this.isAddButtonDisabled = true;
    this.allitem.consumptionType = "REQUEST";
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
        item.requestedQty = element.consumptionApprovedQty;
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
          batch.wtavgCost = element.wtavgCost;
          this.batchData.push(batch);
          this.batches.push(batch);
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
          item.consumptionQty =
            Number(element.consumptionApprovedQty) <=
            Number(nearestBatch.closingStock)
              ? element.consumptionApprovedQty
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
          item.wtavgCost = nearestBatch.wtavgCost;
          item.amount = Number(item.consumptionQty) * Number(item.rate);
        }
        this.item.push(item);
      });
    }
    this.tableComponent.refresh();
  }
}
