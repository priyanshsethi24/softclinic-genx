import { Component, Input, OnInit, ViewChild } from "@angular/core";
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
import { ItemDetailModel } from "../../../../models/stock-consumption-request-model";
import { SharedService } from "../../../../services/shared.service";
import { StockConsumptionRequestModel } from "../../../../models/stock-consumption-request-model";
import { StockConsumptionRequestService } from "../../../../services/stockconsumption-request-service.";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";

@Component({
  selector: "invt-stock-consumption-request-item-detail",
  templateUrl: "./stock-consumption-request-item-detail.component.html",
  styleUrls: ["./stock-consumption-request-item-detail.component.css"],
})
export class StockConsumptionRequestItemDetailComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @Input() item: ItemDetailModel[];
  @Input() allitem: StockConsumptionRequestModel;
  @Input() isEdit: boolean = false;
  isApprovedQuantityVisible: boolean = false;

  additem: ItemDetailModel = new ItemDetailModel();
  tempitem: ItemDetailModel[] = [];

  batchData: any;

  submitted = false;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  searchList: any = [];
  tempFlag: boolean = false;

  uomData: any = [];
  itemData: any = [];
  storeData: any = [];

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required), //Validators.required
    batchId: new FormControl(""),
    consumptionQty: new FormControl("", Validators.required),
    approvedQty: new FormControl(""),
    reason: new FormControl(""),
  });

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public stockConsumptionRequestService: StockConsumptionRequestService
  ) {}

  ngOnInit(): void {
    if (
      this.isEdit == false &&
      this.allitem.documentStatus === "DOCUMENTAPPROVED"
    ) {
      this.isApprovedQuantityVisible = true;
    }
    if (this.isEdit) {
      this.formGroup.controls["approvedQty"].setValidators([
        Validators.required,
      ]);
      this.formGroup.controls["consumptionQty"].setValidators(null);
      this.formGroup.controls["itemId"].disable();
      this.formGroup.updateValueAndValidity();
    }
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  public prepareDataSource() {
    console.log("Function called");
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          this.item = this.item.sort((a, b) => a.srNo - b.srNo);
          const items = this.item.map((x) => x.itemId);
          const alluoms = this.item.map((x) => x.uomId);

          if (alluoms.length > 0) {
            await this.BindMasterData(alluoms, items);
          }

          if (this.isEdit) {
            if (this.allitem.documentStatus === "DOCUMENTAPPROVED") {
              await this.processItems(true);
              resolve(
                this.tempFlag
                  ? this.item.filter((x) => x.itemRequestStatus !== "PENDING")
                  : this.item
              );
            }
            if (this.allitem.documentStatus === "DOCUMENTPARTIALAPPROVED") {
              if (this.tempFlag === false && this.tempitem.length === 0) {
                this.tempitem = this.item.filter(
                  (x) => x.itemRequestStatus === "PENDING"
                );
              }
              console.log(this.tempitem);
              await this.processItems(true, this.tempitem);
              console.log(this.tempitem);
              resolve(
                this.tempFlag
                  ? this.tempitem.filter(
                      (x) => x.itemRequestStatus !== "PENDING"
                    )
                  : this.tempitem
              );
            }
          } else {
            await this.processItems(false);
            resolve(this.item);
          }

          // this.item = this.item.sort((a, b) => a.srNo - b.srNo);
          // var items = this.item.map(x => x.itemId);
          // var alluoms = this.item.map(x => x.uomId);
          // if(this.isEdit) {
          //   if(this.allitem.documentStatus == 'DOCUMENTAPPROVED') {
          //     if(alluoms.length > 0) {
          //       this.BindMasterData(alluoms, items)
          //         .then(() => {
          //           this.item.forEach(element => {

          //             const uom = this.uomData.find(x => x.id == element.uomId);
          //             if(uom) {
          //               element.uomName = uom.displayName;
          //             }
          //             const itemname = this.itemData.find(x => x.id == element.itemId);
          //             if(itemname) {
          //               element.itemName = itemname.displayName;
          //               element.itemCode = itemname.code;
          //             }

          //             element.directEdit = element.srNo - 1;

          //             if(this.tempFlag == false) {
          //               element.consumptionApprovedQty = element.consumptionRequestQty;
          //               element.itemRequestStatus = 'APPROVED';
          //               element.approvedByUserId = this.common.getTokenValue('UserId');
          //               element.approvedDateTime = new Date();
          //             }
          //           });

          //         });
          //     }
          //     if(this.tempFlag == false) {
          //       resolve(this.item);
          //     }
          //     else {
          //       let tempItem = this.item.filter(x => x.itemRequestStatus != 'PENDING');
          //       resolve(tempItem);
          //     }
          //   }
          //   else if(this.allitem.documentStatus == 'DOCUMENTPARTIALAPPROVED') {
          //     if(alluoms.length > 0) {
          //       this.BindMasterData(alluoms, items)
          //         .then(() => {
          //           if(this.tempFlag == false) {
          //             console.log(this.tempitem)
          //             if(this.tempitem.length == 0) {
          //               this.tempitem = this.item.filter(x => x.itemRequestStatus == 'PENDING')
          //             }
          //             console.log(this.tempitem)
          //           }
          //           this.tempitem.forEach(element => {

          //             const uom = this.uomData.find(x => x.id == element.uomId);
          //             if(uom) {
          //               element.uomName = uom.displayName;
          //             }
          //             const itemname = this.itemData.find(x => x.id == element.itemId);
          //             if(itemname) {
          //               element.itemName = itemname.displayName;
          //               element.itemCode = itemname.code;
          //             }

          //             element.directEdit = element.srNo - 1;

          //             if(this.tempFlag == false) {
          //               element.consumptionApprovedQty = element.consumptionRequestQty;
          //               element.itemRequestStatus = 'APPROVED';
          //               element.approvedByUserId = this.common.getTokenValue('UserId');
          //               element.approvedDateTime = new Date();
          //             }
          //           });

          //         }).then(() => {
          //           if(this.tempFlag == false) {
          //             if(this.tempitem.length > 0) {
          //               resolve(this.tempitem);
          //             }
          //           }
          //           else {
          //             console.log(this.tempitem)
          //             let temp = this.tempitem.filter(x => x.itemRequestStatus != 'PENDING');
          //             resolve(temp);
          //           }
          //         });
          //     }
          //   }
          // }
          // else {
          //   if(alluoms.length > 0) {
          //     this.BindMasterData(alluoms, items)
          //       .then(() => {
          //         this.item.forEach(element => {

          //           const uom = this.uomData.find(x => x.id == element.uomId);
          //           if(uom) {
          //             element.uomName = uom.displayName;
          //           }
          //           const itemname = this.itemData.find(x => x.id == element.itemId);
          //           if(itemname) {
          //             element.itemName = itemname.displayName;
          //             element.itemCode = itemname.code;
          //           }
          //         });

          //       });
          //   }
          //   resolve(this.item);
          // }
        })
    );
  }

  private processItems(checkCondition, items = this.item) {
    items.forEach((element) => {
      const uom = this.uomData.find((x) => x.id === element.uomId);
      if (uom) {
        element.uomName = uom.displayName;
      }
      const itemname = this.itemData.find((x) => x.id === element.itemId);
      if (itemname) {
        element.itemName = itemname.displayName;
        element.itemCode = itemname.code;
      }
      element.directEdit = element.srNo - 1;

      if (checkCondition == true && this.tempFlag === false) {
        element.consumptionApprovedQty = element.consumptionRequestQty;
        element.itemRequestStatus = "APPROVED";
        element.approvedByUserId = this.common.getTokenValue("UserId");
        element.approvedDateTime = new Date();
      }

      if (element.itemRequestStatus == "REJECTED") {
        element.colorCode = "#f96767";
      } else {
        element.colorCode = null;
      }
    });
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
    if (field.text == "consumptionApprovedQty") {
      if (Number(field.value) > Number(this.additem.consumptionRequestQty)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "StockAdjustment.BatchQuantityCheck"
          )
        );
        return;
      } else {
        this.additem[field.text] = field.value;
      }
    } else {
      this.additem[field.text] = field.value;
    }
  }

  onBatchSelect(id) {
    // this.additem.batchId = id;
    // var batchqty = this.batchData.find((x) => x.id === id);
    // if(batchqty != undefined) {
    //   this.additem.consumptionQty = batchqty.closingStock;
    //   this.additem.uomId = batchqty.uomId;
    //   this.additem.batchNumber = batchqty.name;
    //   this.additem.batchId = batchqty.id;
    //   this.additem.availableQty = batchqty.closingStock;
    //   this.additem.expiryDate = batchqty.expiryDate;
    //   this.additem.rate = batchqty.batchRate;
    //   this.additem.sellPrice = batchqty.sellPrice;
    //   this.additem.netRate = batchqty.netRate;
    //   this.additem.mrp = batchqty.mrp;
    //   this.additem.wtavgCost = batchqty.wtavgCost;
    // }
  }

  redirectToEdit(row: ItemDetailModel) {
    this.tempFlag = true;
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

    if (this.additem.itemId == undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "StockConsumptionRequest.ItemSelectionValidation"
        )
      );
      return;
    }

    if (
      !this.IsEditMode &&
      this.item?.find((x) => x.itemId == this.additem.itemId)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "StockConsumptionRequest.ItemValidation"
        )
      );
      return;
    }

    if (this.additem?.consumptionRequestQty == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PORequisition.RequestQtyValidation")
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

    //this.additem.amount = Number(this.additem.consumptionQty) * Number(this.additem.rate);
    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.additem;
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
      if (this.isEdit) {
        if (Number(this.item[this.edititemIndex].consumptionApprovedQty) == 0) {
          this.item[this.edititemIndex].itemRequestStatus = "REJECTED";
        } else {
          this.item[this.edititemIndex].itemRequestStatus = "APPROVED";
        }
        this.item[this.edititemIndex].approvedByUserId =
          this.common.getTokenValue("UserId");
        this.item[this.edititemIndex].approvedDateTime = new Date();
      }
      this.additem = new ItemDetailModel();
    } else {
      this.additem.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.additem.srNo = this.directIndex;
      this.additem.requestBy = this.common.getTokenValue("UserId");
      this.additem.itemRequestStatus = "PENDING";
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
        this.sharedService.getItem(term),
      ]).then(function (response: any) {
        current.searchList = response[0].body;
        resolve();
      });
    });
  }

  onSearchSelection(event) {
    this.additem.itemId = event.item.itemId;
    this.additem.uomId = event.item.trackUomCode;
    if (this.additem.itemId) {
      this.stockConsumptionRequestService
        .getItemPreviousRequest(event.item.itemId, this.allitem.storeId)
        .then((res) => {
          console.log(res);
          if (res && res != null && res.length > 0) {
            let code = res.map((x) => x.code).join(",");
            Swal.fire({
              title: "Are you sure?",
              text: `Item already pending in request ${code}`,
              icon: "warning",
              showCancelButton: true,
              confirmButtonColor: "#3085d6",
              cancelButtonColor: "#d33",
              confirmButtonText: "Ok!",
            }).then((result) => {
              this.addItem(event);
            });
          } else {
            this.addItem(event);
          }
        });
    }
  }

  addItem(event) {
    if (event["item"]["id"]) {
      this.additem.itemId = event["item"]["itemId"];
      this.additem.itemCode = event["item"]["code"];
      this.additem.itemName = event["item"]["name"];
    } else {
      this.additem.itemId = event.item.inventoryId;
      this.additem.itemCode = event.item.code;
      this.additem.itemName = event.item.name;
    }

    this.sharedService
      .getClostingStock(
        "storeId eq " +
          this.allitem.storeId +
          " and facilityId eq " +
          this.allitem.facilityId +
          " and itemId eq " +
          event.item.itemId,
        "*",
        false
      )
      .then((response: any) => {
        if (response.value.length > 0) {
          this.additem.stockAvailableQty = 0;
          const today = new Date();
          response.value.forEach((element) => {
            if (element.expiryDate && new Date(element.expiryDate) >= today) {
              this.additem.stockAvailableQty += element.closingstockQuantity;
            }
          });
        } else {
          this.additem.stockAvailableQty = 0;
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
    if (this.isEdit) {
      this.tempFlag = true;
      this.item[index].itemRequestStatus = "PENDING";
      this.item[index].consumptionApprovedQty = 0;
      this.item[index].approvedByUserId =
        "00000000-0000-0000-0000-000000000000";
      this.item[index].approvedDateTime = undefined;
    } else {
      this.item.splice(index, 1);
      while (index + 1 <= this.item.length) {
        this.item[index].srNo = this.item[index].directEdit;
        this.item[index].directEdit = this.item[index].directEdit - 1;
        this.directIndex = this.directIndex - 1;
        index = index + 1;
      }
    }

    this.tableComponent.refresh();
    this.stockConsumptionRequestService.deletePurchaseItem.next(index);
  }
}
