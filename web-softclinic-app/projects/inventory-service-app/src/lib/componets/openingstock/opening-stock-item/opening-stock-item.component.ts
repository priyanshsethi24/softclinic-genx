import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import { OpeningstockService } from "../../../services/openingstock-service";
import {
  StockDetailsModel,
  stockItemInfo,
} from "../../../models/stockdetails-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";

@Component({
  selector: "invt-opening-stock-item",
  templateUrl: "./opening-stock-item.component.html",
  styleUrls: ["./opening-stock-item.component.css"],
})
export class OpeningStockItemComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @Input() item: stockItemInfo[];
  @Input() allitem: StockDetailsModel;
  additem: stockItemInfo = new stockItemInfo();
  @Input() tableListName: string = "Opening-Stock-Item-list";
  searchList: any = [];
  expDate: Date;
  curDate: Date;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  itemList: any;
  categoryData: any;
  submitted: boolean = false;
  itemData: any;
  uomData: any;

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;

  formGroup = new FormGroup({
    itemId: new FormControl(""), //Validators.required
    batchNumber: new FormControl("", Validators.required),
    expiryDate: new FormControl("", Validators.required),
    batchQuantity: new FormControl("", [
      Validators.maxLength(10),
      Validators.required,
      Validators.pattern("^[0-9]+$"),
    ]),
    batchRate: new FormControl("", Validators.required),
    mrp: new FormControl("", Validators.required),
    sellPrice: new FormControl("", Validators.required),
  });

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    public goodsReceiptService: GoodsReceiptService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public OpeningstockService: OpeningstockService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  get f() {
    return this.formGroup.controls;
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

                const itemname = this.itemData.find(
                  (x) => x.id == element.itemId
                );
                if (itemname) {
                  element.itemName = itemname.displayName;
                  element.itemCode = itemname.code;
                }
                const uom = this.uomData.find((x) => x.id == element.uomId);
                if (uom) {
                  element.uomName = uom.displayName;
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

  onTextValueChange(field) {
    this.additem[field.text] = field.value;
  }

  onDateChange(datevalue) {
    this.additem.expiryDate = datevalue;

    if (this.additem.expiryDate) {
      let expd = new Date(this.additem.expiryDate);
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

  redirectToEdit(row: stockItemInfo) {
    this.IsEditMode = true;
    this.additem = row;
    this.invName = row.itemName;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.item.forEach((s) => (s.iseditmode = false));
    this.item[this.edititemIndex].iseditmode = true;
  }

  deleteItem(row: stockItemInfo) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
    this.OpeningstockService.deleteItem.next(index);
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  ChangeNumber() {}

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
                resolve(this.itemList["body"]);
                return this.itemList["body"];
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
        this.sharedService.getItemsCategoryData("groups eq false", ""),
      ]).then(function (response: any) {
        current.itemList = response[0];
        current.categoryData = response[1].value;
        resolve();
      });
    });
  }

  onSearchSelection(event) {
    console.log(event);
    this.additem.itemId = event.item.itemId;
    this.additem.uomId = event.item.trackUomCode;
    if (event["item"]["itemId"]) {
      this.additem.itemId = event["item"]["itemId"];
      this.additem.itemCode = event["item"]["code"];
      this.additem.itemName = event["item"]["name"];
    } else {
      this.additem.itemId = event.item.itemId;
      this.additem.itemCode = event.item.code;
      this.additem.itemName = event.item.name;
    }
  }

  addOpeningStock(event) {
    if (!this.additem.itemId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("OpeningStock.ItemDetailEmpty")
      );
      return;
    }
    this.submitted = true;
    console.log(this.formGroup);
    if (this.formGroup.invalid) {
      return;
    }

    if (
      Number(Number(this.additem.mrp).toFixed(3)) <
      Number(Number(this.additem.batchRate).toFixed(3))
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.MRPValidation")
      );
      return;
    }

    if (
      Number(Number(this.additem.batchRate).toFixed(3)) <
        Number(Number(this.additem.batchRate).toFixed(3)) ||
      Number(Number(this.additem.batchRate).toFixed(3)) >
        Number(Number(this.additem.sellPrice).toFixed(3))
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.SellingPriceValidation")
      );
      return;
    }

    this.additem.amount =
      Number(this.additem.batchRate) * Number(this.additem.batchQuantity);
    this.additem.netRate = this.additem.batchRate;
    this.additem.remark = "";

    //this.additem.amount = Number(this.additem.consumptionQty) * Number(this.additem.rate);
    this.invName = "";
    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.additem;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.additem.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.additem.seqNo = this.directIndex;
      this.item.push(this.additem);
    }

    //this.stockConsumptionService.itemInfoDetails.next(this.item);
    this.tableComponent.refresh();
    this.invName = "";
    this.additem = new stockItemInfo();
    this.submitted = false;
  }

  getItem(): stockItemInfo[] {
    return this.item;
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }
}
