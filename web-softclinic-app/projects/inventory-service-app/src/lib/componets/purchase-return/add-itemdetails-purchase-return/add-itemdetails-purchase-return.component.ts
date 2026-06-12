import { Component, Input, OnInit, ViewChild, TemplateRef } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { GoodReceiptModel } from "../../../models/goods-receipt-model";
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
  PurchaseReturnItemDetailsModel,
  PurchaseReturnModel,
} from "../../../models/purchase-return-model";
import { SharedService } from "../../../services/shared.service";
import { PurchaseReturnService } from "../../../services/purchase-return-service";

@Component({
  selector: "invt-add-itemdetails-purchase-return",
  templateUrl: "./add-itemdetails-purchase-return.component.html",
  styleUrls: ["./add-itemdetails-purchase-return.component.css"],
})
export class AddItemdetailsPurchaseReturnComponent implements OnInit {
  @Input()
  tableListName: string = "Add-ItemDetails-Purchase-Return-list";
  @Input() item: PurchaseReturnItemDetailsModel[];
  @Input() allitem: GoodReceiptModel;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  additem: PurchaseReturnItemDetailsModel =
    new PurchaseReturnItemDetailsModel();
  modalReference: NgbModalRef;
  items: any;

  uomData: any = [];
  itemData: any = [];
  storeData: any = [];
  searchList: any = [];
  batchData: any;

  submitted = false;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  grnId: string;

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required), //Validators.required
    batchId: new FormControl("", Validators.required),
    prReturnQuantity: new FormControl("", Validators.required),
  });

  constructor(
    public sharedservice: SharedService,
    private formValidationService: FormValidationService,
    private purchaseReturnService: PurchaseReturnService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute,
    public commonmethod: CommonMethod
  ) { }

  ngOnInit(): void {
    console.log("ItemData", this.item)
    if (!this.item) {
      this.item = [];
    }
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.grnId = id;
      }
    });
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Delete",
      click: (row: any) => {
        this.redirectToDelete(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          var items = this.item.map((x) => x.itemId);
          var alluoms = this.item.map((x) => x.uomId);
          var stores = this.item.map((x) => x.storeId);
          if (items.length > 0) {
            this.BindMasterData(items, alluoms).then(() => {
              this.item.forEach((element) => {
                const uom = this.uomData.find((x) => x.id == element.uomId);
                if (uom) {
                  element.uomName = uom.displayName;
                }

                const itemInfo = this.itemData.find(
                  (x) => x.id == element.itemId
                );
                if (itemInfo) {
                  element.itemName = itemInfo.displayName;
                }

                const store = this.storeData.find(
                  (x) => x.id == element.storeId
                );
                if (store) {
                  element.storeName = store.displayName;
                }
              });
            });
          }
          resolve(this.item);
        })
    );
  }
  private BindMasterData(itemsId, uomids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getItemsData(
          "id in (" + itemsId + ")",
          "id,displayName,name,code"
        ),
        this.sharedservice.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + uomids + ")",
          "id,name,displayName",
          true
        ),
        this.sharedservice.getStoreMaster("", ""),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        current.storeData = response[2].value;
        resolve();
      });
    });
  }

  onTextValueChange(field) {
    this.additem[field.text] = field.value;
  }

  onBatchSelect(id) {
    this.additem.batchId = id;
    var batchqty = this.batchData.find((x) => x.id === id);
    if (batchqty != undefined) {
      this.additem.prReturnQuantity = batchqty.closingStock;
    }
  }

  addReturnItem(event) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    var batchqty = this.batchData.find((x) => x.id === this.additem.batchId);
    if (batchqty != undefined) {
      var currentBatchQuantity = batchqty.closingStock;
      this.additem.prReturnRate = batchqty.batchRate;
      this.additem.batchNumber = batchqty.name;
      this.additem.expiryDate = batchqty.expiryDate;
      this.additem.prReturnRate = batchqty.batchRate;
      this.additem.prNetRate = batchqty.prNetRate;
      this.additem.taxAmount = batchqty.taxAmount;
      this.additem.currentStock = batchqty.closingStock;
      this.additem.previousPrQty = 0;
      this.additem.prReturnAmount =
        Number(batchqty.batchRate) * Number(this.additem.prReturnQuantity);
    }

    if (Number(this.additem.prReturnQuantity) > Number(currentBatchQuantity)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockAdjustment.BatchQuantityCheck")
      );
      return;
    }

    var itemValue = this.allitem.itemDetail.find(
      (x) => x.itemId === this.additem.itemId
    );
    if (itemValue != undefined) {
      this.additem.invoiceNo = this.allitem.invoiceNumber;
      this.additem.uomId = itemValue.uomId;
      this.additem.taxStructure = itemValue.taxStructure;
      this.additem.grnNumber = this.allitem.code;

      var findgrnqty = itemValue.itemBatch.find(
        (x) => x.id === this.additem.batchId
      );
      if (findgrnqty != undefined) {
        this.additem.grnQuantity = findgrnqty.batchQuantity;
      }
      if (this.additem.grnQuantity) {
        this.additem.balanceQty =
          Number(this.additem.grnQuantity) - Number(this.additem.previousPrQty);
      }
    }

    /*----------- Check if same item added ----- */
    var checkSamebatch = this.item.filter(
      (x) => x.batchId === this.additem.batchId
    );
    if (checkSamebatch.length > 0) {
      var chkQty = 0;
      checkSamebatch.forEach((element) => {
        chkQty = chkQty + Number(element.prReturnQuantity);
      });
      if (
        Number(this.additem.prReturnQuantity) + Number(chkQty) >
        Number(this.additem.currentStock)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "StockAdjustment.BatchQuantityCheck"
          )
        );
        return;
      }
    }
    this.additem.storeId = this.allitem.storeId;

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.additem;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.additem.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.additem);
    }

    this.purchaseReturnService.itemReturn.next(this.item);
    this.tableComponent.refresh();
    this.invName = "";
    this.additem = new PurchaseReturnItemDetailsModel();
    this.submitted = false;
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
            this.BindMasterAllSearchData(term).then(() => {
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

  private BindMasterAllSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getItemClosginBatch(this.grnId, term),
      ]).then(function (response: any) {
        current.searchList = response[0].body;
        resolve();
      });
    });
  }

  onSearchSelection(event) {
    this.additem.itemId = event.item.id;

    if (event["item"]["id"]) {
      this.additem.itemId = event["item"]["id"];
      this.additem.itemName = event["item"]["name"];
    } else {
      this.additem.itemId = event.item.inventoryId;
      this.additem.itemName = event.item.name;
    }

    this.sharedservice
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
            batch.taxAmount = element.taxAmount;
            this.batchData.push(batch);
          });
        }
      });
  }

  getItem(): PurchaseReturnItemDetailsModel[] {
    return this.item;
  }

  redirectToDelete(row) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  ChangeNumber() { }

  private isSaving = false;

  saveReturn(event) {
    if (this.item.length === 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      return;
    }
    
    if (this.isSaving) {
      return;
    }
    
    this.isSaving = true;
    const button = event.target;
    button.disabled = true;
    
    this.purchaseReturnService.saveReturn.next(event);
    
    // Re-enable after 3 seconds
    setTimeout(() => {
      this.isSaving = false;
      button.disabled = false;
    }, 3000);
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
    console.log('Selected GRN data:', event);

    if (event && event.length > 0) {
      event.forEach(selectedItem => {
        const newItem = new PurchaseReturnItemDetailsModel();
        newItem.itemId = selectedItem.itemId;
        newItem.itemName = selectedItem.itemName;
        newItem.batchId = selectedItem.itemBatch?.[0]?.id;
        newItem.batchNumber = selectedItem.batchNumber;
        newItem.prReturnQuantity = selectedItem.returnedQuantity;
        newItem.prReturnRate = selectedItem.rate;
        newItem.prReturnAmount = Number(selectedItem.returnedQuantity) * Number(selectedItem.rate);
        newItem.expiryDate = selectedItem.itemBatch?.[0]?.expiryDate;
        newItem.invoiceNo = selectedItem.invoiceNo;
        newItem.grnNumber = this.allitem?.code;
        newItem.uomId = selectedItem.uomId;
        newItem.storeId = this.allitem?.storeId;
        newItem.currentStock = selectedItem.returnableQuantity;
        newItem.grnQuantity = selectedItem.itemBatch?.[0]?.batchQuantity;
        newItem.previousPrQty = selectedItem.itemBatch?.[0]?.prQty || 0;
        newItem.balanceQty = newItem.grnQuantity - newItem.previousPrQty;
        newItem.taxAmount = selectedItem.itemBatch?.[0]?.taxAmount || 0;
        newItem.prNetRate = selectedItem.itemBatch?.[0]?.prNetRate || selectedItem.rate;
        newItem.directEdit = this.directIndex;
        this.directIndex = this.directIndex + 1;
        this.item.push(newItem);
      });

      this.purchaseReturnService.itemReturn.next(this.item);
      this.tableComponent.refresh();
    }
  }
}
