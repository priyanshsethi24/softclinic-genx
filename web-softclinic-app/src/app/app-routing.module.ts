import { NgModule } from "@angular/core";
import { Routes, RouterModule, PreloadAllModules } from "@angular/router";

import { BaseLayoutComponent } from "./Layout/base-layout/base-layout.component";
import { LoginComponent } from "./components/login/login.component";
import { PagesLayoutComponent } from "./Layout/pages-layout/pages-layout.component";
import { TestMatTableComponent } from "./testing/test-mat-table.component/test-mat-table.component";
import { TestMatInlineEditableTableComponent } from "./testing/test-mat-inline-editable-table.component/test-mat-inline-editable-table.component";
import { ChangePasswordComponent } from "./components/change-password/change-password.component";
import { BusinessAccountRegistrationComponent } from "./components/business-account-registration/business-account-registration.component";
import { TestCalendarComponent } from "./testing/test-calendar.component/test-calendar.component";
import { ForgetPasswordComponent } from "./components/login/forget-password.component";
import { ResetpasswordComponent } from "./components/resetpassword/resetpassword.component";
import { Authguard } from "pck-general-components";
import { LicenseAccountRegistrationComponent } from "./components/license-account-registration/license-account-registration.component";
import { HomeComponent } from "./components/video/home/home.component";
import { UserpreferencessComponent } from "./components/userpreferencess/userpreferencess.component";
import { CustomPreloadingStrategy } from "./strategies/custom-preloading.strategy";
import { AssetQRComponent } from "./components/asset-qr/asset-qr.component";
import { KeyboardShortcutsHelpComponent } from "./components/keyboard-shortcuts-help/keyboard-shortcuts-help.component";
import { AssetQRComplainComponent } from "./components/asset-qr-complain/asset-qr-complain.component";
import { PageNotFoundComponent } from "./components/page-not-found/page-not-found.component";
import { TvWaitingDisplayComponent } from '../../projects/queue-management-app/src/lib/components/tv-waiting-display/tv-waiting-display.component';
import { LedDisplayComponent } from '../../projects/queue-management-app/src/lib/components/led-display/led-display.component';
import { DoctorRoomDisplayComponent } from '../../projects/queue-management-app/src/lib/components/doctor-room-display/doctor-room-display.component';
// import { LoginModule } from './components/login/login.module';
const routes: Routes = [
  {
    path: "",
    component: PagesLayoutComponent,
    children: [
      {
        path: "",
        component: LoginComponent,
      },
      {
        path: "login",
        component: LoginComponent,
        pathMatch: "full",
      },
      // {
      //   path: "user/changepassword",
      //   component: ChangePasswordComponent,
      // },
      // {
      //   path: "Registration",
      //   component: BusinessAccountRegistrationComponent,
      // },
      {
        path: "Registration",
        component: LicenseAccountRegistrationComponent,
      },
      {
        path: "forgetpassword",
        component: ForgetPasswordComponent,
      },
      {
        path: "ResetPassword",
        component: ResetpasswordComponent,
      },
      {
        path: "AssetDetail/:assetId",
        component: AssetQRComponent,
      },
      {
        path: "asset-complain/:assetId",
        component: AssetQRComplainComponent,
      },
      {
        path: "userpreferencess",
        component: UserpreferencessComponent,
      },
      {
        path: "videoappointment",
        component: HomeComponent,
      },
      {
        path: "videoappointment/:appointmentid",
        component: HomeComponent,
      },
      {
        path: "reportviewer",
        loadChildren: () =>
          import("./modules/lazy-reportviewer-app.module").then(
            (m) => m.LazyReportviewerAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "queuemanagement/doctor-room-display",
        component: DoctorRoomDisplayComponent,
      },
      {
        path: "queuemanagement/doctor-room-display/:doctorId",
        component: DoctorRoomDisplayComponent,
      },
    ],
  },
  {
    path: "",
    component: BaseLayoutComponent,
    children: [
      {
        path: "queuemanagement/tv-display",
        component: TvWaitingDisplayComponent,
      },
      {
        path: "queuemanagement/led-display",
        component: LedDisplayComponent,
      },
      {
        path: "user/changepassword",
        component: ChangePasswordComponent,
        data: {
          title: "SubMenu.ChangePassword",
          icon: "vsm-icon pe-7s-note2",
          parent: "SubMenu.Masters",
        },
      },
      {
        path: "common/keyboard-shortcuts",
        component: KeyboardShortcutsHelpComponent,
        data: {
          title: "SubMenu.KeyboardShortcuts",
          icon: "vsm-icon pe-7s-keypad",
        },
      },
      /*   {
          path: "test-mat-table",
          component: TestMatTableComponent,
        },
        {
          path: "test-calendarview",
          component: TestCalendarComponent
        },
        {
          path: "test-mat-table-inline-edit",
          component: TestMatInlineEditableTableComponent,
        }, */
      {
        path: "dashboard",
        loadChildren: () =>
          import("./modules/lazy-dashboard-app.module").then(
            (m) => m.LazyDashboardAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "common-certificate",
        loadChildren: () =>
          import("./modules/lazy-common-module-service-app.module").then(
            (m) => m.LazyCommonModuleServiceModule,
          ),
        data: { preload: false },
      },
      {
        path: "generalmaster",
        loadChildren: () =>
          import("./modules/lazy-common-service-app.module").then(
            (m) => m.LazyCommonServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "patient",
        loadChildren: () =>
          import("./modules/lazy-patient-service-app.module").then(
            (m) => m.LazyPatientServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "softcath",
        loadChildren: () =>
          import("./modules/lazy-softcath-nic-app.module").then(
            (m) => m.LazySoftcathNicAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "user",
        loadChildren: () =>
          import("./modules/lazy-user-service-app.module").then(
            (m) => m.LazyUserServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "hr",
        loadChildren: () =>
          import("./modules/lazy-hr-service-app.module").then(
            (m) => m.LazyHrServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "pharmacy",
        loadChildren: () =>
          import("./modules/lazy-pharmacy-service-app.module").then(
            (m) => m.LazyPharmacyServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "inventory",
        loadChildren: () =>
          import("./modules/lazy-inventory-service-app.module").then(
            (m) => m.LazyInventoryServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "insurance",
        loadChildren: () =>
          import("./modules/lazy-insurance-service-app.module").then(
            (m) => m.LazyInsuranceServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "laboratory",
        loadChildren: () =>
          import("./modules/lazy-lab-service-app.module").then(
            (m) => m.LazyLabServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "cpoe",
        loadChildren: () =>
          import("./modules/lazy-cpoe-service-app.module").then(
            (m) => m.LazyCpoeServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "appointment",
        loadChildren: () =>
          import("./modules/lazy-cpoe-service-app.module").then(
            (m) => m.LazyCpoeServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "accounts",
        loadChildren: () =>
          import("./modules/lazy-accounting-billing-service-app.module").then(
            (m) => m.LazyAccountingBillingServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "notification",
        loadChildren: () =>
          import("./modules/lazy-notification-service-app.module").then(
            (m) => m.LazyNotificationServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "utility",
        loadChildren: () =>
          import("./modules/lazy-utility-service-app.module").then(
            (m) => m.LazyUtilityServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "labintegration",
        loadChildren: () =>
          import("./modules/lazy-labintegration-app.module").then(
            (m) => m.LazyLabintegrationAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "ipdservice",
        loadChildren: () =>
          import("./modules/lazy-ipdservice-app.module").then(
            (m) => m.LazyIpdServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "asset",
        loadChildren: () =>
          import("./modules/lazy-asset-service-app.module").then(
            (m) => m.LazyAssetServiceAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "maintenancemanagement",
        loadChildren: () =>
          import("./modules/lazy-maintenance-management-service-app.module").then(
            (m) => m.LazyMaintenanceManagementServiceAppModule,
          ),
      },
      {
        path: "complaintmanagement",
        loadChildren: () =>
          import("./modules/lazy-complaint-service-app.module").then(
            (m) => m.LazyComplaintServiceAppModule,
          ),
      },
      {
        path: "overall",
        loadChildren: () =>
          import("./modules/lazy-overall-dashboard-app.module").then(
            (m) => m.LazyOverallDashboardAppModule,
          ),
      },
      {

        path: "queuemanagement",
        loadChildren: () =>
          import("./modules/lazy-queue-management-app.module").then(
            (m) => m.LazyQueueManagementAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "reports",
        loadChildren: () =>
          import("./modules/lazy-reportviewer-app.module").then(
            (m) => m.LazyReportviewerAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "patient-relationship-management",
        loadChildren: () =>
          import("./modules/lazy-patient-relationship-management-app.module").then(
            (m) => m.LazyPatientRelationshipManagementAppModule,
          ),
        data: { preload: false },
      },
      {
        path: "patient-feedback-management",
        redirectTo: "patient-relationship-management",
        pathMatch: "prefix",
      },
      {
        path: "",
        pathMatch: "full",
        redirectTo: "/dashboard/home",
      },
    ],
  },
  {
    path: "**",
    component: PageNotFoundComponent,
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: "enabled",
      anchorScrolling: "enabled",
      preloadingStrategy: CustomPreloadingStrategy,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule { }
