import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { RouteofadministrationComponent } from "./components/routeofadministration/routeofadministration.component";
import { RouteofadministrationDetailComponent } from "./components/routeofadministration/routeofadministration-detail.component";
import { DrugclasssComponent } from "./components/drugclasss/drugclasss.component";
import { DrugclassDetailComponent } from "./components/drugclasss/drugclass-detail.component";
import { DrugformComponent } from "./components/drugform/drugform.component";
import { DrugfomDetailComponent } from "./components/drugform/drugfom-detail.component";
import { DruggenericComponent } from "./components/druggeneric/druggeneric.component";
import { DruggenericDetailComponent } from "./components/druggeneric/druggeneric-detail.component";
import { DrugComponent } from "./components/drug/drug.component";
import { DrugDetailComponent } from "./components/drug/drug-detail.component";
import { DrugClassficationComponent } from "./components/drug-classfication/drug-classfication.component";
import { DrugClassficationDetailComponent } from "./components/drug-classfication/drug-classfication-detail.component";
import { Authguard } from "pck-general-components";
import { PharmacyPosDetailComponent } from "./components/pharmacy-pos/pharmacy-pos-detail.component";
import { PharmacyPosListComponent } from "./components/pharmacy-pos/pharmacy-pos-list.component";
import { PharmacyReturnDetailsComponent } from "./components/pharmacy-return/pharmacy-return-details.component";
import { PharmacyReturnListComponent } from "./components/pharmacy-return-list/pharmacy-return-list.component";
import { PharmacyReceiptListComponent } from "./components/pharmacy-receipt-list/pharmacy-receipt-list.component";
import { PharmacyBillingListComponent } from "./components/pharmacy-billing-list/pharmacy-billing-list.component";
import { PharmacyRequisitionListComponent } from './components/pharmacy-requisition-list/pharmacy-requisition-list.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "routeofadministration",
        component: RouteofadministrationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugRouteofAdministration",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "routeofadministration/create",
        component: RouteofadministrationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugRouteofAdministration",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "routeofadministration/edit/:id",
        component: RouteofadministrationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugRouteofAdministration",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugclass",
        component: DrugclasssComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugClass",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugclass/create",
        component: DrugclassDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugClass",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugclass/edit/:id",
        component: DrugclassDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugClass",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugforms",
        component: DrugformComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugForm",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugforms/create",
        component: DrugfomDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugForm",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "drugforms/edit/:id",
        component: DrugfomDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugForm",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "Pharmacy Setup",
            "Drug",
            "Drug Generic",
            "Drug Classification",
          ],
        },
      },
      {
        path: "druggenerics",
        component: DruggenericComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugGenerics",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Generic", "DH"],
        },
      },
      {
        path: "druggenerics/create",
        component: DruggenericDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugGenerics",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Generic", "DH"],
        },
      },
      {
        path: "druggenerics/edit/:id",
        component: DruggenericDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugGenerics",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Generic", "DH"],
        },
      },
      {
        path: "drugclassification",
        component: DrugClassficationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugClassification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Classification", "DG"],
        },
      },
      {
        path: "drugclassification/edit/:id",
        canActivate: [Authguard],
        component: DrugClassficationDetailComponent,
        data: {
          title: "SubMenu.DrugClassification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Classification", "DG"],
        },
      },
      {
        path: "drugclassification/create",
        component: DrugClassficationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DrugClassification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug Classification", "DG"],
        },
      },
      {
        path: "drug",
        component: DrugComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Drug",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug", "DF"],
        },
      },
      {
        path: "drug/create",
        component: DrugDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Drug",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug", "DF"],
        },
      },
      {
        path: "drug/edit/:id",
        component: DrugDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Drug",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Drug", "DF"],
        },
      },
      {
        path: "requisitions",
        component: PharmacyPosListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmaRequisition",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Pharmacy Requisitions", "AM"],
        },
      },
      {
        path: "pharmactrequisitionlist",
        component: PharmacyReturnListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyReturnList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "HA"],
        },
      },
      {
        path: "pharmacypos",
        component: PharmacyPosDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyBill",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Pharmacy Bill", "AN", "AM"],
        },
      },
      {
        path: "pharmacypos/add/:id",
        component: PharmacyPosDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyBill",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Pharmacy Bill", "AN", "AM"],
        },
      },
      {
        path: "pharmacypos/:id/:appointmentid/:requisitionId/:status/:entryFrom/:dispenseType",
        component: PharmacyPosDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyBill",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Pharmacy Bill", "AN", "AM"],
        },
      },
      {
        path: "pharmacyreturn",
        component: PharmacyReturnDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyReturn",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "Pharmacy Return", "AO"],
        },
      },
      {
        path: "pharmacyreceiptlist",
        component: PharmacyReceiptListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyReceiptList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "IC"],
        },
      },
      {
        path: "pharmacybillinglist",
        component: PharmacyBillingListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyBillingList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "IB"],
        },
      },
      {
        path: "pharmacyrequisitionlist",
        component: PharmacyRequisitionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PharmacyRequisitionList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Pharmacy Setup", "IN"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PharmacyServiceAppRoutingModule { }
