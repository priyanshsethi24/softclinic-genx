import { Component, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  ResourceTranslationService,
  TableActionColumn,
} from "pck-general-components";
import {
  GoodReceiptModel,
  ItemDetailModel,
} from "../../../models/goods-receipt-model";
import { PurchaseOrderModel } from "../../../models/purchase-order-model";
import { PurchaseOrderService } from "../../../services/purchase-order-service";
import { SharedService } from "../../../services/shared.service";
import { PurchaseDynamicItemListComponent } from "./purchase-dynamic-item-list/purchase-dynamic-item-list.component";
import jwt_decode from "jwt-decode";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { RejectedResponse } from "pck-api";
import { ItemBatchInfoModel } from "../../../models/goods-receipt-model";
@Component({
  selector: "invt-purchase-item-grn",
  templateUrl: "./purchase-item-grn.component.html",
  styleUrls: ["./purchase-item-grn.component.css"],
})
export class PurchaseItemGrnComponent implements OnInit {
  private getdataComponent: PurchaseDynamicItemListComponent;
  @ViewChild("itemDetail") set objectiveSearchcontent(content: PurchaseDynamicItemListComponent
  ) {
    if (content && !this.getdataComponent) {
      this.getdataComponent = content;
    }
  }

  @ViewChild("ItemTable", { static: true })
  public ItemTable: InlineEditableTableComponent;
  item: any = []; //PurchaseOrderModel;
  itemGRN: GoodReceiptModel = new GoodReceiptModel();
  itemStock: ItemDetailModel = new ItemDetailModel();
  itemBt: ItemBatchInfoModel = new ItemBatchInfoModel();
  selectedTabIndex: number = 0;
  data: any;
  documentStatusData: any;
  storeData: any;
  facilityData: any;
  vendorData: any;
  itemData: any;
  uomData: any;
  taxData: any;
  generatlTab: string;
  itemTab: string;
  formGroup: FormGroup;
  private regex: RegExp = new RegExp(/^[0-9.*()\-{}%<:>\[\]\/]*?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];

  totalcount: number = 0;
  purdata: any = [];
  uniqueData: any = [];

  fileNameOfPdf: string;
  pdfSrc: any;
  is64string: boolean;

  columns = [
    { columnDef: "id", header: "Add", custom: "2" },
    { columnDef: "itemName", header: "Item Name", custom: "" },
    { columnDef: "uomName", header: "UoM", custom: "" },
    { columnDef: "batchNumber", header: "Batch Number", custom: "3" },
    { columnDef: "expiryDateShow", header: "Expiry Date", custom: "3" },
    { columnDef: "batchMrp", header: "MRP", custom: "1", number: "3" },
    {
      columnDef: "batchSellingPrice",
      header: "Selling Price",
      custom: "3",
      number: "1",
    },
    { columnDef: "receivedQty", header: "Quantity", custom: "3" },
    { columnDef: "totalQty", header: "PO Quantity", custom: "" },
    { columnDef: "purchaseRate", header: "Purchase Rate", custom: "" },
    { columnDef: "purchaseAmount", header: "Purchase Amount", custom: "" },
    { columnDef: "taxStructureName", header: "Tax Structure", custom: "" },
    { columnDef: "discountPer", header: "Disc. %", custom: "" },
    { columnDef: "discountAmount", header: "Disc. Amt", custom: "" },
    { columnDef: "discountPerTwo", header: "Disc. % Two", custom: "" },
    { columnDef: "discountAmountTwo", header: "Disc. Amt Two", custom: "" },
    { columnDef: "netAmount", header: "Net Amt", custom: "" },
  ];

  actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Delete",
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return row.result;
      },
    },
  ];

  isSaving: boolean = false;

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private sharedservice: SharedService,
    private route: ActivatedRoute,
    public commonmethod: CommonMethod,
    public goodsReceiptService: GoodsReceiptService,
    public purchaseOrderService: PurchaseOrderService) { }

  ngOnInit(): void {
    this.generatlTab = this.translationService.translate(
      "GoodsReceipt.General"
    );
    this.itemTab = this.translationService.translate(
      "GoodsReceipt.ItemDetails"
    );
    this.BindFormgroup();

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.itemGRN.preparedBy = decoded.UserId;

    this.route.params.subscribe(async (params) => {
      var id = params["id"];
      if (id) {
        this.itemGRN.itemDetail = [];
        await this.getPurchaseData(id);

        //this.bindcompo();
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      facilityId: new FormControl("", Validators.required),
      storeId: new FormControl("", Validators.required),
      documentDate: new FormControl("", Validators.required),
      vendorId: new FormControl("", Validators.required),
      supplierType: new FormControl("", Validators.required),
      grnType: new FormControl("", Validators.required),
      documentStatus: new FormControl("", Validators.required),
      invoiceDate: new FormControl(null),
      invoiceNumber: new FormControl("", Validators.required),
      challanNumber: new FormControl(null),
      challanDate: new FormControl(null),
      vendorAddress: new FormControl(null),
      billTo: new FormControl(null),
      shipTo: new FormControl(null),
      paymentTerm: new FormControl(null),
      dueDate: new FormControl(null),
      creditDays: new FormControl(null),
      priceMatrix: new FormControl(null),
      billingStructure: new FormControl(null),
      remarks: new FormControl(null),
    });
  }

  private async getPurchaseData(id) {
    await this.purchaseOrderService
      .getPurchaseReturnData(id)
      .then((response) => {
        this.item = response;

        this.itemGRN.vendorId = response.vendorId;
        this.itemGRN.supplierType = response.vendorType;
        this.itemGRN.storeId = response.storeId;
        this.itemGRN.documentDate = new Date();
        this.itemGRN.dueDate = new Date();
        this.itemGRN.documentStatus = "DOCUMENTAPPROVED";
        this.itemGRN.grnType = "REGULAR";
        this.itemGRN.facilityId = response.facilityId;

        this.totalcount = this.item.purchaseorderdetail.length;
        var items = this.item.purchaseorderdetail.map((x) => x.itemId);
        var alluoms = this.item.purchaseorderdetail.map((x) => x.uomId);
        this.BindMasterData(items, alluoms).then(() => {
          this.item.purchaseorderdetail.forEach((element) => {
            const uom = this.uomData.find((x) => x.id == element.uomId);
            if (uom) {
              element.uomName = uom.displayName;
            }

            const txName = this.taxData.find(
              (x) => x.id == element.taxStructure
            );
            if (txName) {
              element.taxStructureName = txName.displayName;
            }

            const itmname = this.itemData.find((x) => x.id == element.itemId);
            if (itmname) {
              element.itemName = itmname.displayName;
              element.itemCode = itmname.code;
            }

            element.batchNumber = "";
            element.expiryDate = "";
            element.batchMrp = "";
            element.batchQuantity = "";
            element.batchSellingPrice = "";
            element.totalQty = element.receivedQty;
          });
          this.purdata = this.item.purchaseorderdetail;
        });
      });
  }
  onRowEdit(event) {
    console.log(event.target.value);
  }

  private BindMasterData(itemids, uomids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getItemsData(
          "id in (" + itemids + ")",
          "id,displayName,name,code"
        ),
        this.sharedservice.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + uomids + ")",
          "id,name,displayName",
          true
        ),
        this.sharedservice.gettaxs("", ""),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        current.taxData = response[2].value;
        resolve();
      });
    });
  }

  numberOnly(event, param) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (param.resultType == "NUMERIC") {
      if (next && !next.match(this.regex)) {
        if (event.key == "Shift") {
        } else {
          event.preventDefault();
        }
      }
    }
  }

  onBackClick() {
    this.router.navigate(["inventory/goods-receipt"]);
  }

  save(event) {
    if (this.isSaving) return;
    
    this.isSaving = true;
    
    if (!this.itemGRN.invoiceDate) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceDate")
      );
      this.isSaving = false;
      return;
    }

    if (!this.itemGRN.invoiceNumber) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.FillInvoiceNumber")
      );
      this.isSaving = false;
      return;
    }
    this.itemGRN.documentStatus = "POINITIATE";

    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      this.isSaving = false;
      return;
    }

    let check: number = 0;
    this.purdata.forEach((element) => {
      if (element.batchSellingPrice == "" ||
        element.batchNumber == "" ||
        element.expiryDate == "" ||
        element.batchMrp == "" ||
        element.batchSellingPrice == "" ||
        element.receivedQty == ""
      ) {
        check = check + 1;
      }
    });

    if (check > 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("OpeningStock.ItemDetailEmpty")
      );
      this.isSaving = false;
      return false;
    }

    const invalidData = this.purdata.find((x) => x.receivedQty <= 0);
    if (invalidData) {
      this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.Invalidqty"));
      this.isSaving = false;
      return false;
    }

    this.uniqueData = [...new Set(this.purdata.map((item) => item.itemId))];
    this.uniqueData.forEach((element: any) => {
      const singleentry = this.purdata.find((x) => x.itemId == element);

      this.itemStock = new ItemDetailModel();
      this.itemStock.itemBatch = [];
      this.itemStock.itemId = singleentry.itemId;
      this.itemStock.itemCode = singleentry.itemCode;
      this.itemStock.itemName = singleentry.itemName;
      this.itemStock.itemCode = singleentry.itemCode;
      this.itemStock.itemCategory = singleentry.itemCategory;
      this.itemStock.uomId = singleentry.uomId;
      this.itemStock.uomName = singleentry.uomName;
      this.itemStock.batchTracked = true;
      this.itemStock.freeOfCharge = false;
      //this.itemStock.itemFreeOnId = '';
      this.itemStock.taxStructure = singleentry.taxStructure;
      this.itemStock.taxStructureName = singleentry.taxStructureName;
      this.itemStock.taxPercentage = singleentry.taxPercentage;
      this.itemStock.discountPer = singleentry.discountPer;
      this.itemStock.discountAmount = singleentry.discountAmount;
      this.itemStock.discountPerTwo = singleentry.discountPerTwo;
      this.itemStock.discountAmountTwo = singleentry.discountAmountTwo;
      this.itemStock.purchaseRate = singleentry.purchaseRate;
      this.itemStock.purchaseAmount = singleentry.purchaseRate * singleentry.receivedQty;
      this.itemStock.itemMrp = singleentry.batchMrp;
      this.itemStock.sellingPrice = singleentry.batchSellingPrice;

      var totalReceivedQty: number = 0;
      var totalPurchaseAmt: number = 0;
      var taxAmount: number = 0;

      let allbatch: any = [];
      allbatch = this.purdata.filter((x) => x.itemId === element);
      allbatch.forEach((row) => {
        this.itemBt = new ItemBatchInfoModel();
        this.itemBt.batchNumber = row.batchNumber;
        this.itemBt.expiryDate = row.expiryDate;
        this.itemBt.batchQuantity = row.receivedQty;
        this.itemBt.batchRate = row.purchaseRate;
        this.itemBt.batchMrp = row.batchMrp;
        this.itemBt.batchSellingPrice = row.batchSellingPrice;
        this.itemBt.discountPer = row.discountPer
        this.itemBt.discountAmount = row.discountAmount
        this.itemBt.discountPerTwo = row.discountPerTwo
        this.itemBt.discountAmountTwo = row.discountAmountTwo
        if (row.expiryDate != null) {
          var month = new Date(row.expiryDate).toLocaleString("en-us", {
            month: "short",
          });
          var year = new Date(row.expiryDate).getFullYear().toString();
          if (year == "NaN") {
            row.expiryDateShow = "";
          } else {
            row.expiryDateShow = month + "/" + year;
          }
        }
        this.itemBt.expiryDateShow = row.expiryDateShow;

        // let txamt = Number(this.itemBt.batchRate) * ((Number(singleentry.taxPercentage) / 100));
        let txamt = 0;
        if (this.itemStock.discountPerTwo) {
          let discOneAmt =
            Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
            (Number(this.itemBt.batchRate) *
              Number(this.itemBt.batchQuantity) *
              Number(this.itemBt.discountPer)) /
            100;
          let discTwoAmt =
            discOneAmt -
            (discOneAmt * Number(this.itemBt.discountPerTwo)) / 100;
          txamt = discTwoAmt * (singleentry.taxPercentage / 100);
          this.itemBt.discountAmount = discOneAmt.toString();
          this.itemBt.discountAmountTwo = discTwoAmt.toString();
        } else {
          txamt =
            (Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
              (Number(this.itemBt.batchRate) *
                Number(this.itemBt.batchQuantity) *
                Number(this.itemBt.discountPer)) /
              100) *
            (singleentry.taxPercentage / 100);
        }
        this.itemBt.taxAmount = Number(txamt.toFixed(3));
        this.itemBt.directEdit = 0;
        this.itemBt.itemTax = singleentry.taxPercentage;

        let netAmount: number = 0;
        // this.itemBt.discountAmount = Number((((Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity)) * Number(this.itemStock.discountPer)) / 100)).toFixed(3)
        //this.itemBt.discountAmount = this.itemStock.discountPer;
        if (this.itemBt.discountPerTwo) {
          //this.itemBt.discountAmountTwo = this.itemStock.discountPerTwo;
          netAmount =
            Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
            (Number(this.itemBt.batchRate) *
              Number(this.itemBt.batchQuantity) *
              Number(this.itemBt.discountPer)) /
            100 -
            (Number(this.itemBt.batchRate) *
              Number(this.itemBt.batchQuantity) *
              Number(this.itemBt.discountPerTwo)) /
            100 +
            (Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
              (Number(this.itemBt.batchRate) *
                Number(this.itemBt.batchQuantity) *
                Number(this.itemBt.discountPer)) /
              100 -
              (Number(this.itemBt.batchRate) *
                Number(this.itemBt.batchQuantity) *
                Number(this.itemBt.discountPerTwo)) /
              100) *
            (singleentry.taxPercentage / 100);
        } else {
          netAmount =
            Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
            (Number(this.itemBt.batchRate) *
              Number(this.itemBt.batchQuantity) *
              Number(this.itemBt.discountPer)) /
            100 +
            (Number(this.itemBt.batchRate) * Number(this.itemBt.batchQuantity) -
              (Number(this.itemBt.batchRate) *
                Number(this.itemBt.batchQuantity) *
                Number(this.itemBt.discountPer)) /
              100) *
            (singleentry.taxPercentage / 100);
        }

        this.itemBt.netAmount = netAmount;
        this.itemBt.stockItemCode = singleentry.itemCode;

        totalReceivedQty = totalReceivedQty + Number(this.itemBt.batchQuantity);
        totalPurchaseAmt = totalPurchaseAmt + Number(this.itemBt.batchRate);
        taxAmount =
          taxAmount +
          Number(this.itemBt.batchRate) *
          Number(this.itemBt.batchQuantity) *
          (singleentry.taxPercentage / 100);
        this.itemStock.itemBatch.push(this.itemBt);
      });

      // this.itemStock.purchaseAmount = totalPurchaseAmt;
      this.itemStock.receivedQty = totalReceivedQty;
      this.itemStock.acceptedQty = totalReceivedQty;
      this.itemStock.rejectedQty = 0;
      this.itemStock.taxAmount = taxAmount;

      this.itemGRN.itemDetail.push(this.itemStock);
    });

    this.itemGRN.documentDate = new Date();
    console.log("vvvv--" + JSON.stringify(this.itemGRN));

    this.saveGRN(this.itemGRN);
  }

  saveGRN(data) {
    this.goodsReceiptService.create(data).then(
      (response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.onBackClick();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
        this.isSaving = false;
      }
    );
  }
}
