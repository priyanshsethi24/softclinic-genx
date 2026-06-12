import { DropzoneConfigInterface } from 'ngx-dropzone-wrapper';
import { NgModule, Optional, SkipSelf, ModuleWithProviders } from '@angular/core';
import { ItemCategorysComponent } from './componets/item-categorys/item-categorys.component';
import { ItemCategorysDetailComponent } from './componets/item-categorys/item-categorys-detail.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InventoryServiceAppRoutingModule } from './inventory-service-app-routing.module';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { ItemcategoryService } from './services/itemcategory-service';
import { EntryComponent } from './componets/entry-component';
import { ItemComponent } from './componets/item/item.component';
import { ItemDetailComponent } from './componets/item/item-detail.component';
import { ItemService } from './services/ItemService';
import { ItemStockComponent } from './componets/item/item-stock/item-stock.component';
import { ItemGeneralInformationComponent } from './componets/item/item-general-information/item-general-information.component';
import { ItemPurchaseSalesComponent } from './componets/item/item-purchase-sales/item-purchase-sales.component';
import { ItemAlternateItemsComponent } from './componets/item/item-alternate-items/item-alternate-items.component';
import { ItemSupplierComponent } from './componets/item/item-supplier/item-supplier.component';
import { StorageconditionsComponent } from './componets/storageconditions/storageconditions.component';
import { StorageconditionsDetailComponent } from './componets/storageconditions/storageconditions-detail.component';
import { StorageconditionService } from './services/storagecondition-service';
import { ManufacturevendorsComponent } from './componets/manufacturevendors/manufacturevendors.component';
import { ManufacturevendorsDetailComponent } from './componets/manufacturevendors/manufacturevendors-detail.component';
import { VendorregistrationinfoComponent } from './componets/manufacturevendors/vendorregistrationinfo/vendorregistrationinfo.component';
import { ManufacturevendorsService } from './services/manufacturevendors-service';
import { SharedService } from './services/shared.service';
import { OpeningstockService } from './services/openingstock-service';
import { StoremasterService } from './services/storemaster.service';
import { StoremasterComponent } from './componets/storemaster/storemaster.component';
import { StoremasterdetailComponent } from './componets/storemaster/storemasterdetail.component';
import { LocationService } from 'common-service-app';
import { OpeningStockListComponent } from './componets/openingstock/opening-stock-list.component';
import { OpeningStockDetailComponent } from './componets/openingstock/opening-stock-detail.component';
import { GoodsReceiptListComponent } from './componets/purchaseorder/goods-receipt-list/goods-receipt-list.component';
import { GoodsReceiptDetailComponent } from './componets/purchaseorder/goods-receipt-detail.component';
import { GoodsGeneralComponent } from './componets/purchaseorder/goods-general/goods-general.component';
import { GoodsItemListComponent } from './componets/purchaseorder/goods-item-list/goods-item-list.component';
import { GoodsItemsAddComponent } from './componets/purchaseorder/goods-items-add/goods-items-add.component';
import { GoodsReceiptService } from './services/goodsreceipt-service';
import { GoodsItemBatchComponent } from './componets/purchaseorder/goods-item-batch/goods-item-batch.component';
import { StockAdjustmentComponent } from './componets/stock-adjustment/stock-adjustment.component';
import { StockAdjustmentDetailComponent } from './componets/stock-adjustment/stock-adjustment-detail/stock-adjustment-detail.component';
import { StockAdjustmentGeneralComponent } from './componets/stock-adjustment/stock-adjustment-general/stock-adjustment-general.component';
import { StockAdjustmentItemListComponent } from './componets/stock-adjustment/stock-adjustment-item-list/stock-adjustment-item-list.component';
import { StockAjustmentService } from './services/stockadjustment-service';

import { ProcurementTaxListComponent } from './componets/procurement-tax/procurement-tax-list.component';
import { ProcurementTaxDetailComponent } from './componets/procurement-tax/procurement-tax-detail.component';
import { ProcurementTaxItemsComponent } from './componets/procurement-tax/procurement-tax-items/procurement-tax-items.component';
import { ProcurementTaxService } from './services/procurement-tax-service';
import { PurchaseReturnComponent } from './componets/purchase-return/purchase-return.component';
import { AddPurchaseReturnComponent } from './componets/purchase-return/add-purchase-return/add-purchase-return.component';
import { AddItemdetailsPurchaseReturnComponent } from './componets/purchase-return/add-itemdetails-purchase-return/add-itemdetails-purchase-return.component';
import { PurchaseReturnListComponent } from './componets/purchase-return/purchase-return-list/purchase-return-list.component';
import { PurchaseReturnService } from './services/purchase-return-service';
import { ViewPurchaseReturnComponent } from './componets/purchase-return/view-purchase-return/view-purchase-return.component';
import { CurrentStockSummaryComponent } from './componets/reports/current-stock-summary/current-stock-summary.component';
import { CurrentStockDetailsComponent } from './componets/reports/current-stock-details/current-stock-details.component';
import { GstReportsComponent } from './componets/reports/gst-reports/gst-reports.component';
import { StockTransferComponent } from './componets/stock-transfer/stock-transfer.component';
import { StockTransferItemListComponent } from './componets/stock-transfer/stock-transfer-item-list/stock-transfer-item-list.component';
import { StockTransferGeneralComponent } from './componets/stock-transfer/stock-transfer-general/stock-transfer-general.component';
import { StockTransferDetailComponent } from './componets/stock-transfer/stock-transfer-detail/stock-transfer-detail.component';
import { StockTransferService } from './services/stocktransfer-service';
import { GoodsItemTaxComponent } from './componets/purchaseorder/goods-item-tax/goods-item-tax.component';
import { StockConsumptionComponent } from './componets/stock-consumption/stock-consumption.component';
import { StockConsumptionDetailComponent } from './componets/stock-consumption/stock-consumption-detail.component';
import { StockConsumptionService } from './services/stockconsumption-service';
import { StockConsumptionItemComponent } from './componets/stock-consumption/stock-consumption-item/stock-consumption-item.component';
import { PurchaseorderListComponent } from './componets/purchaseorderwithrequisition/purchaseorder-list.component';
import { PurchaseorderDetailComponent } from './componets/purchaseorderwithrequisition/purchaseorder-detail.component';
import { PurchaseGeneralComponent } from './componets/purchaseorderwithrequisition/purchase-general/purchase-general.component';
import { PurchaseItemListComponent } from './componets/purchaseorderwithrequisition/purchase-item-list/purchase-item-list.component';
import { PurchaseBiilingDetailsComponent } from './componets/purchaseorderwithrequisition/purchase-biiling-details/purchase-biiling-details.component';
import { PurchaseLcDetailsComponent } from './componets/purchaseorderwithrequisition/purchase-lc-details/purchase-lc-details.component';
import { PurchaseAdvanceComponent } from './componets/purchaseorderwithrequisition/purchase-advance/purchase-advance.component';
import { PurchaseOrderService } from './services/purchase-order-service';
import { PurchaseItemsAddComponent } from './componets/purchaseorderwithrequisition/purchase-items-add/purchase-items-add.component';
import { PurchaseBillingAddComponent } from './componets/purchaseorderwithrequisition/purchase-billing-add/purchase-billing-add.component';
import { OpeningStockItemComponent } from './componets/openingstock/opening-stock-item/opening-stock-item.component';
import { PurchaseTermsComponent } from './componets/purchaseorderwithrequisition/purchase-terms/purchase-terms.component';
import { GoodsReceiptPurchaseListComponent } from './componets/purchaseorder/goods-receipt-purchase-list/goods-receipt-purchase-list.component';
import { PurchaseItemGrnComponent } from './componets/purchaseorderwithrequisition/purchase-item-grn/purchase-item-grn.component';
import { PurchaseDynamicItemListComponent } from './componets/purchaseorderwithrequisition/purchase-item-grn/purchase-dynamic-item-list/purchase-dynamic-item-list.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ItemAccountCategoryTenentService } from './services/itemaccountcategorytenent-service';
import { GoodRecieptPoListComponent } from './componets/purchaseorder/good-reciept-po-list/good-reciept-po-list.component';
import { POGrnService } from './services/good-receipt-po-service';
import { ItemDrugAddComponent } from './componets/item/item-drug-add/item-drug-add.component';
import { ItemledserComponent } from './componets/itemledser/itemledser.component';
import { StockConsumptionRequestComponent } from './componets/stock-consumption-request/stock-consumption-request.component';
import { StockConsumptionRequestDetailComponent } from './componets/stock-consumption-request/stock-consumption-request-detail/stock-consumption-request-detail.component';
import { StockConsumptionRequestItemDetailComponent } from './componets/stock-consumption-request/stock-consumption-request-detail/stock-consumption-request-item-detail/stock-consumption-request-item-detail.component';
import { StockConsumptionRequestService } from './services/stockconsumption-request-service.';
import { StockTransferRequestComponent } from './componets/stock-transfer-request/stock-transfer-request.component';
import { StockTransferRequestItemListComponent } from './componets/stock-transfer-request/stock-transfer-request-item-list/stock-transfer-request-item-list.component';
import { StockTransferRequestGeneralComponent } from './componets/stock-transfer-request/stock-transfer-request-general/stock-transfer-request-general.component';
import { StockTransferRequestDetailComponent } from './componets/stock-transfer-request/stock-transfer-request-detail/stock-transfer-request-detail.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { StockExpiryReportComponent } from './componets/stock-expiry-report/stock-expiry-report.component';
import { PurchaseorderSummaryComponent } from './componets/purchaseorder-summary/purchaseorder-summary.component';
import { PurchaseorderDetailsComponent } from './componets/purchaseorder-details/purchaseorder-details.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { GrnsummaryReportComponent } from './componets/grnsummary-report/grnsummary-report.component';
import { GrndeatilsReportComponent } from './componets/grndeatils-report/grndeatils-report.component';
import { StockTransferRequestService } from './services/stocktransferrequest-service';
import { PoRequisitionComponent } from './componets/po-requisition/po-requisition.component';
import { PoRequisitionDetailComponent } from './componets/po-requisition/po-requisition-detail/po-requisition-detail.component';
import { PoRequisitionGeneralComponent } from './componets/po-requisition/po-requisition-general/po-requisition-general.component';
import { PoRequisitionItemListComponent } from './componets/po-requisition/po-requisition-item-list/po-requisition-item-list.component';
import { PORequisitionService } from './services/po-requisition-service';
import { PurchaseorderrequisitionItemListComponent } from './componets/purchaseorderwithrequisition/purchaseorderrequisition-item-list/purchaseorderrequisition-item-list.component';
import { PurchaseOrderLoadRequisitionComponent } from './componets/purchaseorderwithrequisition/purchaseorderrequisition-item-list/purchase-order-load-requisition/purchase-order-load-requisition.component';
import { LoadStockConsumptionRequestComponent } from './componets/stock-consumption/stock-consumption-item/load-stock-consumption-request/load-stock-consumption-request.component';
import { StockTransferLoadRequestComponent } from './componets/stock-transfer/stock-transfer-item-list/stock-transfer-load-request/stock-transfer-load-request.component';
import { GrnreturndeatailsReportComponent } from './componets/grnreturndeatails-report/grnreturndeatails-report.component';
import { GrnreturnsummaryReportComponent } from './componets/grnreturnsummary-report/grnreturnsummary-report.component';
import { DispenseReporDetailsComponent } from './componets/dispense-repor-details/dispense-repor-details.component';
import { StocktransferReportComponent } from './componets/stocktransfer-report/stocktransfer-report.component';
import { StockintransferReportComponent } from './componets/stockintransfer-report/stockintransfer-report.component';
import { SalesGstReportComponent } from './componets/sales-gst-report/sales-gst-report.component';
import { PurchaseGstReportComponent } from './componets/purchase-gst-report/purchase-gst-report.component';
import { InventoryDashboardComponent } from './componets/inventory-dashboard/inventory-dashboard.component';
import { PurchaseRegisterReportComponent } from './componets/purchase-register-report/purchase-register-report.component';
import { SalesRegisterReportComponent } from './componets/sales-register-report/sales-register-report.component';
import { PurchaseReturnSearchGrnComponent } from './componets/purchase-return/purchase-return-search-grn/purchase-return-search-grn.component';
import { PurchaseVendorWiseComponent } from './componets/reports/purchase-vendor-wise/purchase-vendor-wise.component';
import { ItemLedgerReportComponent } from './componets/item-ledger-report/item-ledger-report.component';
import { ItemSummaryReportComponent } from './componets/item-summary-report/item-summary-report.component';
import { ItemSummaryCardComponent } from './componets/item-summary-card/item-summary-card.component';
import { PoRequisitionPrintComponent } from './componets/po-requisition/po-requisition-print/po-requisition-print.component';
import { PrintPreviewComponent } from './componets/print-preview/print-preview.component';
import { StockTransferPrintComponent } from './componets/stock-transfer/stock-transfer-print/stock-transfer-print/stock-transfer-print.component';
import { StockMinMaxReportComponent } from './componets/stock-min-max-report/stock-min-max-report.component';

const DEFAULT_DROPZONE_CONFIG: DropzoneConfigInterface = {
    // Change this to your upload POST address:
    url: "https://httpbin.org/post",

    maxFilesize: 50,
    acceptedFiles: "image/*",
};
@NgModule({
    declarations: [
        EntryComponent,
        ItemCategorysComponent,
        ItemCategorysDetailComponent,
        ItemComponent,
        ItemDetailComponent,
        ItemStockComponent,
        ItemGeneralInformationComponent,
        ItemPurchaseSalesComponent,
        ItemAlternateItemsComponent,
        ItemSupplierComponent,
        StorageconditionsComponent,
        StorageconditionsDetailComponent,
        ManufacturevendorsComponent,
        ManufacturevendorsDetailComponent,
        VendorregistrationinfoComponent,
        StoremasterComponent,
        StoremasterdetailComponent,
        OpeningStockListComponent,
        OpeningStockDetailComponent,
        GoodsReceiptListComponent,
        GoodsReceiptDetailComponent,
        GoodsGeneralComponent,
        GoodsItemListComponent,
        GoodsItemsAddComponent,
        GoodsItemBatchComponent,
        StockAdjustmentComponent,
        StockAdjustmentDetailComponent,
        StockAdjustmentGeneralComponent,
        StockAdjustmentItemListComponent,
        ProcurementTaxListComponent,
        ProcurementTaxDetailComponent,
        ProcurementTaxItemsComponent,
        PurchaseReturnComponent,
        AddPurchaseReturnComponent,
        PurchaseReturnSearchGrnComponent,
        AddItemdetailsPurchaseReturnComponent,
        PurchaseReturnListComponent,
        ViewPurchaseReturnComponent,
        CurrentStockSummaryComponent,
        CurrentStockDetailsComponent,
        GstReportsComponent,
        StockTransferComponent,
        StockTransferItemListComponent,
        StockTransferGeneralComponent,
        StockTransferDetailComponent,
        GoodsItemTaxComponent,
        StockConsumptionComponent,
        StockConsumptionDetailComponent,
        StockConsumptionItemComponent,
        PurchaseorderListComponent,
        PurchaseorderDetailComponent,
        PurchaseGeneralComponent,
        PurchaseItemListComponent,
        PurchaseBiilingDetailsComponent,
        PurchaseLcDetailsComponent,
        PurchaseAdvanceComponent,
        PurchaseItemsAddComponent,
        PurchaseBillingAddComponent,
        OpeningStockItemComponent,
        PurchaseTermsComponent,
        GoodsReceiptPurchaseListComponent,
        PurchaseItemGrnComponent,
        PurchaseDynamicItemListComponent,
        GoodRecieptPoListComponent,
        ItemDrugAddComponent,
        ItemledserComponent,
        StockConsumptionRequestComponent,
        StockConsumptionRequestDetailComponent,
        StockConsumptionRequestItemDetailComponent,
        StockTransferRequestComponent,
        StockTransferRequestItemListComponent,
        StockTransferRequestGeneralComponent,
        StockTransferRequestDetailComponent,
        StockExpiryReportComponent,
        PurchaseorderSummaryComponent,
        PurchaseorderDetailsComponent,
        GrnsummaryReportComponent,
        GrndeatilsReportComponent,
        GrnreturndeatailsReportComponent,
        GrnreturnsummaryReportComponent,
        PoRequisitionComponent,
        PoRequisitionDetailComponent,
        PoRequisitionGeneralComponent,
        PoRequisitionItemListComponent,
        PurchaseOrderLoadRequisitionComponent,
        PurchaseorderrequisitionItemListComponent,
        LoadStockConsumptionRequestComponent,
        StockTransferLoadRequestComponent,
        DispenseReporDetailsComponent,
        StocktransferReportComponent,
        StockintransferReportComponent,
        SalesGstReportComponent,
        PurchaseGstReportComponent,
        InventoryDashboardComponent,
        PurchaseRegisterReportComponent,
        SalesRegisterReportComponent,
        PurchaseVendorWiseComponent,
        PoRequisitionPrintComponent,
        PrintPreviewComponent,
        StockTransferPrintComponent,
        ItemLedgerReportComponent,
        ItemSummaryReportComponent,
        ItemSummaryCardComponent,
        StockMinMaxReportComponent
    ],
    imports: [
        CommonModule,
        InventoryServiceAppRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        FontAwesomeModule,
        PckApiModule.forChild(),
        PckGeneralComponentsModule.forChild(),
        NgSelectModule,
        NgxSpinnerModule,
        NgxChartsModule,
        DragDropModule
    ],

    exports: [],
    providers: [
        ItemcategoryService,
        ItemService,
        StorageconditionService,
        ManufacturevendorsService,
        SharedService,
        StoremasterService,
        LocationService,
        OpeningstockService,
        GoodsReceiptService,
        StockAjustmentService,
        ProcurementTaxService,
        PurchaseReturnService,
        StockTransferService,
        PORequisitionService,
        StockConsumptionService,
        PurchaseOrderService,
        ItemAccountCategoryTenentService,
        POGrnService,
        StockConsumptionRequestService,
        StockTransferRequestService
    ],
})

export class InventoryServiceAppModule {
    constructor(@Optional() @SkipSelf() parentModule: InventoryServiceAppModule) {
        if (parentModule) console.log("InventoryServiceAppModule loaded");
    }
    static forRoot(): ModuleWithProviders<InventoryServiceAppModule> {
        return {
            ngModule: InventoryServiceAppModule,
            providers: [
                ItemcategoryService,
                ItemService,
                StorageconditionService,
                ManufacturevendorsService,
                SharedService,
                StoremasterService,
                LocationService,
                OpeningstockService,
                GoodsReceiptService,
                StockAjustmentService,
                ProcurementTaxService,
                PurchaseReturnService,
                StockTransferService,
                PORequisitionService,
                StockConsumptionService,
                PurchaseOrderService,
                ItemAccountCategoryTenentService,
                POGrnService,
                StockConsumptionRequestService,
                StockTransferRequestService
            ],
        };
    }

    static forChild(): ModuleWithProviders<InventoryServiceAppModule> {
        return {
            ngModule: InventoryServiceAppModule,
        };
    }
}
