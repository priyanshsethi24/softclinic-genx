import { ClientNameListComponent } from "./components/client-name/client-name-list.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { UserMastersComponent } from "./components/user-masters/user-masters.component";
import { UserMastersDetailComponent } from "./components/user-masters/user-masters-detail.component";
import { UserRoleComponent } from "./components/user-role/user-role.component";
import { UserRoleDetailComponent } from "./components/user-role/user-role-detail.component";
//import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { PasswordSettingComponent } from "./components/password-setting/password-setting.component";
import { ClientNameComponent } from "./components/client-name/client-name.component";
import { LicenseDetailComponent } from "./components/license-detail/license-detail.component";
import { UserRoleCustomComponent } from "./components/user-role-custom/user-role-custom.component";
import { UserRoleDetailCustomComponent } from "./components/user-role-custom/user-role-detail-custom.component";
import { UserssDetailComponent } from "./components/userss/userss-detail.component";
import { UserssComponent } from "./components/userss/userss.component";
import { DailySummaryReportComponent } from "./components/daily-summary/daily-summary-report.component";
import { WalletDetailsComponent } from "./components/wallet-details/wallet-details.component";
import { AddBalanceComponent } from "./components/wallet-details/add-balance.component";
import { AdvanceUserRoleComponent } from "./components/user-role/advance-user-role/advance-user-role.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "users",
        component: UserMastersComponent,
        data: { title: "SubMenu.User", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "users/create",
        component: UserMastersDetailComponent,
        data: { title: "SubMenu.User", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "users/edit/:id",
        component: UserMastersDetailComponent,
        data: { title: "SubMenu.User", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "user-roles",
        component: UserRoleComponent,
        data: {
          title: "SubMenu.Role",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DN"],
        },
      },
      {
        path: "user-roles/create",
        component: UserRoleDetailComponent,
        data: {
          title: "SubMenu.Role",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DN"],
        },
      },
      {
        path: "user-roles/edit/:id",
        component: UserRoleDetailComponent,
        data: {
          title: "SubMenu.Role",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DN"],
        },
      },
      {
        path: "user-roles-custom",
        component: UserRoleCustomComponent,
        data: { title: "SubMenu.Role", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "user-roles-custom/create",
        component: UserRoleDetailCustomComponent,
        data: { title: "SubMenu.Role", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "user-roles-custom/edit/:id",
        component: UserRoleDetailCustomComponent,
        data: {
          title: "SubMenu.UserRoleCustom",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      // {
      //   path: "facilities",
      //   component: FacilitiesComponent,
      //   data: { title: "SubMenu.Facilityss", icon: "vsm-icon pe-7s-lock" },
      // },
      {
        path: "userss",
        component: UserssComponent,
        data: {
          title: "SubMenu.Users",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DL"],
        },
      },
      {
        path: "userss/create",
        component: UserssDetailComponent,
        data: {
          title: "SubMenu.Users",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DL"],
        },
      },
      {
        path: "userss/edit/:id",
        component: UserssDetailComponent,
        data: {
          title: "SubMenu.Users",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["User Management", "DL"],
        },
      },
      // {
      //   path: "changepassword",
      //   component: ChangePasswordComponent,
      // },
      {
        path: "passwordsetting",
        component: PasswordSettingComponent,
        data: { title: "SubMenu.PasswordSetting", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "clientname",
        component: ClientNameListComponent,
        data: { title: "SubMenu.ClientName", icon: "vsm-icon pe-7s-note2" },
      },
      {
        path: "clientname/create",
        component: ClientNameComponent,
        data: { title: "SubMenu.ClientName", icon: "vsm-icon pe-7s-note2" },
      },
      {
        path: "clientname/edit/:id",
        component: ClientNameComponent,
        data: { title: "SubMenu.ClientName", icon: "vsm-icon pe-7s-note2" },
      },
      {
        path: "licensedetail",
        component: LicenseDetailComponent,
        data: {
          title: "SubMenu.LicenseDetail",
          icon: "vsm-icon pe-7s-lock",
          aclmodule: ["System Setup", "DT"],
        },
      },
      {
        path: "dailysummary",
        component: DailySummaryReportComponent,
        data: { title: "SubMenu.LicenseDetail", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "wallet",
        component: WalletDetailsComponent,
        data: {
          title: "SubMenu.WalletDetails",
          icon: "vsm-icon pe-7s-lock",
          aclmodule: ["System Setup", "DU"],
        },
      },
      {
        path: "addbalance",
        component: AddBalanceComponent,
        data: { title: "SubMenu.WalletDetails", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "user-roles-adv/create",
        component: AdvanceUserRoleComponent,
        data: { title: "SubMenu.Role", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "user-roles-adv/edit/:id",
        component: AdvanceUserRoleComponent,
        data: { title: "SubMenu.Role", icon: "vsm-icon pe-7s-lock" },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserServiceAppRoutingModule {}
