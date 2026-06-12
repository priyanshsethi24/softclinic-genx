import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponentComponentComponent } from "./components/entry-component.component.component";
import { Authguard } from "pck-general-components";
import { AssetStaticMastersComponent } from "./components/asset-static-masters/asset-static-masters.component";
import { AssetRegistrationComponent } from "./components/asset-registration-list/components/asset-registration/asset-registration.component";
import { AssetTransferComponent } from "./components/asset-transfer-list/componets/asset-transfer/asset-transfer.component";
import { DisposeDetailsComponent } from "./components/dispose-detail-list/components/dispose-details/dispose-details.component";
import { AssetRegistrationListComponent } from "./components/asset-registration-list/asset-registration-list.component";
import { AssetTransferListComponent } from "./components/asset-transfer-list/asset-transfer-list.component";
import { DisposeDetailListComponent } from "./components/dispose-detail-list/dispose-detail-list.component";
import { AMCDetailListComponent } from "./components/amcdetail-list/amcdetail-list.component";
import { AMCDetailsComponent } from "./components/amcdetail-list/components/amcdetails/amcdetails.component";
import { AssetFinancialTransactionListComponent } from "./components/asset-financial-transaction-list/asset-financial-transaction-list.component";
import { AssetFinancialTransactionComponent } from "./components/asset-financial-transaction-list/components/asset-financial-transaction/asset-financial-transaction.component";
import { AssetDashboardComponent } from "./components/asset-dashboard/asset-dashboard.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponentComponentComponent,
    children: [
      {
        path: "dashboard",
        component: AssetDashboardComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "assetType",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "assetType/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "warrantyType",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WarrantyType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "warrantyType/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WarrantyType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "AMCType",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AMCType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "AMCType/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AMCType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "depreciationType",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepreciationType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "depreciationType/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepreciationType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "assetClass",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetClass",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "assetClass/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetClass",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "costType",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.CostType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "costType/edit/:id",
        component: AssetStaticMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.CostType",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-registration/create",
        component: AssetRegistrationComponent,
        canActivate: [Authguard],
        runGuardsAndResolvers: "always",
        data: {
          title: "SubMenu.AssetRegistration",
          icon: "vsm-icon fa fa-warehouse",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-registration/edit/:id",
        component: AssetRegistrationComponent,
        canActivate: [Authguard],
        runGuardsAndResolvers: "always",
        data: {
          title: "SubMenu.AssetRegistration",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-registration",
        component: AssetRegistrationListComponent,
        canActivate: [Authguard],
        runGuardsAndResolvers: "always",
        data: {
          title: "SubMenu.AssetRegistrationList",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-transfer",
        component: AssetTransferListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetTransfer",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-transfer/create",
        component: AssetTransferComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetTransfer",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "asset-transfer/edit/:id",
        component: AssetTransferComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetTransfer",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "dispose-details",
        component: DisposeDetailListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DisposeDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "dispose-details/create",
        component: DisposeDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DisposeDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "dispose-details/edit/:id",
        component: DisposeDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DisposeDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "AMC-details",
        component: AMCDetailListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AMCDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "AMC-details/create",
        component: AMCDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AMCDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "AMC-details/edit/:id",
        component: AMCDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AMCDetails",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "financial-transaction",
        component: AssetFinancialTransactionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetFinancialTransaction",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "financial-transaction/create",
        component: AssetFinancialTransactionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetFinancialTransaction",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "financial-transaction/edit/:id",
        component: AssetFinancialTransactionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AssetFinancialTransaction",
          icon: "vsm-icon pe-7s-menu",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
    ],
  },
  {
    path: "",
    redirectTo: "dashboard",
    pathMatch: "full",
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AssetManagementAppRoutingModule {}
