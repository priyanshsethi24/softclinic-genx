import { Routes, RouterModule } from "@angular/router";
import { ItemCategorysComponent } from "./componets/item-categorys/item-categorys.component";
import { ItemCategorysDetailComponent } from "./componets/item-categorys/item-categorys-detail.component";
import { NgModule } from "@angular/core";
import { EntryComponent } from "./componets/entry-component";
import { ItemComponent } from "./componets/item/item.component";
import { ItemDetailComponent } from "./componets/item/item-detail.component";
import { StorageconditionsComponent } from "./componets/storageconditions/storageconditions.component";
import { StorageconditionsDetailComponent } from "./componets/storageconditions/storageconditions-detail.component";
import { ManufacturevendorsComponent } from "./componets/manufacturevendors/manufacturevendors.component";
import { ManufacturevendorsDetailComponent } from "./componets/manufacturevendors/manufacturevendors-detail.component";
import { Authguard } from "pck-general-components";
import { StoremasterComponent } from "./componets/storemaster/storemaster.component";
import { OpeningStockListComponent } from "./componets/openingstock/opening-stock-list.component";
import { GoodsReceiptDetailComponent } from "./componets/purchaseorder/goods-receipt-detail.component";
import { GoodsReceiptListComponent } from "./componets/purchaseorder/goods-receipt-list/goods-receipt-list.component";
import { StockAdjustmentComponent } from "./componets/stock-adjustment/stock-adjustment.component";
import { StockAdjustmentDetailComponent } from "./componets/stock-adjustment/stock-adjustment-detail/stock-adjustment-detail.component";
import { ProcurementTaxListComponent } from "./componets/procurement-tax/procurement-tax-list.component";
import { PurchaseReturnComponent } from "./componets/purchase-return/purchase-return.component";
import { AddPurchaseReturnComponent } from "./componets/purchase-return/add-purchase-return/add-purchase-return.component";
import { ViewPurchaseReturnComponent } from "./componets/purchase-return/view-purchase-return/view-purchase-return.component";
import { CurrentStockSummaryComponent } from "./componets/reports/current-stock-summary/current-stock-summary.component";
import { CurrentStockDetailsComponent } from "./componets/reports/current-stock-details/current-stock-details.component";
import { GstReportsComponent } from "./componets/reports/gst-reports/gst-reports.component";
import { StockTransferComponent } from "./componets/stock-transfer/stock-transfer.component";
import { StockTransferDetailComponent } from "./componets/stock-transfer/stock-transfer-detail/stock-transfer-detail.component";
import { StockConsumptionComponent } from "./componets/stock-consumption/stock-consumption.component";
import { StockConsumptionDetailComponent } from "./componets/stock-consumption/stock-consumption-detail.component";
import { PurchaseorderListComponent } from "./componets/purchaseorderwithrequisition/purchaseorder-list.component";
import { PurchaseorderDetailComponent } from "./componets/purchaseorderwithrequisition/purchaseorder-detail.component";
import { OpeningStockDetailComponent } from "./componets/openingstock/opening-stock-detail.component";
import { GoodsReceiptPurchaseListComponent } from "./componets/purchaseorder/goods-receipt-purchase-list/goods-receipt-purchase-list.component";
import { PurchaseItemGrnComponent } from "./componets/purchaseorderwithrequisition/purchase-item-grn/purchase-item-grn.component";
import { ItemledserComponent } from "./componets/itemledser/itemledser.component";
import { StockConsumptionRequestComponent } from "./componets/stock-consumption-request/stock-consumption-request.component";
import { StockConsumptionRequestDetailComponent } from "./componets/stock-consumption-request/stock-consumption-request-detail/stock-consumption-request-detail.component";
import { StockTransferRequestComponent } from "./componets/stock-transfer-request/stock-transfer-request.component";
import { StockTransferRequestDetailComponent } from "./componets/stock-transfer-request/stock-transfer-request-detail/stock-transfer-request-detail.component";
import { StockExpiryReportComponent } from "./componets/stock-expiry-report/stock-expiry-report.component";
import { PurchaseorderSummaryComponent } from "./componets/purchaseorder-summary/purchaseorder-summary.component";
import { PurchaseorderDetailsComponent } from "./componets/purchaseorder-details/purchaseorder-details.component";
import { GrnsummaryReportComponent } from "./componets/grnsummary-report/grnsummary-report.component";
import { GrndeatilsReportComponent } from "./componets/grndeatils-report/grndeatils-report.component";
import { PoRequisitionComponent } from "./componets/po-requisition/po-requisition.component";
import { PoRequisitionDetailComponent } from "./componets/po-requisition/po-requisition-detail/po-requisition-detail.component";
import { GrnreturndeatailsReportComponent } from "./componets/grnreturndeatails-report/grnreturndeatails-report.component";
import { GrnreturnsummaryReportComponent } from "./componets/grnreturnsummary-report/grnreturnsummary-report.component";
import { DispenseReporDetailsComponent } from "./componets/dispense-repor-details/dispense-repor-details.component";
import { StocktransferReportComponent } from "./componets/stocktransfer-report/stocktransfer-report.component";
import { StockintransferReportComponent } from "./componets/stockintransfer-report/stockintransfer-report.component";
import { SalesGstReportComponent } from "./componets/sales-gst-report/sales-gst-report.component";
import { PurchaseGstReportComponent } from "./componets/purchase-gst-report/purchase-gst-report.component";
import { InventoryDashboardComponent } from "./componets/inventory-dashboard/inventory-dashboard.component";
import { PurchaseRegisterReportComponent } from './componets/purchase-register-report/purchase-register-report.component';
import { SalesRegisterReportComponent } from './componets/sales-register-report/sales-register-report.component';
import { PurchaseVendorWiseComponent } from './componets/reports/purchase-vendor-wise/purchase-vendor-wise.component';
import { ItemLedgerReportComponent } from './componets/item-ledger-report/item-ledger-report.component';
import { ItemSummaryReportComponent } from './componets/item-summary-report/item-summary-report.component';
import { StockMinMaxReportComponent } from './componets/stock-min-max-report/stock-min-max-report.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "inventory-dashboard",
        component: InventoryDashboardComponent,
        data: {
          title: "SubMenu.InventoryDashboard",
          icon: "vsm-icon pe-7s-albums",
          aclModule: ["Inventory Setup", "IE"],
        },
      },
      {
        path: "item-categorys",
        component: ItemCategorysComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemCategory",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Category", "CY"],
        },
      },
      {
        path: "item-categorys/create",
        component: ItemCategorysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemCategory",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Category", "CY"],
        },
      },
      {
        path: "item-categorys/edit/:id",
        component: ItemCategorysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemCategory",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Category", "CY"],
        },
      },
      {
        path: "item",
        component: ItemComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Item",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item", "CX"],
        },
      },
      {
        path: "item/create",
        component: ItemDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Item",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item", "CX"],
        },
      },
      {
        path: "item/edit/:id",
        component: ItemDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Item",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item", "CX"],
        },
      },
      {
        path: "storagecondition",
        component: StorageconditionsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StorageCondition",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup"],
        },
      },
      {
        path: "storagecondition/create",
        component: StorageconditionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StorageCondition",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup"],
        },
      },
      {
        path: "storagecondition/edit/:id",
        component: StorageconditionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StorageCondition",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup"],
        },
      },
      {
        path: "manufacturevendors",
        component: ManufacturevendorsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CZ"],
        },
      },
      {
        path: "manufacturevendors/create",
        component: ManufacturevendorsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CZ"],
        },
      },
      {
        path: "manufacturevendors/edit/:id",
        component: ManufacturevendorsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CZ"],
        },
      },

      {
        path: "storemaster",
        component: StoremasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StoreMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Store Master", "DA"],
        },
      },
      {
        path: "storemaster/create",
        component: ManufacturevendorsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StoreMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Store Master", "DA"],
        },
      },
      {
        path: "storemaster/edit/:id",
        component: ManufacturevendorsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StoreMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Store Master", "DA"],
        },
      },
      {
        path: "itemledser",
        component: ItemledserComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemLedger",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Ledger", "FA"],
        },
      },
      {
        path: "stock-expiry-report",
        component: StockExpiryReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StockExpiryReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Expiry Report", "FL"],
        },
      },
      {
        path: "purchaseorder-summary",
        component: PurchaseorderSummaryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PurchaseorderSummary",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order Summary Report", "FN"],
        },
      },
      {
        path: "purchaseorder-details",
        component: PurchaseorderDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PurchaseorderDetails",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order Details Report", "FO"],
        },
      },
      {
        path: "grnsummary-report",
        component: GrnsummaryReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GRNSummaryReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "GRN Summary Report", "FQ"],
        },
      },
      {
        path: "grndetails-report",
        component: GrndeatilsReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GRNDetailsReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "GRN Details Report", "FR"],
        },
      },
      {
        path: "grnreturnsummary-report",
        component: GrnreturnsummaryReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GRNReturnSummuryReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "GRN Return Summary Report", "FW"],
        },
      },
      {
        path: "grnreturndetails-report",
        component: GrnreturndeatailsReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GRNReturnDetailsReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "GRN Return Details Report", "FX"],
        },
      },
      {
        path: "dispense-report-details",
        component: DispenseReporDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DispenseDetailsReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Dispense Report Details", "FZ"],
        },
      },
      {
        path: "StockTransferReport",
        component: StocktransferReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StockTransferReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer Report", "GA"],
        },
      },
      {
        path: "StockInTransferReport",
        component: StockintransferReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StockInTransferReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock In Transfer Report", "GC"],
        },
      },
      {
        path: "SaleGSTReport",
        component: SalesGstReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SaleGstReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Sale GST Report", "HE"],
        },
      },
      {
        path: "PurchaseGSTReport",
        component: PurchaseGstReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PurchaseGstReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase GST Report", "HF"],
        },
      },
      {
        path: "PurchaseRegisterReport",
        component: PurchaseRegisterReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PurchaseRegisterReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Register Report", "IK"],
        },
      },
      {
        path: "SalesRegisterReport",
        component: SalesRegisterReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SalesRegisterReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Sales Register Report", "IM"],
        },
      },
      {
        path: "PurchaseVendorWise",
        component: PurchaseVendorWiseComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PurchaseVendorWise",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Vendor Wise Report", "IP"],
        },
      },
      {
        path: "openingstock",
        component: OpeningStockListComponent,
        canActivate: [Authguard],
        data: {
          title: "OpeningStock.OpeningStockTitle",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CM"],
        },
      },
      {
        path: "openingstock/create",
        component: OpeningStockDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "OpeningStock.OpeningStockTitle",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CM"],
        },
      },
      {
        path: "openingstock/view/:id",
        component: OpeningStockDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "OpeningStock.OpeningStockTitle",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CM"],
        },
      },
      {
        path: "goods-receipt",
        component: GoodsReceiptPurchaseListComponent,
        canActivate: [Authguard],
        data: {
          title: "GoodsReceipt.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Goods Receipt Note", "CO"],
        },
      },
      {
        path: "goods-receipt/create",
        component: GoodsReceiptDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "GoodsReceipt.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Goods Receipt Note", "CO"],
        },
      },
      {
        path: "goods-receipt/edit/:id",
        component: GoodsReceiptDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "GoodsReceipt.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Goods Receipt Note", "CO"],
        },
      },
      {
        path: "stockadjustment",
        component: StockAdjustmentComponent,
        canActivate: [Authguard],
        data: {
          title: "StockAdjustment.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Adjustment", "CR"],
        },
      },
      {
        path: "stockadjustment/create",
        component: StockAdjustmentDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockAdjustment.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Adjustment", "CR"],
        },
      },
      {
        path: "stockadjustment/edit/:id",
        component: StockAdjustmentDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockAdjustment.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Adjustment", "CR"],
        },
      },
      {
        path: "tax-configuration",
        component: ProcurementTaxListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ProcurementTaxConfiguration",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Inventory Tax Configuration", "CP"],
        },
      },
      {
        path: "goods-receipt/view/:id/:ispurchase",
        component: GoodsReceiptDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "GoodsReceipt.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Goods Receipt Note", "CO"],
        },
      },
      {
        path: "purchasereturn",
        component: PurchaseReturnComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseReturn.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Return", "CQ"],
        },
      },
      {
        path: "purchasereturn/create/:id",
        component: AddPurchaseReturnComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseReturn.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Return", "CQ"],
        },
      },
      {
        path: "purchasereturn/view/:id",
        component: ViewPurchaseReturnComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseReturn.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Return", "CQ"],
        },
      },
      {
        path: "currentstocksummary",
        component: CurrentStockSummaryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.currentstocksummary",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Current Stock Summary Report", "CU"],
        },
      },

      {
        path: "currentstockdetails",
        component: CurrentStockDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.currentstockdetails",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Current Stock Details Report", "CV"],
        },
      },
      {
        path: "GstReports",
        component: GstReportsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GstReports",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Gst Report", "CW"],
        },
      },
      {
        path: "stocktransfer",
        component: StockTransferComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransfer.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "CS"],
        },
      },
      {
        path: "stocktransfer/create",
        component: StockTransferDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransfer.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "CS"],
        },
      },
      {
        path: "stocktransfer/edit/:id",
        component: StockTransferDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransfer.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "CS"],
        },
      },
      {
        path: "stocktransferrequest",
        component: StockTransferRequestComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransferRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FT"],
        },
      },
      {
        path: "stocktransferrequest/create",
        component: StockTransferRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransferRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FT"],
        },
      },
      {
        path: "stocktransferrequest/edit/:id/:isEdit",
        component: StockTransferRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockTransferRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FT"],
        },
      },
      {
        path: "porequisition",
        component: PoRequisitionComponent,
        canActivate: [Authguard],
        data: {
          title: "PORequisition.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FU"],
        },
      },
      {
        path: "porequisition/create",
        component: PoRequisitionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "PORequisition.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FU"],
        },
      },
      {
        path: "porequisition/edit/:id/:isEdit",
        component: PoRequisitionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "PORequisition.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Transfer", "FU"],
        },
      },
      {
        path: "stockconsumption",
        component: StockConsumptionComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumption.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "CT"],
        },
      },
      {
        path: "stockconsumption/create",
        component: StockConsumptionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumption.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "CT"],
        },
      },
      {
        path: "stockconsumption/edit/:id",
        component: StockConsumptionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumption.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "CT"],
        },
      },
      {
        path: "stockconsumptionrequest",
        component: StockConsumptionRequestComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumptionRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "FE"],
        },
      },
      {
        path: "stockconsumptionrequest/create",
        component: StockConsumptionRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumptionRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "FE"],
        },
      },
      {
        path: "stockconsumptionrequest/edit/:id/:isEdit",
        component: StockConsumptionRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "StockConsumptionRequest.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Consumption", "FE"],
        },
      },
      {
        path: "purchase-order",
        component: PurchaseorderListComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseOrder.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order", "CN"],
        },
      },
      {
        path: "purchase-order/create/:isPurchaseOrderRequestScreen",
        component: PurchaseorderDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseOrder.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order", "CN"],
        },
      },
      {
        path: "purchase-order/:type/:id/:isPurchaseOrderRequestScreen",
        component: PurchaseorderDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseOrder.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order", "CN"],
        },
      },
      {
        path: "purchase-order-request",
        component: PurchaseorderListComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseOrder.PurchaseOrderRequestTitle",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Purchase Order", "FV"],
        },
      },
      {
        path: "grn-initiate/:id",
        component: PurchaseItemGrnComponent,
        canActivate: [Authguard],
        data: {
          title: "PurchaseOrder.Title",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "CO"],
        },
      },
      {
        path: "itemLedgerReport",
        component: ItemLedgerReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemLedgerReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Ledger Report", "IT"],
        },
      },
      {
        path: "itemSummaryReport",
        component: ItemSummaryReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ItemSummaryReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Item Summary Report", "IU"],
        },
      },
      {
        path: "stockMinMaxReport",
        component: StockMinMaxReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StockMinMaxReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "Stock Min Max Report", "IZ"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InventoryServiceAppRoutingModule { }
