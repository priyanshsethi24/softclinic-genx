import {
  Component,
  ElementRef,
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
  ItemDetailModel,
  PurchaseOrderModel,
} from "../../../models/purchase-order-model";
import { PurchaseOrderService } from "../../../services/purchase-order-service";
import { SharedService } from "../../../services/shared.service";
import { DecimalPipe } from "@angular/common";

@Component({
  selector: "invt-purchase-item-list",
  templateUrl: "./purchase-item-list.component.html",
  styleUrls: ["./purchase-item-list.component.css"],
})
export class PurchaseItemListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Purchase-Item-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("loadmodalContent", { static: true })
  loadmodalContent: TemplateRef<any>;

  @Input() item: ItemDetailModel[];
  @Input() formGroup: FormGroup;
  @Input() itemcheck: PurchaseOrderModel;
  edititem: ItemDetailModel;
  modalReference: NgbModalRef;
  itemFreeOnList: ItemDetailModel[] = [];
  itemData: any;
  uomData: any;
  taxData: any;
  categoryData: any;

  itotalitems: number = 0;
  itotalTax: number = 0;
  itotalAmount: number = 0;
  idiscountAmount: number = 0;
  igrandTotal: number = 0;
  taxprcntg: number = 0;

  constructor(
    public translationService: ResourceTranslationService,
    public purchaseOrderService: PurchaseOrderService,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService,
    public common: CommonMethod,
    private _decimalPipe: DecimalPipe
  ) {
    this.purchaseOrderService.itemInfoDetails.subscribe((value) => {
      this.addItemToPurchase(value);
    });
  }

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
    console.log(this.item);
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
        return this.itemcheck?.documentStatus !== 'APPROVED';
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

  redirectToEdit(row) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.edititem = row;
    this.edititem.iseditmode = true;
    this.Modalpopup();
  }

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
    this.edititem = new ItemDetailModel();
    this.Modalpopup();
  }

  Modalpopup() {
    this.itemFreeOnList = [];

    this.tableComponent?.dataSource?.data?.forEach((element) => {
      element.displayItemName = element.itemName + " - " + element.purchaseRate;
      if (
        element.itemFreeOnId == undefined ||
        (element.itemFreeOnId &&
          element.itemFreeOnId == "00000000-0000-0000-0000-000000000000")
      ) {
        this.itemFreeOnList.push(element);
      }
      // this.itemFreeOnList.push(element);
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
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose(event) {
    if (event == "close") {
      this.modalReference.close();
    }
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.processItem().then(() => {
            console.log(this.item);
            resolve(this.item);

            this.tableComponent.bindFooterRow(
              () =>
                new Promise((resolve) => {
                  const footerRow = this.calculateFooterRow(
                    this.tableComponent.dataSource.data
                  );
                  resolve(footerRow);
                })
            );
          });
        })
    );
  }



  // igst = 0;
  // cgst = 0;
  // sgst = 0;
  // netamount = 0;
  // taxableamt = 0;
  // cgstper = 0;
  // sgstpr = 0;
  // igstpr = 0;

  processItem(): Promise<void> {
    return new Promise((resolve, reject) => {
      var items = this.item.map((x) => x.itemId);
      var alluoms = this.item.map((x) => x.uomId);
      if (items.length > 0) {
        this.ItemMasterData(items, alluoms).then(async () => {
          console.log(this.item);
          for (const element of this.item) {
            console.log(element);
            const uom = this.uomData.find((x) => x.id == element.uomId);
            if (uom) {
              element.uomName = uom.displayName;
            }

            const txName = this.taxData.find(
              (x) => x.id == element.taxStructure
            );
            console.log(txName);
            if (txName) {
              element.taxStructureName = txName.displayName;
              //  element.taxPercent = txName.
            }

            element.purchaseAmount = Number(element.purchaseAmount).toFixed(2);
            element.receivedQty = Number(element.receivedQty).toFixed(3);
            element.purchaseRate = Number(element.purchaseRate).toFixed(3);
            if (!element.discountAmount) {
              element.discountAmount = String(0);
              element.taxableValue = Number(
                Number(element.purchaseAmount) - Number(element.discountAmount)
              ).toFixed(3);
            } else {
              element.taxableValue = Number(
                Number(element.purchaseAmount) - Number(element.discountAmount)
              ).toFixed(3);
            }
            if (!element.discountAmountTwo) {
              element.discountAmountTwo = String(0);
              element.taxableValue = Number(
                Number(element.purchaseAmount) -
                Number(element.discountAmount) -
                Number(element.discountAmountTwo)
              ).toFixed(3);
            } else {
              element.taxableValue = Number(
                Number(element.purchaseAmount) -
                Number(element.discountAmount) -
                Number(element.discountAmountTwo)
              ).toFixed(3);

              if (element.taxAmtValue) {
                element.taxAmtValue = Number(element.taxAmtValue).toFixed(2);
              } else {
                element.taxAmtValue = Number(
                  ((element.purchaseAmount -
                    Number(element.discountAmount) -
                    Number(element.discountAmountTwo)) *
                    element.taxPercentage) /
                  100
                ).toFixed(3);
              }

              // element.taxAmtValue = element.purchaseAmount * element.taxPercentage / 100;
            }

            if (element.taxAmtValue) {
              element.taxAmtValue = Number(element.taxAmtValue).toFixed(3);
            } else {
              element.taxAmtValue = Number(
                ((element.purchaseAmount - Number(element.discountAmount)) *
                  element.taxPercentage) /
                100
              ).toFixed(3);
            }

            element.grandTotal = Number(
              Number(element.taxAmtValue) + Number(element.taxableValue)
            ).toFixed(3);
            element.taxAmount = element.taxAmtValue;
            element.netAmount = element.taxableValue;

            const catName = this.categoryData.find(
              (x) => x.id == element.itemCategory
            );
            if (catName) {
              element.itemCategoryName = catName.displayName;
            }

            const itemInfo = this.itemData.find((x) => x.id == element.itemId);
            if (itemInfo) {
              element.itemName = itemInfo.displayName;
              element.itemCode = itemInfo.code;
            }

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

          }
          resolve();
        });
      } else {
        resolve();
      }
    });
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
      // inoviceTax: 0,
      // inoviceDiscount: 0,
      // inoviceNetAmount: 0,
      // inovicePaidAmount: 0,
      // inoviceDueAmount: 0,
    };

    totldata.forEach((data) => {
      if (data.taxAmtValue == undefined) {
        // footerRow.taxAmtValue +=
        //   ((data.purchaseRate * data.receivedQty - data.discountAmount) *
        //     data.taxPercentage) /
        //   100;
        footerRow.taxAmtValue += data.taxAmount;
      } else {
        footerRow.taxAmtValue += parseFloat(data.taxAmtValue);
      }
      if (data.grandTotal == undefined) {
        if (data.displayNetAmount) {
          footerRow.grandTotal += parseFloat(data.displayNetAmount);
        }
      } else {
        footerRow.grandTotal += parseFloat(data.grandTotal);
      }
      if (data.taxableValue == undefined) {
        // footerRow.taxableValue += (((data.purchaseRate * data.receivedQty) - data.discountAmount) * data.taxPercentage) / 100;
        footerRow.taxableValue += data.netAmount;
      } else {
        footerRow.taxableValue += parseFloat(data.taxableValue);
      }
      footerRow.purchaseAmount += parseFloat(data.purchaseAmount);
      footerRow.receivedQty += parseFloat(data.receivedQty);
      footerRow.discountAmount += parseFloat(data.discountAmount);
      footerRow.discountAmountTwo += parseFloat(data.discountAmountTwo);
      // footerRow.inoviceTax += parseFloat(data.inoviceTaxFooter);
      // footerRow.inoviceDiscount += parseFloat(data.inoviceDiscountFooter);
      // footerRow.inoviceNetAmount += parseFloat(data.inoviceNetAmountFooter);
      // footerRow.inovicePaidAmount += parseFloat(data.inovicePaidAmountFooter);
      // footerRow.inoviceDueAmount += parseFloat(data.inoviceDueAmountFooter);
    });

    for (const key in footerRow) {
      if (
        footerRow[key] == undefined ||
        footerRow[key] == null ||
        footerRow[key].toString() == "NaN"
      ) {
        footerRow[key] = 0;
      }
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.3-3"
      );
    }

    return footerRow;
  }

  private CalculateData(data) {
    this.itotalTax = 0;
    this.itotalAmount = 0;
    this.igrandTotal = 0;
    this.idiscountAmount = 0;

    this.item.forEach((element) => {
      this.itotalTax +=
        (Number(element.purchaseAmount) * Number(element.taxPercentage)) / 100;
      this.itotalAmount =
        Number(this.itotalAmount) + Number(element.purchaseAmount);
      if (element.discountPer) {
        this.idiscountAmount += Number(element.discountAmount);
        this.itotalTax =
          ((Number(this.itotalAmount) - Number(this.idiscountAmount)) *
            Number(element.taxPercentage)) /
          100;
      }
      // element.taxPercent =
    });
    this.igrandTotal =
      Number(this.itotalTax) +
      (Number(this.itotalAmount) - Number(this.idiscountAmount));
    this.itotalitems = data.length;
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
        this.sharedservice.gettaxs("", ""),
        this.sharedservice.getItemsCategoryData("groups eq false", ""),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        current.taxData = response[2].value;
        current.categoryData = response[3].value;
        console.log(" current.taxData", current.taxData);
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
    console.log(data);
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
    this.idiscountAmount = 0;

    this.item.forEach((element) => {
      this.itotalTax = Number(this.itotalTax) + Number(element.taxAmount);
      this.itotalAmount =
        Number(this.itotalAmount) +
        Number(element.receivedQty) * Number(element.purchaseAmount);
      // element.taxPercent =
    });
    this.igrandTotal = Number(this.itotalTax) + Number(this.itotalAmount);
  }

  removeItem(row: ItemDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.item = this.item.filter((x) => x.itemFreeOnId !== row.itemId);
    this.tableComponent.refresh();

    this.itotalTax = 0;
    this.itotalAmount = 0;
    this.igrandTotal = 0;
    this.idiscountAmount = 0;
    this.item.forEach((element) => {
      this.itotalTax = Number(this.itotalTax) + Number(element.taxAmount);
      this.itotalAmount =
        Number(this.itotalAmount) +
        Number(element.receivedQty) * Number(element.purchaseAmount);
    });
    this.itotalitems = this.item.length;
    this.igrandTotal = Number(this.itotalTax) + Number(this.itotalAmount);
  }

  addItemToPurchase(data) {
    console.log(data);
    var editindex = this.item.findIndex((x) => x.iseditmode === true);
    if (editindex >= 0) {
      this.item[editindex] = data;
    } else {
      this.itotalitems = this.itotalitems + 1;
      this.item.push(data);
    }

    this.itotalTax = 0;
    this.itotalAmount = 0;
    this.igrandTotal = 0;
    this.idiscountAmount = 0;

    this.item.forEach((element) => {
      this.itotalTax +=
        (Number(element.purchaseAmount) * Number(element.taxPercentage)) / 100;
      this.itotalAmount =
        Number(this.itotalAmount) + Number(element.purchaseAmount);
      if (element.discountPer) {
        this.idiscountAmount += Number(element.discountAmount);
        this.itotalTax =
          ((Number(this.itotalAmount) - Number(this.idiscountAmount)) *
            Number(element.taxPercentage)) /
          100;
      }
      // element.taxPercent =
    });
    this.igrandTotal =
      Number(this.itotalTax) +
      (Number(this.itotalAmount) - Number(this.idiscountAmount));
  }

  public async loadRequisition() {
    // if(!this.itemcheck.facilityId) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("RegistrationType.Facilityreq")
    //   );
    //   return;
    // }
    // if(!this.itemcheck.storeId || !this.itemcheck.vendorId) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("GoodsReceipt.StoreVendorReq")
    //   );
    //   return;
    // }
    this.modalReference = this.common.OpenNgbModal(
      this.loadmodalContent,
      false,
      true,
      null,
      "lg"
    );
    // if(this.itemInvoice.patientId != undefined) {
    //   if(this.isTariff) {
    //     if(!this.opdBedClassId) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("Billing.OpdClassReq")
    //       );
    //     }
    //     else if(!this.itemInvoice.organisationId) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("Billing.EligibilityReq")
    //       );
    //     }
    //     else {
    //       this.invoiceOrderPandingServiceItemList = [];
    //       this.invoiceServiceItemData = new Array<InvoiceServiceItemDetail>();
    //       this.itemInvoice.invoiceServiceDetails = new Array<InvoiceServiceDetail>();
    //       this.modalReference = this.common.OpenNgbModal(this.loadmodalContent, false, true, null, 'lg');
    //     }
    //   }
    //   else {
    //     this.invoiceOrderPandingServiceItemList = [];
    //     this.invoiceServiceItemData = new Array<InvoiceServiceItemDetail>();
    //     this.itemInvoice.invoiceServiceDetails = new Array<InvoiceServiceDetail>();
    //     this.modalReference = this.common.OpenNgbModal(this.loadmodalContent, false, true, null, 'lg');
    //   }
    // }
  }
}
