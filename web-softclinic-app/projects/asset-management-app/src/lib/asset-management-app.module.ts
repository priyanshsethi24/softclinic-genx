import {
  CUSTOM_ELEMENTS_SCHEMA,
  ModuleWithProviders,
  NgModule,
  NO_ERRORS_SCHEMA,
  Optional,
  SkipSelf,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { AssetManagementAppRoutingModule } from "./asset-management-app-routing.module";
import { MatExpansionModule } from "@angular/material/expansion";
import { NgSelectModule } from "@ng-select/ng-select";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatDialogModule } from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";

import { EntryComponentComponentComponent } from "./components/entry-component.component.component";
import { AssetStaticMastersComponent } from "./components/asset-static-masters/asset-static-masters.component";
import { AssetRegistrationComponent } from "./components/asset-registration-list/components/asset-registration/asset-registration.component";
import { AssetRegistrationListComponent } from "./components/asset-registration-list/asset-registration-list.component";
import { AssetTransferComponent } from "./components/asset-transfer-list/componets/asset-transfer/asset-transfer.component";
import { AssetTransferListComponent } from "./components/asset-transfer-list/asset-transfer-list.component";
import { AssetTransferHistoryComponent } from "./components/asset-transfer-list/componets/asset-transfer-history/asset-transfer-history.component";
import { DisposeDetailsComponent } from "./components/dispose-detail-list/components/dispose-details/dispose-details.component";
import { DisposeDetailListComponent } from "./components/dispose-detail-list/dispose-detail-list.component";
import { DisposeDetailsHistoryComponent } from "./components/dispose-detail-list/components/dispose-details-history/dispose-details-history.component";
import { AMCDetailListComponent } from "./components/amcdetail-list/amcdetail-list.component";
import { AMCDetailsComponent } from "./components/amcdetail-list/components/amcdetails/amcdetails.component";
import { AMCDetailsHistoryComponent } from "./components/amcdetail-list/components/amc-details-history/amc-details-history.component";
import { AssetFinancialTransactionListComponent } from "./components/asset-financial-transaction-list/asset-financial-transaction-list.component";
import { AssetFinancialTransactionComponent } from "./components/asset-financial-transaction-list/components/asset-financial-transaction/asset-financial-transaction.component";
import { FinancialTransactionHistoryComponent } from "./components/asset-financial-transaction-list/components/financial-transaction-history/financial-transaction-history.component";
import { AssetDashboardComponent } from "./components/asset-dashboard/asset-dashboard.component";
import { SearchableSelectComponent } from "./components/commonComponent/searchable-select/searchable-select.component";
import { StatusSwitchComponent } from "./components/commonComponent/status-switch/status-switch.component";
import { AssetInfoSearchComponent } from "./components/commonComponent/asset-info-search/asset-info-search.component";
import { AssetInfoCardComponent } from "./components/commonComponent/asset-info-card/asset-info-card.component";
import { AssetListComponent } from "./components/commonComponent/asset-list/asset-list.component";
import { ConfirmationDialogComponent } from "./components/shared/confirmation-dialog/confirmation-dialog.component";
import { PckApiModule } from "pck-api";
import { PckGeneralComponentsModule } from "pck-general-components";
import { QRCodeModule } from 'angularx-qrcode';
import { L10nTranslationModule } from "angular-l10n";

@NgModule({
  declarations: [
    EntryComponentComponentComponent,
    AssetStaticMastersComponent,
    AssetRegistrationComponent,
    AssetRegistrationListComponent,
    AssetTransferComponent,
    AssetTransferListComponent,
    AssetTransferHistoryComponent,
    DisposeDetailsComponent,
    DisposeDetailListComponent,
    DisposeDetailsHistoryComponent,
    AMCDetailListComponent,
    AMCDetailsComponent,
    AMCDetailsHistoryComponent,
    AssetFinancialTransactionListComponent,
    AssetFinancialTransactionComponent,
    FinancialTransactionHistoryComponent,
    AssetDashboardComponent,
    SearchableSelectComponent,
    StatusSwitchComponent,
    AssetInfoSearchComponent,
    AssetInfoCardComponent,
    AssetListComponent,
    ConfirmationDialogComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AssetManagementAppRoutingModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    L10nTranslationModule,
    MatExpansionModule,
    NgSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatButtonModule,
    NgbModule,
    QRCodeModule
  ],
  exports: [CommonModule, AssetInfoSearchComponent, AssetInfoCardComponent, AssetListComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class AssetManagementAppModule {
  constructor(@Optional() @SkipSelf() parentModule: AssetManagementAppModule) {
    if (parentModule) console.log("AssetManagementAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<AssetManagementAppModule> {
    return {
      ngModule: AssetManagementAppModule,
      providers: [
        // VehicleService,
        // StaticGeneralMasterService,
        // SharedService,
        // InventoryService,
        // AssetRegistrationService
      ],
    };
  }
  static forChild(): ModuleWithProviders<AssetManagementAppModule> {
    return {
      ngModule: AssetManagementAppModule,
    };
  }
}
