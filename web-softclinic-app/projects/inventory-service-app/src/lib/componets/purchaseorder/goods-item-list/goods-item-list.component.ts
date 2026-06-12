import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  GoodReceiptModel,
  ItemDetailModel,
} from "../../../models/goods-receipt-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { SharedService } from "../../../services/shared.service";
import { DecimalPipe } from "@angular/common";

@Component({
  selector: "invt-goods-item-list",
  templateUrl: "./goods-item-list.component.html",
  styleUrls: ["./goods-item-list.component.css"],
})
export class GoodsItemListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Goods-Item-list";
  @Input() item: ItemDetailModel[];
  @Input() formGroup: FormGroup;
  @Input() itemcheck: GoodReceiptModel;
  itemFreeOnList: ItemDetailModel[] = [];
  tempItemModel: ItemDetailModel[] = [];
  edititem: ItemDetailModel;

  modalReference: NgbModalRef;
  uomData: CommonDropdownModel[] = [];
  itemData: any = [];
  taxData: any;
  categoryData: CommonDropdownModel[] = [];
  itotalitems: number = 0;
  itotalTax: number = 0;
  itotalAmount: number = 0;
  igrandTotal: number = 0;
  taxprcntg: number = 0;

  constructor(
    public translationService: ResourceTranslationService,
    public goodsReceiptService: GoodsReceiptService,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService,
    public common: CommonMethod,
    private _decimalPipe: DecimalPipe
  ) {
    this.goodsReceiptService.itemInfoDetails.subscribe((value) => {
      this.addItemToGoods(value);
    });
  }

  ngOnInit(): void {
    this.item = [];
    this.prepareDataSource();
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
        this.removeItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    if (!this.itemcheck.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("RegistrationType.Facilityreq")
      );
      return;
    }
    if (!this.itemcheck.storeId || !this.itemcheck.vendorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.StoreVendorReq")
      );
      return;
    }
    if (!this.itemcheck.supplierType) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.InvoiceValidation")
      );
      return;
    }

    if (!this.itemcheck.invoiceDate) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceDate")
      );
      return;
    }

    if (!this.itemcheck.invoiceNumber) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceNumber")
      );
      return;
    }

    this.edititem = new ItemDetailModel();
    this.Modalpopup();
  }

  redirectToEdit(row) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.edititem = row;
    this.edititem.iseditmode = true;
    this.Modalpopup();
  }

  Modalpopup() {
    this.itemFreeOnList = [];
    this.tableComponent?.dataSource?.data?.forEach((element) => {
      element.displayItemName =
        element.itemName + " (" + element.batchNumber + ")";
      if (element.itemFreeOnId == "00000000-0000-0000-0000-000000000000") {
        this.itemFreeOnList.push(element);
      }
    });
    //this.itemFreeOnList = this.tableComponent.dataSource.data;
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose(event) {
    if (event == "close") {
      this.modalReference.close();
    } else {
      this.tableComponent.refresh();
    }
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          var items = this.item.map((x) => x.itemId);
          var alluoms = this.item.map((x) => x.uomId);
          if (items.length > 0) {
            this.ItemMasterData(items, alluoms)
              .then(() => {
                this.tempItemModel = [];
                this.item.forEach((element) => {
                  element.itemBatch.forEach((batch) => {
                    let tempItemDetail = new ItemDetailModel();
                    tempItemDetail.itemBatch = [];
                    tempItemDetail.acceptedQty = batch.batchQuantity;
                    tempItemDetail.receivedQty = batch.batchQuantity;
                    tempItemDetail.batchTracked = element.batchTracked;
                    tempItemDetail.batchNumber = batch.batchNumber;
                    tempItemDetail.itemFreeOnId = element.itemFreeOnId
                      ? element.itemFreeOnId
                      : "00000000-0000-0000-0000-000000000000";
                    tempItemDetail.purchaseRate = Number(
                      batch.batchRate
                    ).toFixed(3);
                    tempItemDetail.itemMrp = Number(batch.batchMrp).toFixed(3);
                    tempItemDetail.sellingPrice = Number(
                      batch.batchSellingPrice
                    ).toFixed(3);
                    tempItemDetail.purchaseAmount = Number(
                      (batch.batchQuantity * batch.batchRate).toFixed(3)
                    );

                    if (batch.discountPer) {
                      tempItemDetail.discountPer = batch.discountPer;
                      tempItemDetail.discountAmount = (
                        tempItemDetail.purchaseAmount *
                        (Number(batch.discountPer) / 100)
                      ).toFixed(3);
                    }

                    if (batch.discountPerTwo) {
                      if (batch.discountPer) {
                        tempItemDetail.discountPerTwo = batch.discountPerTwo;
                        tempItemDetail.discountAmountTwo = (
                          (tempItemDetail.purchaseAmount -
                            Number(tempItemDetail.discountAmount)) *
                          (Number(batch.discountPerTwo) / 100)
                        ).toFixed(3);
                      } else {
                        tempItemDetail.discountPerTwo = batch.discountPerTwo;
                        tempItemDetail.discountAmountTwo = (
                          tempItemDetail.purchaseAmount *
                          (Number(batch.discountPerTwo) / 100)
                        ).toFixed(3);
                      }
                    }

                    const catName = this.categoryData.find(
                      (x) => x.id == element.itemCategory
                    );
                    if (catName) {
                      tempItemDetail.itemCategoryName = catName.displayName;
                      tempItemDetail.itemCategory = catName.id;
                    }

                    const itemInfo = this.itemData.find(
                      (x) => x.id == element.itemId
                    );
                    if (itemInfo) {
                      tempItemDetail.itemName = itemInfo.displayName;
                      tempItemDetail.itemCode = itemInfo.code;
                      tempItemDetail.itemId = itemInfo.id;
                    }

                    const uom = this.uomData.find((x) => x.id == element.uomId);
                    if (uom) {
                      tempItemDetail.uomName = uom.displayName;
                      tempItemDetail.uomId = uom.id;
                    }

                    const txName = this.taxData.find(
                      (x) =>
                        x.name == element.taxStructure ||
                        x.id == element.taxStructure
                    );
                    if (txName) {
                      tempItemDetail.taxStructureName = txName.displayName;
                      tempItemDetail.taxStructure = txName.id;
                      tempItemDetail.taxPercentage = txName.taxPercentage;
                    }

                    if (!tempItemDetail.discountAmount) {
                      tempItemDetail.discountAmount = String(0);
                      tempItemDetail.taxableValue = Number(
                        Number(tempItemDetail.purchaseAmount) -
                          Number(tempItemDetail.discountAmount)
                      ).toFixed(3);
                    } else {
                      tempItemDetail.taxableValue = Number(
                        Number(tempItemDetail.purchaseAmount) -
                          Number(tempItemDetail.discountAmount)
                      ).toFixed(3);
                    }

                    if (!tempItemDetail.discountAmountTwo) {
                      tempItemDetail.discountAmountTwo = String(0);
                      tempItemDetail.taxableValue = Number(
                        Number(tempItemDetail.purchaseAmount) -
                          Number(tempItemDetail.discountAmount) -
                          Number(tempItemDetail.discountAmountTwo)
                      ).toFixed(3);
                    } else {
                      tempItemDetail.taxableValue = Number(
                        Number(tempItemDetail.purchaseAmount) -
                          Number(tempItemDetail.discountAmount) -
                          Number(tempItemDetail.discountAmountTwo)
                      ).toFixed(3);
                    }

                    // tempItemDetail.taxAmount = 0;
                    // tempItemDetail.itemBatch.forEach((x) => {
                    //   tempItemDetail.taxAmount +=
                    //     (x.batchQuantity * x.batchRate * x.taxAmount) / 100;
                    // });

                    if (tempItemDetail.taxAmtValue) {
                      tempItemDetail.taxAmtValue = Number(
                        tempItemDetail.taxAmtValue
                      ).toFixed(3);
                    } else {
                      if (tempItemDetail.discountAmount) {
                        tempItemDetail.taxAmtValue = Number(
                          (tempItemDetail.purchaseAmount -
                            Number(tempItemDetail.discountAmount)) *
                            (tempItemDetail.taxPercentage / 100)
                        ).toFixed(3);
                      }

                      if (tempItemDetail.discountAmountTwo) {
                        if (tempItemDetail.discountAmount) {
                          tempItemDetail.taxAmtValue = Number(
                            (tempItemDetail.purchaseAmount -
                              Number(tempItemDetail.discountAmount) -
                              Number(tempItemDetail.discountAmountTwo)) *
                              (tempItemDetail.taxPercentage / 100)
                          ).toFixed(3);
                        } else {
                          tempItemDetail.taxAmtValue = Number(
                            (tempItemDetail.purchaseAmount -
                              Number(tempItemDetail.discountAmountTwo)) *
                              (tempItemDetail.taxPercentage / 100)
                          ).toFixed(3);
                        }
                      }
                    }

                    tempItemDetail.grandTotal = Number(
                      Number(tempItemDetail.taxAmtValue) +
                        Number(tempItemDetail.taxableValue)
                    ).toFixed(3);
                    tempItemDetail.taxAmount = tempItemDetail.grandTotal;
                    tempItemDetail.netAmount = tempItemDetail.taxableValue;

                    tempItemDetail.taxAmount = Number(
                      tempItemDetail.taxAmount
                    ).toFixed(3);
                    tempItemDetail.receivedQty = Number(
                      tempItemDetail.receivedQty
                    ).toFixed(3);
                    tempItemDetail.acceptedQty = Number(
                      tempItemDetail.acceptedQty
                    ).toFixed(3);
                    tempItemDetail.taxAmount = Number(
                      tempItemDetail.taxAmtValue
                    ).toFixed(3);
                    batch.taxAmount = Number(
                      Number(tempItemDetail.taxAmtValue).toFixed(3)
                    );
                    tempItemDetail.itemBatch.push(batch);
                    console.log(tempItemDetail);
                    this.tempItemModel.push(tempItemDetail);
                    console.log(this.tempItemModel);
                  });

                  // element.purchaseAmount = Number(
                  //   Number(element.purchaseAmount).toFixed(3)
                  // );

                  // const uom = this.uomData.find((x) => x.id == element.uomId);
                  // if(uom) {
                  //   element.uomName = uom.displayName;
                  // }

                  // const txName = this.taxData.find(
                  //   (x) => x.name == element.taxStructure
                  // );
                  // if(txName) {
                  //   element.taxStructureName = txName.displayName;
                  //   // element.taxAmount = txName.taxPercentage;
                  //   //  element.taxPercent = txName.
                  // }

                  // if(!element.discountAmount) {
                  //   element.discountAmount = String(0);
                  // } else {
                  //   element.taxableValue = Number(
                  //     Number(element.purchaseAmount) -
                  //     Number(element.discountAmount)
                  //   ).toFixed(3);
                  // }
                  // if(!element.discountAmountTwo) {
                  //   element.discountAmountTwo = String(0);
                  // } else {
                  //   element.taxableValue = Number(
                  //     Number(element.purchaseAmount) -
                  //     Number(element.discountAmount) -
                  //     Number(element.discountAmountTwo)
                  //   ).toFixed(3);
                  // }
                  // element.taxAmount = 0;
                  // element.itemBatch.forEach((x) => {
                  //   element.taxAmount +=
                  //     (x.batchQuantity * x.batchRate * x.taxAmount) / 100;
                  // });

                  // if(element.taxAmtValue) {
                  //   element.taxAmtValue = Number(element.taxAmtValue).toFixed(3);
                  // } else {
                  //   element.taxAmtValue = Number(
                  //     ((element.purchaseAmount - Number(element.discountAmount)) *
                  //       element.taxPercentage) /
                  //     100
                  //   ).toFixed(3);
                  // }

                  // element.grandTotal = Number(
                  //   Number(element.taxAmtValue) + Number(element.taxableValue)
                  // ).toFixed(3);
                  // element.taxAmount = element.taxableValue;
                  // element.netAmount = element.grandTotal;

                  // element.taxAmount = Number(element.taxAmount).toFixed(3);
                  // element.receivedQty = Number(element.receivedQty).toFixed(3);
                  // element.acceptedQty = Number(element.acceptedQty).toFixed(3);

                  // const catName = this.categoryData.find(
                  //   (x) => x.id == element.itemCategory
                  // );
                  // if(catName) {
                  //   element.itemCategoryName = catName.displayName;
                  // }

                  // const itemInfo = this.itemData.find(
                  //   (x) => x.id == element.itemId
                  // );
                  // if(itemInfo) {
                  //   element.itemName = itemInfo.displayName;
                  //   element.itemCode = itemInfo.code;
                  // }

                  /*if(element.batchItemInfo.length > 0) {
                    element.batchText = '';
                    element.batchItemInfo.forEach(batch => {
                      this.fullBatchName = ''
                      var year = new Date(batch.expiryDate).getFullYear().toString().substr(-2);
                      this.fullBatchName += batch.batchNumber + '-' + batch.batchQuantity + '/' + year + '-' + batch.batchRate;
                      element.batchText += this.fullBatchName + ', ';
                    });
                  } else {
                    element.batchText = element.rate;
                  }*/
                });
              })
              .then(() => {
                this.item = this.tempItemModel;
                resolve(this.item);
              });
            // console.log(this.item.reduce((sum, innerArray) => sum + innerArray.itemBatch.length, 0))
            // if (this.item.length == this.item.reduce((sum, innerArray) => sum + innerArray.itemBatch.length, 0)) {
            //   resolve(this.item);
            // }
          } else {
            resolve([]);
          }

          this.tableComponent.bindFooterRow(
            () =>
              new Promise((resolve) => {
                const footerRow = this.calculateFooterRow(
                  this.tableComponent.dataSource.data
                );
                resolve(footerRow);
              })
          );
        })
    );
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      taxAmtValue: 0,
      purchaseAmount: 0,
      receivedQty: 0,
      grandTotal: 0,
      discountAmount: 0,
      discountAmountTwo: 0,
      taxableValue: 0,
    };

    totldata.forEach((data) => {
      if (data.taxAmtValue == undefined) {
        footerRow.taxAmtValue +=
          ((data.purchaseRate * data.receivedQty - data.discountAmount) *
            data.taxPercentage) /
          100;
      } else {
        footerRow.taxAmtValue += parseFloat(data.taxAmtValue);
      }
      if (data.grandTotal == undefined) {
        footerRow.grandTotal += parseFloat(data.netAmount);
      } else {
        footerRow.grandTotal += parseFloat(data.grandTotal);
      }
      if (data.taxableValue == undefined) {
        footerRow.taxableValue += data.taxAmount;
      } else {
        footerRow.taxableValue += parseFloat(data.taxableValue);
      }
      footerRow.purchaseAmount += parseFloat(data.purchaseAmount);
      footerRow.receivedQty += parseFloat(data.receivedQty);
      footerRow.discountAmount += parseFloat(data.discountAmount);
      footerRow.discountAmountTwo += parseFloat(data.discountAmountTwo);
    });

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.2-2"
      );
    }

    return footerRow;
  }

  private ItemMasterData(itemsId, uomids): Promise<void> {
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
        this.sharedservice.gettaxs("", "id,name,displayName,taxPercentage"),
        this.sharedservice.getItemsCategoryData("groups eq false", ""),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        current.taxData = response[2].value;
        current.categoryData = response[3].value;
        resolve();
      });
    });
  }

  getItem(): ItemDetailModel[] {
    return this.item;
  }

  setItem(data) {
    this.item = data;
    this.itotalitems = data.length;
    this.prepareDataSource();
    this.tableComponent.refresh();

    this.item.forEach((element) => {
      this.itotalTax += Number(element.taxAmount);
      this.itotalAmount =
        Number(this.itotalAmount) +
        Number(element.receivedQty) * Number(element.purchaseAmount);
      this.igrandTotal =
        Number(this.igrandTotal) +
        Number(this.itotalAmount) +
        Number(element.taxAmount);
    });
  }

  addItemToGoods(data) {
    var editindex = this.item.findIndex((x) => x == data);
    if (editindex >= 0) {
      this.item[editindex] = data;
    } else {
      this.itotalitems = this.itotalitems + 1;
      this.item.push(data);
    }

    this.itotalTax = 0;
    this.itotalAmount = 0;
    this.igrandTotal = 0;

    this.item.forEach((element) => {
      // this.itotalTax = Number(this.itotalTax) + Number(element.taxAmount);
      // this.itotalAmount = Number(this.itotalAmount) + (Number(element.receivedQty) * Number(element.purchaseAmount));
      // element.taxPercent =
      if (element.itemBatch.length >= 0) {
        element.itemBatch.forEach((batch) => {
          // this.itotalTax = (Number(batch.batchRate)) * Number(element.taxAmount) / 100;
          // this.itotalAmount = (Number(this.itotalAmount)) + (Number(batch.batchRate));
          this.itotalTax +=
            Number(batch.batchQuantity) * Number(batch.taxAmount);
          this.itotalAmount =
            Number(this.itotalAmount) +
            Number(batch.batchRate) * Number(batch.batchQuantity);
        });
      }
    });
    this.igrandTotal = Number(this.itotalTax) + Number(this.itotalAmount);
  }

  removeItem(row: ItemDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);

    this.item = this.item.filter((x) => x.itemFreeOnId !== row.itemId);
    // let freeItemIndex = this.item.findIndex(x => x.itemFreeOnId == row.itemId)
    // if(freeItemIndex > -1) {
    //   this.item.splice(freeItemIndex, 1);
    // }

    this.tableComponent.refresh();

    this.itotalTax = 0;
    this.itotalAmount = 0;
    this.igrandTotal = 0;
    this.item.forEach((element) => {
      this.itotalTax = Number(this.itotalTax) + Number(element.taxAmount);
      this.itotalAmount =
        Number(this.itotalAmount) +
        Number(element.receivedQty) * Number(element.purchaseAmount);
    });
    this.itotalitems = this.item.length;
    this.igrandTotal = Number(this.itotalTax) + Number(this.itotalAmount);
  }
}
