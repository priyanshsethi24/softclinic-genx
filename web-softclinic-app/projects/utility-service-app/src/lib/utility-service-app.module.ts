import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { EntryComponent } from './components/entry-component';
import { UtilitySerivceAppRoutingModule } from './utility-serivce-app-routing.module';
import { UtilityListComponent } from './components/utility-list/utility-list.component';
import { UtilityService } from './services/utility-service';
import { AuditListComponent } from './components/utility-list/audit-list/audit-list.component';
import { SharedService } from './services/shared.service';
@NgModule({
  declarations: [
    EntryComponent,
    UtilityListComponent,
    AuditListComponent
  ],
  imports: [
    CommonModule,
    UtilitySerivceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
  ],
  providers: [
    UtilityService,
    SharedService
  ],
  exports: []
})
export class UtilityServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: UtilityServiceAppModule) {
    if (parentModule) console.log("UtilityServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<UtilityServiceAppModule> {
    return {
      ngModule: UtilityServiceAppModule,
      providers: [
        UtilityService,
        SharedService
      ],
    };
  }

  static forChild(): ModuleWithProviders<UtilityServiceAppModule> {
    return {
      ngModule: UtilityServiceAppModule,
      providers: [

      ]
    };
  }
}
