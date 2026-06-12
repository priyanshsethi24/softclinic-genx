import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, Subject, from, of } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import {
  inventoryItems,
  batchData,
  PharmacyPosModel,
} from "../../../models/pharmacy-pos-model";
import { PharmacyPosService } from "../../../services/pharmacypos-service";
import { SharedService } from "../../../services/shared.service";
import { DecimalPipe } from "@angular/common";
import { ToastrService } from "ngx-toastr";
@Component({
  selector: "pharmacy-search-item",
  templateUrl: "./search-item.component.html",
  styleUrls: ["./search-item.component.css"],
})
export class SearchItemComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  // @ViewChild("bacthDDL", { static: false })
  // public batchComponent: MatSelectComponent;
  @Input() item: inventoryItems[];
  @Input() posItem: PharmacyPosModel;
  @Input() serviceTax;
  @Input() taxid;
  @Input() dispensetype;
  @Input() isLineWiseDiscount: boolean = false;
  @Input() currentStore;
  @Input() currentfacility;
  @Input() disableField = false;
  @Output() allData = new EventEmitter<any>();
  @Input() DiscountData: any;
  discountData: any[] = [];
  usertenantid = this.common.getTokenValue("TenantId");
  @Input() tableListName: string = "Pharmacy-Pos-Search-Item-list";
  additem: inventoryItems = new inventoryItems();
  @Output() changesInOrder = new EventEmitter();
  @Output() setItemPaymentValue = new EventEmitter();
  @Output() setItemPayment = new EventEmitter();
  @Output() onAddButtonDisable = new EventEmitter<boolean>();

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required),
    batchId: new FormControl("", Validators.required),
    quantity: new FormControl("", Validators.required),
    DiscountMethodId: new FormControl("", null),
    DiscountMethodAmount: new FormControl("", null),
    itemClass: new FormControl("", null),
  });

  submitted = false;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  batchData: CommonDropdownModel[] = [];
  batchdata_sort: batchData[] = [];
  batchAll: any;
  searchList: CommonDropdownModel[] = [];
  invName: string;
  //drugclassName: string;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  amt: any;
  Discountmethod: CommonDropdownModel[] = [];
  taxData: any;
  isAddButtonDisable: boolean = false;

  constructor(
    public common: CommonMethod,
    public sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private PharmacyPosService: PharmacyPosService,
    private decimalPipe: DecimalPipe,
    public sharedService: SharedService,
    private _decimalPipe: DecimalPipe,
    private toastr: ToastrService
  ) { }

  private userPrefFacilityId: string = "";
  private userPrefStoreId: string = "";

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

  private checkItemStockStatus(itemId: string, itemName: string): void {
    if (!itemId) {
      return;
    }
    const facilityId = this.userPrefFacilityId || this.currentfacility || "";
    const storeId = this.currentStore || this.userPrefStoreId || "";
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
        const displayName = itemName || row.itemName || row.ItemName;
        if (type === "Stock is Minimum") {
          this.toastr.warning(
            `${displayName} is at or below minimum stock level (Qty: ${row.qty ?? row.Qty}, Min: ${row.minQty ?? row.MinQty}).`,
            "Low Stock"
          );
        }
      })
      .catch((error) => {
        console.error("[checkItemStockStatus] Error:", error);
      });
  }

  ngOnInit(): void {
    var filter = new Filter();
    // this.sharedService.getAllDiscountMaster(filter, '').then((res) => {
    //   var data = res.body;
    //   data.forEach((ele) => {
    //     if(ele.tenantId === this.usertenantid) {
    //       // this.isDiscountApplicable = true;
    //       this.discountData.push(ele);
    //     }
    //     this.posItem.discountData = this.discountData;
    //   });
    // });
    this.bindcompo();
    this.radioChange("InStock");
    this.loadUserPreference();

    this.sharedservice.getdiscounttypelist().then((response) => {
      this.Discountmethod = response;
      // this.additem.discountMethod = this.Discountmethod[0].id;
    });

    this.sharedService.gettaxs().then((response) => {
      this.taxData = response.body["value"];
    });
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

  bindcompo() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          this.item.forEach((element) => {
            var pamount = 0;
            for (let index = 0; index < this.item.length; index++) {
              const element = this.item[index];
              var month = new Date(element.expiryDate).toLocaleString("en-us", {
                month: "short",
              });
              var year = new Date(element.expiryDate).getFullYear().toString();
              element.expiryDateShow = month + "/" + year;
              0;
              pamount = pamount + element.amount;

              this.checkForExpiryBatch(element.expiryDate, true)
                ? (element.colorCode = "#ff8080")
                : (element.colorCode = null);
              this.setItemPayment.emit(pamount);
            }
          });
          // this.allData.emit(this.item);
          resolve(this.item);
        })
    );

    /*this.InvestigationTable.validateRow = ((row: OrderdetailModal) => {
      var existingType = this.InvestigationTable.dataSource.data.filter((x) => x.investigationId === row.investigationId);
      if(existingType.length > 1) {
        return 'Selected entry aleady added.';
      }
      return;
    });*/

    this.tableComponent ? this.tableComponent.refresh() : "";
    /*if(this.listTable.onRowDeleteClick) {
      this.changesInOrder.emit();
    }*/

    this.tableComponent.refresh();
  }

  refreshTable() {
    this.tableComponent.refresh();
    this.PharmacyPosService.calculateAmount.next(true);
  }

  async redirectToEdit(row: inventoryItems) {
    this.isAddButtonDisable = false;
    await this.sharedservice
      .getItemInfo(row.itemId, this.currentStore)
      .then((response: any) => {
        if (response.length > 0) {
          this.disableField = false;
          this.batchData = [];
          this.batchdata_sort = [];
          response.forEach((element) => {
            var batch = new CommonDropdownModel();
            batch.id = element.batchItemInfoId;
            batch.name = element.batchNumber;
            batch.displayName = element.batchNumber;
            var month = new Date(element.expiryDate).toLocaleString("en-us", {
              month: "short",
            });
            var year = new Date(element.expiryDate).getFullYear().toString();
            element.expiryDateShow = month + "/" + year;
            batch.displayName =
              element.batchNumber +
              "-" +
              element.expiryDateShow +
              " (" +
              element.closingstockQuantity +
              ")";
            var bdata = new batchData();
            bdata.id = element.batchItemInfoId;
            bdata.name = element.batchNumber;
            bdata.displayName =
              element.batchNumber +
              "-" +
              element.expiryDateShow +
              " (" +
              element.closingstockQuantity +
              ")";
            bdata.expiryDate = element.expiryDate;
            bdata.closingstockQuantity = element.closingstockQuantity;
            bdata.combineNameExp =
              bdata.id + "," + bdata.name + "," + bdata.expiryDate;
            this.batchData.push(batch);
            this.batchdata_sort.push(bdata);
          });
          this.batchAll = response;
          // this.batchComponent.setDataSource(this.batchdata_sort);
        } else {
          this.batchData = [];
          this.batchdata_sort = [];
          // this.batchComponent.setDataSource(this.batchdata_sort);
        }
      });

    this.checkForExpiryBatch(row.expiryDate, false)
      ? (this.isAddButtonDisable = true)
      : (this.isAddButtonDisable = false);
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.additem = row;
    this.invName = row.itemName;
    this.additem.itemName = row.itemName;
    this.IsEditMode = true;
    this.PharmacyPosService.calculateAmount.next(true);
  }

  async deleteItem(row: inventoryItems) {
    //this.footetDataLoad();
    this.tableComponent.refresh();
    var dsrno = 1;
    this.getData();
    this.tableComponent.dataSource.data.forEach((element) => {
      if (element.srNo > dsrno) {
        element.srNo = element.srNo - 1;
      }
    });

    let index = this.item.findIndex((x) => x == row);

    this.item.splice(index, 1);
    if (this.item.length === 0) {
      this.posItem.invoiceDiscount.discountAmount = 0;
      this.posItem.invoiceDiscount.discountValue = 0;
    }
    this.tableComponent.refresh();
    this.addButtonDisable(this.item);
    this.changesInOrder.emit();
    this.setItemPaymentValue.emit();
  }

  addButtonDisable(item: inventoryItems[]) {
    if (item.length > 0) {
      const found = item.find(
        (x) =>
          x.batchNumber == "" || this.checkForExpiryBatch(x.expiryDate, true)
      );
      if (found) {
        this.onAddButtonDisable.emit(true);
      } else {
        this.onAddButtonDisable.emit(false);
      }
    } else {
      this.onAddButtonDisable.emit(false);
    }
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }

  onTextValueChange(field) {
    if (field.text == "quantity") {
      this.additem.oldQuantity = this.additem.quantity;
    }
    this.additem[field.text] = field.value;
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.isAddButtonDisable = true;

    this.formGroup.markAllAsTouched();
    this.addNewItem();
  }

  addNewItem() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      this.isAddButtonDisable = false;
      return;
    }
    if (
      this.additem.discountMethod == "Percentage" &&
      this.additem.discountMethodValue > 100
    ) {
      this.isAddButtonDisable = false;
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "PharmacyRequisition.DiscountPercentage"
        )
      );
      return;
    }

    if (this.item.length === 0) {
      this.posItem.invoiceDiscount.discountAmount = 0;
      this.posItem.invoiceDiscount.discountValue = 0;
    }

    var found;
    if (this.additem.batchId != "") {
      if (Array.isArray(this.batchAll)) {
        found = this.batchAll.find(
          (x) =>
            x.batchNumber == this.additem.batchNumber &&
            x.expiryDate == this.additem.expiryDate
        );
      } else {
        found =
          this.batchAll.batchNumber == this.additem.batchNumber &&
            this.batchAll.expiryDate == this.additem.expiryDate
            ? this.batchAll
            : null;
      }
      var closingstockQuantity = found?.closingstockQuantity;
      this.additem.mrp = found?.mrp;
      this.additem.batchNumber = found?.batchNumber;
      this.additem.expiryDate = found?.expiryDate;
      this.additem.cost = found?.wtavgCost;
      this.additem.uom = found?.uom;
      //this.additem.id = found.id
      if (
        this.additem.discountMethod == "Amount" &&
        Number(this.additem.discountMethodValue) >
        this.additem.mrp * Number(this.additem.quantity)
      ) {
        if (this.IsEditMode && this.additem.oldQuantity) {
          this.additem.quantity = this.additem.oldQuantity;
        }
        this.isAddButtonDisable = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "PharmacyRequisition.DiscountValidation"
          )
        );
        return;
      }

      var tableData = this.tableComponent.dataSource.data;
      var tempdata = tableData.filter(
        (x) =>
          x.itemId == this.additem.itemId &&
          x.batchNumber == this.additem.batchNumber &&
          x.expiryDate == this.additem.expiryDate
      );
      if (this.IsEditMode) {
        let totalQty = 0;
        if (tempdata.length == 0) {
          closingstockQuantity = found?.closingstockQuantity;
        } else {
          tempdata.forEach((data) => {
            totalQty += Number(data.quantity);
          });
        }

        if (totalQty > closingstockQuantity) {
          this.additem.quantity = this.additem.oldQuantity;
          this.isAddButtonDisable = false;
          this.formValidationService.showFailerToast(
            "Quantity must be less then or equal to " + closingstockQuantity
          );
          return;
        }
      } else {
        tempdata.forEach((data) => {
          closingstockQuantity = closingstockQuantity - data.quantity;
        });
        if (tempdata.length == 0) {
          closingstockQuantity = found?.closingstockQuantity;
        }
      }
    }
    if (Number(this.additem.quantity) > closingstockQuantity) {
      this.isAddButtonDisable = false;
      if (closingstockQuantity == 0) {
        this.formValidationService.showFailerToast(
          "Cannot add item. The selected batch has 0 units available."
        );
        return;
      }

      this.formValidationService.showFailerToast(
        "Quantity must be less then or equal to " + closingstockQuantity
      );
      return;
    } else {
      this.sharedService
        .GetItemTenantMasterById(this.additem.itemId)
        .then((itemResponse: any) => {
          this.sharedService
            .getItemTax(
              this.currentfacility,
              this.additem.itemId,
              "SALES",
              itemResponse.itemuomaccount.itemCategoryCode
            )
            .then((response: any) => {
              if (response.body.length > 0) {
                if (
                  !this.additem.itemName ||
                  this.additem.itemName.trim() === ""
                ) {
                  this.additem.itemName = itemResponse.name;
                }
                this.additem.quantity = Number(this.additem.quantity);
                //this.additem.amount = this.additem.quantity * this.additem.mrp;
                this.additem.amount =
                  Math.round(this.additem.quantity * this.additem.mrp * 100) /
                  100;

                if (
                  this.additem.discountMethod == "Amount" &&
                  this.additem.discountMethodValue
                ) {
                  this.additem.discount = Number(
                    this.additem.discountMethodValue
                  );
                } else if (
                  this.additem.discountMethod == "Percentage" &&
                  this.additem.discountMethodValue
                ) {
                  var discount =
                    (this.additem.amount *
                      Number(this.additem.discountMethodValue)) /
                    100;
                  this.additem.discount = discount;
                } else {
                  this.additem.discount = 0;
                }
                // this.additem.amount =
                //   this.additem.amount - this.additem.discount;
                if (
                  response.body[0].standardTaxValue != undefined &&
                  response.body[0].standardTaxValue != 0
                ) {
                  var taxAmount =
                    ((this.additem.amount - Number(this.additem.discount)) *
                      100) /
                    (100 + Number(response.body[0].standardTaxValue));
                  // this.amt = this.decimalPipe.transform(taxAmount, "0.1-2");
                  this.additem.taxAmount =
                    this.additem.amount -
                    Number(this.additem.discount) -
                    Number(taxAmount);
                  this.additem.taxAmountDisplay = this.decimalPipe.transform(
                    this.additem.taxAmount,
                    "0.1-2"
                  );
                  if (response.body[0].taxComponentId) {
                    const txName = this.taxData.find(
                      (x) => x.id == response.body[0].taxComponentId
                    );
                    if (txName) {
                      this.additem.taxPercantage = Number(txName.taxPercentage);
                    }
                  } else {
                    this.additem.taxPercantage = Number(
                      response.body[0].standardTaxValue
                    );
                  }
                } else {
                  this.additem.taxAmount = 0;
                }

                this.additem.dispenseType = this.dispensetype;
                this.additem.taxId = this.taxid;
                this.additem.rate = this.additem.mrp;
                this.additem.taxableValue =
                  this.additem.amount -
                  Number(this.additem.discount) -
                  this.additem.taxAmount;
                this.additem.taxableValueDisplay = this.decimalPipe.transform(
                  this.additem.taxableValue,
                  "0.1-2"
                );
                this.additem.saleOn = this.additem.mrp;
                // this.PharmacyPosService.calculateAmount.next(true);
                if (this.IsEditMode) {
                  this.item[this.edititemIndex] = this.additem;
                  this.item[this.edititemIndex].iseditmode = false;
                } else {
                  this.item.push(this.additem);
                }

                this.tableComponent.refresh();
                const discounts = this.posItem?.invoiceDiscount;
                console.log("discount", discounts);

                if (
                  discounts &&
                  discounts?.discountAmount > 0 &&
                  discounts?.discountValue > 0 &&
                  discounts?.discountMethod != null &&
                  discounts?.discountType === "Header"
                ) {
                  this.addingHeaderDiscountToServices(
                    discounts.discountAmount,
                    discounts.discountValue,
                    discounts.discountMethod
                  );
                }
                this.IsEditMode = false;
                this.additem = new inventoryItems();
                this.batchData = [];
                // this.batchComponent.setDataSource(this.batchData);
                this.batchdata_sort = [];
                this.additem.itemName = "";
                this.invName = "";
                this.submitted = false;
                this.formGroup.markAsUntouched();
                this.formGroup.updateValueAndValidity();
                this.PharmacyPosService.calculateAmount.next(true);
              } else {
                this.isAddButtonDisable = false;
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.NotDefineTax")
                );
                return;
              }
            });
        });
    }
    this.addButtonDisable(this.item);
  }

  onBatchSelect(id) {
    const temp = id.split(",");
    this.additem.combineNameExp = id;
    this.additem.batchId = temp[0];
    this.additem.batchNumber = temp[1];
    this.additem.expiryDate = temp[2];
    this.checkForExpiryBatch(
      this.batchAll?.find(
        (x) => x.batchNumber == temp[1] && x.expiryDate == temp[2]
      )?.expiryDate,
      false
    )
      ? (this.isAddButtonDisable = true)
      : (this.isAddButtonDisable = false);
  }

  onDiscountMethodChange(id) {
    this.additem.discountMethod = id;
    this.additem.discountMethodValue = 0;
  }

  radioChange(val) {
    if (val === "InStock") {
      this.additem.searchType = "InStock";
    } else if (val === "All") {
      this.additem.searchType = "All";
    }
  }
  ItemClassOnItem() {
    this.sharedService
      .getItemClassByItemId(this.additem.itemId)
      .then((Drugclassresponse: any) => {
        // this.drugclassName = Drugclassresponse.name;
        this.additem.itemClass = Drugclassresponse?.name;
        console.log("itemclass set" + this.additem.itemClass);
      })
      .catch((error) => {
        console.error("Error fetching barcode data:", error);
      });
  }

  setBarcodeData(value: string) {
    if (value != null) {
      this.sharedservice
        .getByBarcode(value)
        .then((response: any) => {
          if (response != null) {
            const element = response;
            this.additem.itemId = element["itemId"];
            this.invName = element["name"];
            this.additem.itemName = response.name;
            var month = new Date(element.expiryDate).toLocaleString("en-us", {
              month: "short",
            });
            var year = new Date(element.expiryDate).getFullYear().toString();
            element.expiryDateShow = month + "/" + year;
            var bdata = new batchData();
            bdata.id = element.batchItemInfoId;
            bdata.name = element.batchNumber;
            bdata.displayName =
              element.batchNumber +
              "-" +
              element.expiryDateShow +
              " (" +
              element.closingstockQuantity +
              ")";
            bdata.expiryDate = element.expiryDate;
            bdata.closingstockQuantity = element.closingstockQuantity;
            bdata.combineNameExp =
              bdata.id + "," + bdata.name + "," + bdata.expiryDate;
            this.batchdata_sort = [];
            this.batchdata_sort.push(bdata);
            this.batchAll = response;
            // this.batchComponent.setDataSource(this.batchdata_sort);
            this.formGroup.controls["quantity"].setValue(1);
            this.additem.closingStockId = element.id;
            this.additem.storeId = element.storeId;
            this.additem.expiryDate = element.expiryDate;
            //this.additem.itemName = element.itemName;
            this.additem.quantity = this.formGroup.get("quantity")?.value;
            if (
              this.additem.itemId &&
              this.additem.itemId !== "" &&
              this.additem.itemId !== "00000000-0000-0000-0000-000000000000"
            ) {
              this.ItemClassOnItem();
            }
          }
        })
        .catch((error) => {
          console.error("Error fetching barcode data:", error);
        });
    }
  }

  isExpired(expiryDate: string): boolean {
    return new Date(expiryDate) < new Date();
  }

  onSearchSelection(event) {
    this.isAddButtonDisable = false;
    const item = event?.item;
    if (!item) {
      return;
    }

    const id = item.id ?? item.Id;
    const name = item.name ?? item.Name ?? item.displayName ?? item.DisplayName;
    if (id) {
      this.additem.itemId = id;
      this.additem.itemName = name;
    } else {
      this.additem.itemId = item.inventoryId;
      this.additem.itemName = item.name ?? item.Name;
    }

    this.checkItemStockStatus(this.additem.itemId, this.additem.itemName);

    this.sharedservice
      .getItemInfo(this.additem.itemId, this.currentStore)
      .then((response: any) => {
        if (response.length > 0) {
          this.batchData = [];
          this.batchdata_sort = [];
          response.forEach((element) => {
            var batch = new CommonDropdownModel();
            batch.id = element.batchItemInfoId;
            batch.name = element.batchNumber;
            var month = new Date(element.expiryDate).toLocaleString("en-us", {
              month: "short",
            });
            var year = new Date(element.expiryDate).getFullYear().toString();
            element.expiryDateShow = month + "/" + year;
            batch.displayName =
              element.batchNumber +
              "-" +
              element.expiryDateShow +
              " (" +
              element.closingstockQuantity +
              ")";
            var bdata = new batchData();
            bdata.id = element.batchItemInfoId;
            bdata.name = element.batchNumber;
            bdata.displayName =
              element.batchNumber +
              "-" +
              element.expiryDateShow +
              " (" +
              element.closingstockQuantity +
              ")";
            bdata.expiryDate = element.expiryDate;
            bdata.closingstockQuantity = element.closingstockQuantity;
            bdata.combineNameExp =
              bdata.id + "," + bdata.name + "," + bdata.expiryDate;
            this.batchData.push(batch);
            this.batchdata_sort.push(bdata);
            this.additem.closingStockId = element.id;
            this.additem.storeId = element.storeId;
            this.additem.expiryDate = element.expiryDate;

            if (
              this.additem.itemId &&
              this.additem.itemId !== "" &&
              this.additem.itemId !== "00000000-0000-0000-0000-000000000000"
            ) {
              this.ItemClassOnItem();
            }
          });
          // this.batchdata_sort.sort((a, b) => {
          //   return <any>new Date(a.expiryDate) - <any>new Date(b.expiryDate);
          // });
          this.batchdata_sort.sort((a, b) => {
            const dateA = new Date(a.expiryDate);
            const dateB = new Date(b.expiryDate);
            const currentDate = new Date();

            const isExpiredA = dateA < currentDate;
            const isExpiredB = dateB < currentDate;

            // If one is expired and other is not, expired goes last
            if (isExpiredA && !isExpiredB) return 1;
            if (!isExpiredA && isExpiredB) return -1;

            // If both are expired or both are not expired, sort by date (ascending)
            return <any>dateA - <any>dateB;
          });
          this.batchAll = response;
          this.batchdata_sort = this.batchdata_sort.map(item => {
            const isExpired = this.isExpired(item.expiryDate);
            return {
              ...item,
              // name: isExpired ? `${item.name} (Expired)` : item.name,
              // displayName: isExpired ? `${item.displayName} (Expired)` : item.displayName,
              cssClass: isExpired ? 'expired-option' : ''
            };
          });
          // this.batchComponent.setDataSource(this.batchdata_sort);
          if (this.batchdata_sort[0] && new Date(this.batchdata_sort[0].expiryDate) >= new Date()) {
            this.additem.combineNameExp = this.batchdata_sort[0]?.combineNameExp || null;
            this.formGroup.get('batchId').setValue(this.batchdata_sort[0]?.combineNameExp || null);
            this.onBatchSelect(this.batchdata_sort[0].combineNameExp || null);
          }

        } else {
          this.additem = new inventoryItems();
          this.batchData = [];
          this.additem.combineNameExp = '';
          this.batchdata_sort = [];
          this.formGroup.get('batchId').reset();
          // this.batchComponent.setDataSource([]);
          this.additem.itemName = "";
          this.invName = "";
          this.formValidationService.showFailerToast(
            this.translationService.translate("Pharmacy.NoItems")
          );
        }
      });
  }

  ChangeNumber() {
    console.log("ttttt");
    /*var sectionid = this.item.filterSearchData;
    if(sectionid != undefined) {
      this.itemNameDisplayData = this.item.filterSearchData;
    }*/
  }

  formatter(value: any) {
    if (value == null || typeof value !== "object") {
      return value;
    }

    const label =
      value.name ?? value.Name ?? value.displayName ?? value.DisplayName;
    return label != null && label !== "" ? label : value;
  }

  /** Map inventory basicinfo / API rows to what ngbTypeahead + templates expect (camelCase id/name). */
  private normalizeStockDropdownItems(raw: any): CommonDropdownModel[] {
    if (raw == null) {
      return [];
    }

    const arr = Array.isArray(raw)
      ? raw
      : Array.isArray(raw.value)
        ? raw.value
        : Array.isArray(raw.body)
          ? raw.body
          : Array.isArray(raw.items)
            ? raw.items
            : Array.isArray(raw.data)
              ? raw.data
              : [];
    return arr.map((x: any) => {
      const m = new CommonDropdownModel();
      const idVal = x.id ?? x.Id ?? x.inventoryId;
      m.id = idVal != null ? String(idVal) : "";
      m.name = String(
        x.name ?? x.Name ?? x.displayName ?? x.DisplayName ?? "",
      );
      m.displayName = String(
        x.displayName ?? x.DisplayName ?? x.name ?? x.Name ?? "",
      );
      return m;
    });
  }

  /**
   * Same as CPOE medication order: pharmacy getDrugfilter returns Name like
   * "Trade ( Generic 500 mg, ... )". Use inventory/stock display name as trade
   * and append the generic block from the matching drug row.
   */
  private medicationLabelWithGeneric(
    tradeName: string,
    drugFromPharmacy: any,
  ): string {
    const base = String(tradeName ?? "").trim();
    const pharmacyName = String(
      drugFromPharmacy?.name ?? drugFromPharmacy?.Name ?? "",
    ).trim();
    if (!pharmacyName) {
      return base;
    }
    const idx = pharmacyName.indexOf(" (");
    if (idx >= 0) {
      const genericSuffix = pharmacyName.slice(idx);
      return base ? base + genericSuffix : pharmacyName;
    }
    return base || pharmacyName;
  }

  /** After stock basicinfo, attach generic-in-brackets from getDrugWithChild match by inventory id. */
  private enrichStockListWithGenericLabels(
    items: CommonDropdownModel[],
    drugResults: any[],
  ): CommonDropdownModel[] {
    const drugByInvId = new Map<string, any>();
    for (const d of drugResults) {
      const inv = d?.inventoryId;
      if (
        inv &&
        String(inv).toLowerCase() !== "00000000-0000-0000-0000-000000000000"
      ) {
        drugByInvId.set(String(inv).toLowerCase(), d);
      }
    }
    for (const m of items) {
      const drug = drugByInvId.get(String(m.id).toLowerCase());
      if (!drug) {
        continue;
      }
      const label = this.medicationLabelWithGeneric(m.name, drug);
      m.name = label;
      m.displayName = label;
    }
    return items;
  }

  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
        this.formGroup.controls["batchId"].reset();
        this.formGroup.controls["quantity"].reset();
        this.additem.itemClass = "";
      }),
      switchMap((term) => {
        if (term === "" || term.toString().length < 3) {
          return of([]);
        }

        const t = term.toString().toLowerCase();
        return from(
          new Promise<CommonDropdownModel[]>((resolve, reject) => {
            this.BindMasterSearchData(t)
              .then(() => {
                resolve(this.searchList);
              })
              .catch(reject);
          }),
        );
      }),
      catchError(() => of([])),
    );

  private BindMasterAllSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDrugWithChild(term, false),
        //this.sharedservice.getAllStockSearch("status eq 'ACTIVE' and contains(tolower(displayName), tolower('" + term + "'))", "", false, null, 20)
      ]).then(function (response: any) {
        current.searchList = current.normalizeStockDropdownItems(response[0]);
        resolve();
      });
    });
  }

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      const isNumeric = /^\d+$/.test(term) && term.length >= 5;
      if (isNumeric) {
        this.setBarcodeData(term);
        resolve();
      } else {
        let drugResults: any[] = [];
        this.sharedservice
          .getDrugWithChild(term, false)
          .then((drugs: any) => {
            drugResults = Array.isArray(drugs) ? drugs : [];
            const ids = [
              ...new Set(
                drugResults
                  .map((d: any) => d.inventoryId)
                  .filter(
                    (id: any) =>
                      id &&
                      String(id).toLowerCase() !==
                        "00000000-0000-0000-0000-000000000000",
                  ),
              ),
            ];
            const itemIdsCsv = ids.length ? ids.join(",") : "";
            return this.sharedService.getStockSearch(term, itemIdsCsv);
          })
          .catch(() => this.sharedService.getStockSearch(term))
          .then((response: any) => {
            const stockList = current.normalizeStockDropdownItems(response);
            if (stockList.length > 0) {
              current.searchList = current.enrichStockListWithGenericLabels(
                stockList,
                drugResults,
              );
            } else {
              // Drug rows already include full pharmacy Name (trade + generic) from API.
              current.searchList =
                current.normalizeStockDropdownItems(drugResults);
            }
            resolve();
          })
          .catch(function (error) {
            reject(error);
          });
      }
    });
  }

  clearItem() {
    this.item = [];
    this.tableComponent.refresh();
  }

  getItem(): inventoryItems[] {
    return this.item;
  }

  addingHeaderDiscountToServices(
    discountAmount: number,
    discountPercentage: number,
    discountType: string
  ) {
    let discountAddForSingleService = discountAmount / this.item.length;
    let totaldiscount = 0;
    this.item.forEach((element) => {
      /*  if (discountType == "Percentage") {
         element.discount = (element.mrp * discountPercentage) / 100;
       } else {
         element.discount = discountAddForSingleService;
       } */
      if (element.mrp > 0) {
        //  element.discount = (element.mrp * discountPercentage) / 100;

        discountPercentage = Number(
          this._decimalPipe.transform(Number(discountPercentage), "1.2-2")
        );
        element.discount = Number(
          this._decimalPipe.transform(
            (Number(element.amount) * discountPercentage) / 100,
            "1.2-2"
          )
        );

        totaldiscount += element.discount;

        console.log("totaldiscount", totaldiscount);

        element.taxableValue =
          ((element.amount - element.discount) * 100) /
          (100 + element.taxPercantage);
        element.taxableValueDisplay = this.decimalPipe.transform(
          element.taxableValue,
          "0.1-2"
        );
        element.taxAmount =
          element.amount - element.discount - element.taxableValue;
        element.taxAmountDisplay = this.decimalPipe.transform(
          element.taxAmount,
          "0.1-2"
        );
        // element.percentage = discountPercentage;
      }
    });
    this.tableComponent.refresh();
  }

  checkForExpiryBatch(expiryDate: string, skipValidationMsg: boolean): boolean {
    if (expiryDate && expiryDate != null) {
      let expd = new Date(expiryDate);
      let currtDate = new Date();
      const expDate = new Date(
        expd.getFullYear(),
        expd.getMonth(),
        expd.getDate()
      );
      const currDate = new Date(
        currtDate.getFullYear(),
        currtDate.getMonth(),
        currtDate.getDate()
      );
      if (expDate < currDate) {
        if (!skipValidationMsg) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("PharmacyRequisition.ExpiryBatch")
          );
        }
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
}
