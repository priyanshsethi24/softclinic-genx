import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component.component";
import { Authguard } from "pck-general-components";
import { MaintenanceDashboardComponent } from "./components/maintenance-dashboard/maintenance-dashboard.component";
import { PreventiveMaintenanceComponent } from "./components/preventive-maintenance/preventive-maintenance.component";
import { PreventiveMaintenanceDetailsComponent } from "./components/preventive-maintenance/preventive-maintenance-details/preventive-maintenance-details.component";
import { StaticMasterCommonComponent } from "./components/Static-Masters/static-master-common/static-master-common.component";
import { ModelPreventiveMaintenanceComponent } from "./components/model-preventive-maintenance/model-preventive-maintenance.component";
import { ModelPreventiveMaintenanceDetailsComponent } from "./components/model-preventive-maintenance/model-preventive-maintenance-details/model-preventive-maintenance-details.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "maintenancedashboard",
        component: MaintenanceDashboardComponent,
        canActivate: [Authguard],
        // data: { title: "SubMenu.MaintenanceDashboard", icon: "vsm-icon fi fi-br-dashboard", aclModule: ["Patient ServiceMaster", "AA"] },
        data: {
          title: "SubMenu.MaintenanceDashboard",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HQ"],
        },
      },
      {
        path: "preventivemaintenance",
        component: PreventiveMaintenanceComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HR"],
        },
      },
      {
        path: "preventivemaintenance-details/create",
        component: PreventiveMaintenanceDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HR"],
        },
      },
      {
        path: "preventivemaintenance-details/edit/:isView/:id",
        component: PreventiveMaintenanceDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HR"],
        },
      },
      {
        path: "staticmasters/maintenancetype/:masterId",
        component: StaticMasterCommonComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MaintenanceType",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HS"],
        },
      },
      {
        path: "staticmasters/maintenancefrequency/:masterId",
        component: StaticMasterCommonComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MaintenanceFrequency",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HT"],
        },
      },
      {
        path: "staticmasters/maintenancetask/:masterId",
        component: StaticMasterCommonComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MaintenanceTask",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HU"],
        },
      },
      {
        path: "staticmasters/maintenancestatus/:masterId",
        component: StaticMasterCommonComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MaintenanceStatus",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HV"],
        },
      },
      {
        path: "modelpreventivemaintenance",
        component: ModelPreventiveMaintenanceComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ModelPreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HW"],
        },
      },
      {
        path: "modelpreventivemaintenance-details/create",
        component: ModelPreventiveMaintenanceDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ModelPreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HW"],
        },
      },
      {
        path: "modelpreventivemaintenance-details/edit/:isView/:id",
        component: ModelPreventiveMaintenanceDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ModelPreventiveMaintenance",
          icon: "vsm-icon pe-7s-tools",
          aclModule: ["Maintenance Management", "HW"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MaintenanceManagementServiceAppRoutingRoutingModule { }
