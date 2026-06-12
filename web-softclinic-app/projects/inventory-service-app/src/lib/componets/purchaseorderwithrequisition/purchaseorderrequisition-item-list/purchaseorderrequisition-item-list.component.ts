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
  InlineEditableTableComponent,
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
import { ro } from 'date-fns/locale';

@Component({
  selector: 'invt-purchaseorderrequisition-item-list',
  templateUrl: './purchaseorderrequisition-item-list.component.html',
  styleUrls: ['./purchaseorderrequisition-item-list.component.css']
})
export class PurchaseorderrequisitionItemListComponent implements OnInit {

  @ViewChild("listTable", { static: true })
  public tableComponent: InlineEditableTableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("modalContents", { static: true }) modalContents: TemplateRef<any>;
  @ViewChild("loadmodalContent", { static: true }) loadmodalContent: TemplateRef<any>;

  @Input() item: ItemDetailModel[];
  @Input() formGroup: FormGroup;
  @Input() itemcheck: PurchaseOrderModel;
  @Input() disableLoadRequisitionButton: boolean = false;
  itemStock: ItemDetailModel;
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
  taxPercentage: any = 0;

  constructor(public translationService: ResourceTranslationService,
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
    if(!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
    console.log(this.item);
  }

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "edit",
    //   title: "Common.Edit",
    //   click: (row: any) => {
    //     // this.redirectToEdit(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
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
    if(!this.itemcheck.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("RegistrationType.Facilityreq")
      );
      return;
    }
    if(!this.itemcheck.storeId || !this.itemcheck.vendorId) {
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
      if ((element.itemFreeOnId == undefined) || (element.itemFreeOnId && element.itemFreeOnId == "00000000-0000-0000-0000-000000000000")) {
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

  OnloadModalClose(event) {
    this.modalReference.close("loadmodalContent");
    this.updatePOTable(event);
  }

  updatePOTable(services: any[]) {
    console.log(this.item)
    console.log(services);
    if(services.length > 0) {
      services.forEach((element) => {
        let item = new ItemDetailModel();
        item.itemId = element.itemId;
        item.itemName = element.itemName;
        item.receivedQty = 0;
        item.approvedQty = element.approvedQty;
        item.uomId = element.uomId;
        item.uomName = element.uomName;
        item.itemCategory = element.itemCategory;
        item.taxStructure = element.taxStructure;
        item.taxPercentage = element.taxPercentage;
        item.purchaseRate = "0";
        this.latestPurchasedate(item);
        item.taxAmtValue = 0;
        item.purchaseAmount = 0;
        item.taxableValue = 0;
        this.item.push(item)
      })
    }
    this.tableComponent.refresh();
  }

  latestPurchasedate(item: ItemDetailModel) {
    this.sharedservice.getLatestPurchaseRate(item.itemId)
      .then((response: any) => {

        item.purchaseRate = response.body.latestPurchaseRate;
        console.log("purchaseRate", item.purchaseRate)
      });
  }

  OnModalContentClose(event) {
    if(event == "close") {
      this.modalReference.close();
    }
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {

          // this.CalculateData(this.item);
          this.processItem().then(() => {
            console.log(this.item)
            resolve(this.item);
          })

          if(this.item.length > 0) {
            this.tableComponent.bindFooterRow(
              () =>
                new Promise((resolve) => {
                  const footerRow = this.calculateFooterRow(
                    this.tableComponent.dataSource.data
                  );
                  resolve(footerRow);
                })
            );
          }

          this.validateRows();
        })
    );
  }

  validateRows() {
    this.tableComponent.validateRow = ((row) => {
      if(row.receivedQty > row.approvedQty) {
        return this.translationService.translate("PORequisition.POQtyValidation");
      }

      if(row.receivedQty <= '0.000' || row.receivedQty <= '0') {
        return this.translationService.translate("PORequisition.poqtyval");
      }

      if(row.purchaseRate == '0.000' || row.purchaseRate == '0') {
        return this.translationService.translate("PORequisition.PurchaseRateVal");
      }

      if (row.discountPer && Number(row.discountPer) > 100) {
        return this.translationService.translate("PORequisition.DiscountPerVal");
      }

      if (row.discountPerTwo && Number(row.discountPerTwo) > 100) {
        return this.translationService.translate("PORequisition.DiscountPerVal");
      }

      if (row.discountAmount && Number(row.discountAmount) > Number(row.purchaseAmount)) {
        return this.translationService.translate("PORequisition.DiscountAmountVal");
      }

      if (row.discountAmountTwo && Number(row.discountAmountTwo) > Number(row.purchaseAmount)) {
        return this.translationService.translate("PORequisition.DiscountAmountVal");
      }
    });
  }

  processItem(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      await this.processData();
      resolve();
    })
  }

  processData() {
    var items = this.item.map((x) => x.itemId);
    var alluoms = this.item.map((x) => x.uomId);
    if(items.length > 0) {
      this.ItemMasterData(items, alluoms).then(() => {
        console.log(this.item);
        this.item.forEach((element) => {
          console.log(element);
          const uom = this.uomData.find((x) => x.id == element.uomId);
          if(uom) {
            element.uomName = uom.displayName;
          }

          const txName = this.taxData.find(
            (x) => x.id == element.taxStructure
          );
          console.log(txName);
          if(txName) {
            element.taxStructureName = txName.displayName;
            //  element.taxPercent = txName.
          }

          element.purchaseAmount = element.purchaseAmount != "NaN" ? Number(element.purchaseAmount).toFixed(2) : 0;
          //element.receivedQty = Number(element.receivedQty).toFixed(3);
          // element.purchaseRate = element.purchaseRate != "NaN" ? Number(element.purchaseRate).toFixed(3) : "";
          if(!element.discountAmount) {
            element.discountAmount = String(0);
            element.taxableValue = Number(
              Number(element.purchaseAmount) -
              Number(element.discountAmount)
            ).toFixed(3);
          } else {
            element.taxableValue = Number(
              Number(element.purchaseAmount) -
              Number(element.discountAmount)
            ).toFixed(3);
          }
          if(!element.discountAmountTwo) {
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
            if(element.taxAmtValue) {
              element.taxAmtValue = element.taxAmtValue != "NaN" ? Number(element.taxAmtValue).toFixed(2) : 0;
            } else {
              element.taxAmtValue = Number(
                ((element.purchaseAmount -
                  Number(element.discountAmount) -
                  Number(element.discountAmountTwo)) *
                  element.taxPercentage) /
                100
              ).toFixed(3);
            }
          }
          if(element.taxAmtValue) {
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
          if(catName) {
            element.itemCategoryName = catName.displayName;
          }

          const itemInfo = this.itemData.find(
            (x) => x.id == element.itemId
          );
          if(itemInfo) {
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
        });
      })
    }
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
      if(data.taxAmtValue == undefined) {
        footerRow.taxAmtValue +=
          ((data.purchaseRate * data.receivedQty - data.discountAmount) *
            data.taxPercentage) /
          100;
      } else {
        footerRow.taxAmtValue += parseFloat(data.taxAmtValue);
      }
      if(data.grandTotal == undefined) {
        if(data.netAmount && data.taxAmount) {
          footerRow.grandTotal += (parseFloat(data.netAmount) + parseFloat(data.taxAmount));
        }
      } else {
        footerRow.grandTotal += parseFloat(data.grandTotal);
      }
      if(data.taxableValue == undefined) {
        // footerRow.taxableValue += (((data.purchaseRate * data.receivedQty) - data.discountAmount) * data.taxPercentage) / 100;
        footerRow.taxableValue += data.netAmount;
      } else {
        footerRow.taxableValue += parseFloat(data.taxableValue);
      }
      footerRow.purchaseAmount += parseFloat(data.purchaseAmount);
      footerRow.receivedQty += parseFloat(data.receivedQty);

      if(data.discountAmount) {
        footerRow.discountAmount += parseFloat(data.discountAmount);
      }

      if(data.discountAmountTwo) {
        footerRow.discountAmountTwo += parseFloat(data.discountAmountTwo);
      }
      // footerRow.inoviceTax += parseFloat(data.inoviceTaxFooter);
      // footerRow.inoviceDiscount += parseFloat(data.inoviceDiscountFooter);
      // footerRow.inoviceNetAmount += parseFloat(data.inoviceNetAmountFooter);
      // footerRow.inovicePaidAmount += parseFloat(data.inovicePaidAmountFooter);
      // footerRow.inoviceDueAmount += parseFloat(data.inoviceDueAmountFooter);
    });

    for(const key in footerRow) {
      if (footerRow[key] == undefined || footerRow[key] == null || footerRow[key].toString() == "NaN") {
        footerRow[key] = 0
      }
      footerRow[key] = this._decimalPipe.transform(Number(footerRow[key]), "1.3-3");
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
      if(element.discountPer) {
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
    if(editindex >= 0) {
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
    this.item = this.item.filter(x => x.itemFreeOnId !== row.itemId);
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
    var editindex = this.item.findIndex((x) => x == data);
    if(editindex >= 0) {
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
      if(element.discountPer) {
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
    if(!this.itemcheck.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("RegistrationType.Facilityreq")
      );
      return;
    }
    if(!this.itemcheck.storeId || !this.itemcheck.vendorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.StoreVendorReq")
      );
      return;
    }
    this.modalReference = this.common.OpenNgbModal(this.loadmodalContent, false, true, null, 'lg');
  }

  onRateValueChange(event, row) {
    row.purchaseRate = event.srcElement.value;
    row.purchaseAmount = Number(Number(row.receivedQty) * Number(event.srcElement.value)).toFixed(3);
    row.taxAmtValue = (row.purchaseAmount * row.taxPercentage) / 100;
    row.taxAmtValue = Number(Number(row.taxAmtValue).toFixed(3));
    row.displayNetAmount = (Number(row.purchaseAmount) + Number(row.taxAmtValue)).toFixed(3);

    if(row.discountPer) {
      if(row.discountPerTwo) {
        row.discountAmount = Number((Number(row.purchaseAmount) * Number(row.discountPer)) / 100).toFixed(3);
        row.discountAmountTwo = Number(((Number(row.purchaseAmount) - Number(row.discountAmount)) * Number(row.discountPerTwo)) / 100).toFixed(3);
        row.taxAmtValue = ((Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)) * Number(row.taxPercentage)) / 100;
        row.taxAmtValue = Number(Number(row.taxAmtValue).toFixed(3));
        row.displayNetAmount = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo) + Number(row.taxAmtValue)).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      } else {
        row.discountAmount = Number(
          (Number(row.purchaseAmount) *
            Number(row.discountPer)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmount) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      }
    } else {
      if(row.discountPerTwo) {
        row.discountAmountTwo = Number(
          (Number(row.purchaseAmount) *
            Number(row.discountPerTwo)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmountTwo)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmountTwo) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmountTwo)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      } else {
        row.taxAmtValue =
          (row.purchaseAmount * row.taxPercentage) / 100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      }
    }
  }

  onTextValueChange(field, event, row) {
    row[field] = event.srcElement.value;
    if(field == "discountPer") {
      if(row.discountPerTwo) {
        row.discountAmount = Number(
          (Number(row.purchaseAmount) *
            Number(row.discountPer)) /
          100
        ).toFixed(3);
        row.discountAmountTwo = Number(
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount)) *
            Number(row.discountPerTwo)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount) -
            Number(row.discountAmountTwo)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmount) -
          Number(row.discountAmountTwo) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      } else {
        row.discountAmount = Number(
          (Number(row.purchaseAmount) *
            Number(row.discountPer)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmount) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      }
    } else if(field == "receivedQty") {
      if(row.purchaseRate) {
        row.purchaseAmount = Number(
          Number(row.receivedQty) *
          Number(row.purchaseRate)
        ).toFixed(3);
      }
      if(row.discountPer) {
        if(row.discountPerTwo) {
          row.discountAmount = Number(
            (Number(row.purchaseAmount) *
              Number(row.discountPer)) /
            100
          ).toFixed(3);
          row.discountAmountTwo = Number(
            ((Number(row.purchaseAmount) -
              Number(row.discountAmount)) *
              Number(row.discountPerTwo)) /
            100
          ).toFixed(3);
          row.taxAmtValue =
            ((Number(row.purchaseAmount) -
              Number(row.discountAmount) -
              Number(row.discountAmountTwo)) *
              Number(row.taxPercentage)) /
            100;
          row.taxAmtValue = Number(
            Number(row.taxAmtValue).toFixed(3)
          );
          row.displayNetAmount = (
            Number(row.purchaseAmount) -
            Number(row.discountAmount) -
            Number(row.discountAmountTwo) +
            Number(row.taxAmtValue)
          ).toFixed(3);
          row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)).toFixed(3);
          row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
        } else {
          row.discountAmount = Number(
            (Number(row.purchaseAmount) *
              Number(row.discountPer)) /
            100
          ).toFixed(3);
          row.taxAmtValue =
            ((Number(row.purchaseAmount) -
              Number(row.discountAmount)) *
              Number(row.taxPercentage)) /
            100;
          row.taxAmtValue = Number(
            Number(row.taxAmtValue).toFixed(3)
          );
          row.displayNetAmount = (
            Number(row.purchaseAmount) -
            Number(row.discountAmount) +
            Number(row.taxAmtValue)
          ).toFixed(3);
          row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount)).toFixed(3);
          row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
        }
      } else {
        if(row.discountPerTwo) {
          row.discountAmountTwo = Number(
            (Number(row.purchaseAmount) *
              Number(row.discountPerTwo)) /
            100
          ).toFixed(3);
          row.taxAmtValue =
            ((Number(row.purchaseAmount) -
              Number(row.discountAmountTwo)) *
              Number(row.taxPercentage)) /
            100;
          row.taxAmtValue = Number(
            Number(row.taxAmtValue).toFixed(3)
          );
          row.displayNetAmount = (
            Number(row.purchaseAmount) -
            Number(row.discountAmountTwo) +
            Number(row.taxAmtValue)
          ).toFixed(3);
          row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmountTwo)).toFixed(3);
          row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
        } else {
          row.taxAmtValue =
            (row.purchaseAmount * row.taxPercentage) /
            100;
          row.taxAmtValue = Number(
            Number(row.taxAmtValue).toFixed(3)
          );
          row.displayNetAmount = (
            Number(row.purchaseAmount) +
            Number(row.taxAmtValue)
          ).toFixed(3);
          row.taxableValue = (Number(row.purchaseAmount)).toFixed(3);
          row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
        }
      }

    } else if(field == "discountAmount") {
      row.discountPer = Number(
        (Number(row.discountAmount) * 100) /
        Number(row.purchaseAmount)
      ).toFixed(3);
      row.taxAmtValue =
        ((Number(row.purchaseAmount) -
          Number(row.discountAmount)) *
          Number(row.taxPercentage)) /
        100;
      row.taxAmtValue = Number(
        Number(row.taxAmtValue).toFixed(3)
      );
      row.displayNetAmount = (
        Number(row.purchaseAmount) -
        Number(row.discountAmount) +
        Number(row.taxAmtValue)
      ).toFixed(3);
      row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount)).toFixed(3);
      row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
    } else if(field == "discountPerTwo") {
      if(row.discountAmount) {
        row.discountAmountTwo = Number(
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount)) *
            Number(row.discountPerTwo)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmount) -
            Number(row.discountAmountTwo)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmount) -
          Number(row.discountAmountTwo) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      } else {
        row.discountAmountTwo = Number(
          (Number(row.purchaseAmount) *
            Number(row.discountPerTwo)) /
          100
        ).toFixed(3);
        row.taxAmtValue =
          ((Number(row.purchaseAmount) -
            Number(row.discountAmountTwo)) *
            Number(row.taxPercentage)) /
          100;
        row.taxAmtValue = Number(
          Number(row.taxAmtValue).toFixed(3)
        );
        row.displayNetAmount = (
          Number(row.purchaseAmount) -
          Number(row.discountAmountTwo) +
          Number(row.taxAmtValue)
        ).toFixed(3);
        row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmountTwo)).toFixed(3);
        row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
      }
    } else if(field == "discountAmountTwo") {
      row.discountPerTwo = Number(
        (Number(row.discountAmountTwo) * 100) /
        (Number(row.purchaseAmount) -
          Number(row.discountAmount))
      ).toFixed(3);
      row.taxAmtValue =
        ((Number(row.purchaseAmount) -
          Number(row.discountAmount) -
          Number(row.discountAmountTwo)) *
          Number(row.taxPercentage)) /
        100;
      row.taxAmtValue = Number(
        Number(row.taxAmtValue).toFixed(3)
      );
      row.displayNetAmount = (
        Number(row.purchaseAmount) -
        Number(row.discountAmount) -
        Number(row.discountAmountTwo) +
        Number(row.taxAmtValue)
      ).toFixed(3);
      row.taxableValue = (Number(row.purchaseAmount) - Number(row.discountAmount) - Number(row.discountAmountTwo)).toFixed(3);
      row.grandTotal = Number(Number(row.taxAmtValue) + Number(row.taxableValue)).toFixed(3);
    }
  }

  onRowEditBind(row) {
    console.log(row)
    if(!row.taxStructure || row.taxStructure == null) {
      this.openModal(row)
    }
  }

  onRowEditClick(row) {
    console.log(row)
    row.receivedQty = Number(row.receivedQty).toFixed(3);
    row.purchaseRate = row.purchaseRate != "NaN" ? Number(row.purchaseRate).toFixed(3) : "";
    this.tableComponent.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const footerRow = this.calculateFooterRow(this.tableComponent.dataSource.data);
          resolve(footerRow);
        })
    );
    this.tableComponent.refresh();
  }

  openModal(row) {
    this.itemStock = row;
    this.modalReference = this.common.OpenNgbModal(
      this.modalContents,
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


  getItemNew(event) {
    //this.batchShow = 1;
    this.itemStock.itemId = event.itemId;
    this.itemStock.itemCode = event.itemCode;
    this.itemStock.uomId = event.uomId;
    this.itemStock.itemCategory = event.categoryId;

    this.itemStock.taxStructure = event.taxStructureId;
    const txName = this.taxData.find(
      (x) => x.id == this.itemStock.taxStructure
    );
    if(txName) {
      this.itemStock.taxStructure = txName.displayName;
      this.onTaxChange(txName.id);
    }
    this.taxPercentage = event.standardTaxValue;
    this.itemStock.taxPercentage = this.taxPercentage;

    var categoryda = this.categoryData.find((x) => x.id === event.categoryId);
    if(categoryda != undefined) {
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
    //this.goodsReceiptService.batchTrackedCheck.next(this.item);

    this.tableComponent.refresh()
  }

  onTaxChange(event) {
    this.itemStock.taxStructure = event;
  }

  OnModalContentCloses(row) {
    this.modalReference.close();
  }
}
