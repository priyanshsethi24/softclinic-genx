import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SoftcathNicAppRoutingModule } from './softcath-nic-app-routing.module';
import { EntryComponent } from './components/entry-component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { NgSelectModule } from '@ng-select/ng-select';
import { StandComponent } from './components/stand/stand.component';
import { StandDetailsComponent } from './components/stand/stand-details.component';
import { StandMasterService } from './services/stand-master-service';
import { BallonDetailsComponent } from './components/ballons/ballon-details.component';
import { BallonsComponent } from './components/ballons/ballons.component';
import { BallonMasterService } from './services/ballon-master-service';
import { ProceduresComponent } from './components/procedures/procedures.component';
import { ProcedureDetailsComponent } from './components/procedures/procedure-details.component';
import { ProcedureMasterService } from './services/procedure-master-service';
import { CentersComponent } from './components/centers/centers.component';
import { CenterDetailsComponent } from './components/centers/center-details.component';
import { CenterMasterService } from './services/center-master-service';

@NgModule({
  declarations: [EntryComponent,
    StandComponent,
    StandDetailsComponent,
    BallonDetailsComponent,
    BallonsComponent,
    ProceduresComponent,
    ProcedureDetailsComponent,
    CentersComponent,
    CenterDetailsComponent],
  imports: [
    CommonModule,
    SoftcathNicAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    NgSelectModule
  ],
  providers: [StandMasterService,
    BallonMasterService,
    ProcedureMasterService,
    CenterMasterService],
  exports: []
})
export class SoftcathNicAppModule {
  constructor(@Optional() @SkipSelf() parentModule: SoftcathNicAppRoutingModule) {
    if (parentModule) console.log("SoftcathNicAppRoutingModule loaded");
  }
  static forRoot(): ModuleWithProviders<SoftcathNicAppRoutingModule> {
    return {
      ngModule: SoftcathNicAppRoutingModule,
      providers: [
        StandMasterService,
        BallonMasterService,
        ProcedureMasterService,
        CenterMasterService,
      ],
    };
  }

  static forChild(): ModuleWithProviders<SoftcathNicAppRoutingModule> {
    return {
      ngModule: SoftcathNicAppRoutingModule,
    };
  }
}