import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { EntryComponent } from "./components/entry-component";
import { QueueDashboardComponent } from "./components/queue-dashboard/queue-dashboard.component";
import { QueueTokenListComponent } from "./components/queue-token-list/queue-token-list.component";
import { QueueDisplayBoardComponent } from "./components/queue-display-board/queue-display-board.component";
import { QueuePrefixComponent } from "./components/queue-prefix/queue-prefix.component";
import { QueuePrefixDetailComponent } from "./components/queue-prefix-detail/queue-prefix-detail.component";
import { ServiceCounterComponent } from "./components/service-counter/service-counter.component";
import { ServiceCounterDetailComponent } from "./components/service-counter-detail/service-counter-detail.component";
import { QueueAnalyticsComponent } from "./components/queue-analytics/queue-analytics.component";
import { QueueSessionComponent } from "./components/queue-session/queue-session.component";
import { DoctorScreenComponent } from "./components/doctor-screen/doctor-screen.component";
import { TvWaitingDisplayComponent } from "./components/tv-waiting-display/tv-waiting-display.component";
import { DepartmentQueueComponent } from "./components/department-queue/department-queue.component";
import { DepartmentQueueLandingComponent } from "./components/department-queue-landing/department-queue-landing.component";
import { QueueReportsComponent } from "./components/queue-reports/queue-reports.component";
import { Authguard } from "pck-general-components";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "queue-dashboard",
      },
      {
        path: "queue-dashboard",
        component: QueueDashboardComponent,
        data: {
          title: "SubMenu.QueueDashboard",
          icon: "vsm-icon pe-7s-display2",
          aclModule: ["Queue Management System", "JI", "JN", "JO", "JP", "JQ"],
        },
      },
      {
        path: "queue-list",
        component: QueueTokenListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueueTokenList",
          icon: "vsm-icon pe-7s-note2",
          aclModule: ["Queue Management System", "JI"],
        },
      },
      {
        path: "queue-list/:doctorId",
        component: QueueTokenListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueueTokenList",
          icon: "vsm-icon pe-7s-note2",
          aclModule: ["Queue Management System", "JI"],
        },
      },
      {
        path: "department-queue",
        component: DepartmentQueueLandingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepartmentQueue",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["Queue Management System", "JI"],
        },
      },
      {
        path: "department-queue/:departmentId",
        component: DepartmentQueueComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepartmentQueue",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["Queue Management System", "JI"],
        },
      },
      {
        path: "doctor-screen",
        component: DoctorScreenComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorScreen",
          icon: "vsm-icon pe-7s-stethoscope",
          aclModule: ["Queue Management System", "JO"],
        },
      },
      {
        path: "doctor-screen/:doctorId",
        component: DoctorScreenComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorScreen",
          icon: "vsm-icon pe-7s-stethoscope",
          aclModule: ["Queue Management System", "JO"],
        },
      },
      {
        path: "display-board",
        component: QueueDisplayBoardComponent,
        data: {
          title: "SubMenu.DisplayBoard",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["Queue Management System", "JP", "JQ"],
        },
      },
      {
        path: "queue-prefix",
        component: QueuePrefixComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueuePrefix",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Queue Management System", "JI", "JN"],
        },
      },
      {
        path: "queue-prefix/create",
        component: QueuePrefixDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueuePrefix",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Queue Management System", "JI", "JN"],
        },
      },
      {
        path: "queue-prefix/edit/:id",
        component: QueuePrefixDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueuePrefix",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Queue Management System", "JI", "JN"],
        },
      },
      {
        path: "service-counter",
        component: ServiceCounterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCounter",
          icon: "vsm-icon pe-7s-display1",
          aclModule: ["Queue Management System", "JN"],
        },
      },
      {
        path: "service-counter/create",
        component: ServiceCounterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCounter",
          icon: "vsm-icon pe-7s-display1",
          aclModule: ["Queue Management System", "JN"],
        },
      },
      {
        path: "service-counter/edit/:id",
        component: ServiceCounterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCounter",
          icon: "vsm-icon pe-7s-display1",
          aclModule: ["Queue Management System", "JN"],
        },
      },
      {
        path: "analytics",
        component: QueueAnalyticsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueueAnalytics",
          icon: "vsm-icon pe-7s-graph1",
          aclModule: ["Queue Management System", "JI", "JN", "JO", "JP", "JQ"],
        },
      },
      {
        path: "reports",
        component: QueueReportsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueueReports",
          icon: "vsm-icon pe-7s-note2",
          aclModule: ["Queue Management System", "JI", "JN", "JO", "JP", "JQ"],
        },
      },
      {
        path: "session",
        component: QueueSessionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QueueSession",
          icon: "vsm-icon pe-7s-timer",
          aclModule: ["Queue Management System", "JI", "JN"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QueueManagementAppRoutingModule { }
