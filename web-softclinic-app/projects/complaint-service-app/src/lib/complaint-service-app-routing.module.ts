
import { VisitDetailsComponent } from './components/visit-management/visit-details/visit-details.component';
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { Authguard } from "pck-general-components";
import { ComplaintManagementComponent } from "./components/complaint-management/complaint-management.component";
import { ComplaintDetailsComponent } from "./components/complaint-management/complaint-details/complaint-details/complaint-details.component";
import { VisitManagementComponent } from "./components/visit-management/visit-management.component";
import { AssignManagementComponent } from './components/assign-management/assign-management.component';
import { AssignDetailComponent } from './components/assign-management/assign-detail/assign-detail.component';
import { ComplaintDashboardComponent } from './components/complaint-dashboard/complaint-dashboard.component';

const routes: Routes = [
  {
    path: "",
    component: ComplaintDashboardComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.complaintDashboard",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Dashboard", "IR"],
    },
  },
  {
    path: "list",
    component: ComplaintManagementComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.complaintManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IH"],
    },
  },
  {
    path: "create",
    component: ComplaintDetailsComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.complaintManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IH"],
    },
  },
  {
    path: "edit/:id",
    component: ComplaintDetailsComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.complaintManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IH"],
    },
  },
  {
    path: "assign-management",
    component: AssignManagementComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.AssignManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IJ"],
    },
  },
  {
    path: "assign/:complaintId",
    component: AssignDetailComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.AssignManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IJ"],
    },
  },
  {
    path: "assign/edit/:assignId",
    component: AssignDetailComponent,
    canActivate: [Authguard],
    data: {
      title: "SubMenu.AssignManagement",
      icon: "vsm-icon pe-7s-tools",
      aclModule: ["Complaint Management", "IJ"],
    },
  },
  {
    path: "visit-management",
    component: VisitManagementComponent,
    canActivate: [Authguard],
    data: { title: 'SubMenu.VisitManagement', icon: 'vsm-icon pe-7s-users', aclModule: ['Complaint Management', 'II'] }
  },
  {
    path: 'visit-management/create/:assignId',
    component: VisitDetailsComponent,
    canActivate: [Authguard],
    data: { title: 'SubMenu.VisitManagement', icon: 'vsm-icon pe-7s-users', aclModule: ['Complaint Management', 'II'] }
  },
  {
    path: 'visit-management/edit/:visitDetailId',
    component: VisitDetailsComponent,
    canActivate: [Authguard],
    data: { title: 'SubMenu.VisitManagement', icon: 'vsm-icon pe-7s-users', aclModule: ['Complaint Management', 'II'] }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ComplaintServiceAppRoutingModule { }
