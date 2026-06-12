import { NgModule, Optional, SkipSelf, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserServiceAppRoutingModule } from './user-service-app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { EntryComponent } from './components/entry-component';
import { UserMastersComponent } from './components/user-masters/user-masters.component';
import { UserMastersDetailComponent } from './components/user-masters/user-masters-detail.component';
import { UserMastersService } from './service/user-masters-service';
import { UserRoleService } from './service/user-role-service';
import { UserRoleComponent } from './components/user-role/user-role.component';
import { UserRoleDetailComponent } from './components/user-role/user-role-detail.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { NgSelectModule } from '@ng-select/ng-select';
// import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { PasswordSettingComponent } from './components/password-setting/password-setting.component';
import { SharedService } from './service/shared.service';
import { ViewMemberListComponent } from './components/user-role/view-member-list/view-member-list.component';
import { ClientNameComponent } from './components/client-name/client-name.component';
import { ClientNameService } from './service/client-name-service';
import { LicenseDetailComponent } from './components/license-detail/license-detail.component';
import { ClientNameListComponent } from './components/client-name/client-name-list.component';
import { DepartmentComponent } from './components/department/department.component';
import { UserRoleCustomService } from './service/user-role-custom-service';
import { UserRoleCustomComponent } from './components/user-role-custom/user-role-custom.component';
import { UserssService } from './service/userss-service';
import { UserssDetailComponent } from './components/userss/userss-detail.component';
import { UserRoleDetailCustomComponent } from './components/user-role-custom/user-role-detail-custom.component';
// import { CommonServiceAppRoutingModule } from 'common-service-app/lib/common-service-app-routing.module';
import { CenterUserDetailsComponent } from './components/center-user-details/center-user-details.component';
import { FacilitiesComponent } from './components/facilities/facilities.component';
import { LocationComponent } from './components/location/location.component';
import { UserssComponent } from './components/userss/userss.component';
import { DailySummaryComponent } from './components/daily-summary/daily-summary.component';
import { DailySummaryReportComponent } from './components/daily-summary/daily-summary-report.component';
import { WalletDetailsComponent } from './components/wallet-details/wallet-details.component';
import { AddBalanceComponent } from './components/wallet-details/add-balance.component';
import { UserRoleEditComponent } from './components/user-role-edit/user-role-edit.component';
import { AdvanceUserRoleComponent } from './components/user-role/advance-user-role/advance-user-role.component';

@NgModule({
  declarations: [EntryComponent, UserMastersComponent, UserMastersDetailComponent, UserRoleComponent, UserRoleDetailComponent, /*ChangePasswordComponent,*/ PasswordSettingComponent, ViewMemberListComponent, ClientNameComponent, LicenseDetailComponent, ClientNameListComponent, UserssDetailComponent, UserRoleCustomComponent, UserRoleDetailCustomComponent, DepartmentComponent,
    CenterUserDetailsComponent, FacilitiesComponent, UserssDetailComponent, LocationComponent, DepartmentComponent, UserssComponent, DailySummaryComponent, DailySummaryReportComponent, WalletDetailsComponent, AddBalanceComponent, UserRoleEditComponent, AdvanceUserRoleComponent],
  imports: [
    CommonModule,
    UserServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    NgSelectModule
  ],
  providers: [
    UserMastersService,
    UserRoleService,
    SharedService,
    ClientNameService,
    UserssService,
    UserRoleCustomService
  ],
  exports: []
})
export class UserServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: UserServiceAppModule) {
    if (parentModule) console.log("UserServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<UserServiceAppModule> {
    return {
      ngModule: UserServiceAppModule,
      providers: [
        UserMastersService,
        UserRoleService,
        SharedService,
        ClientNameService,
        UserssService,
        UserRoleCustomService
      ],
    };
  }

  static forChild(): ModuleWithProviders<UserServiceAppModule> {
    return {
      ngModule: UserServiceAppModule,
    };
  }
}