import { NgModule, ModuleWithProviders, SkipSelf, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { OverallDashboardAppRoutingModule } from './overall-dashboard-app-routing.module';
import { EntryComponent } from './components/entry-component';
import { OverallDashboardComponent } from './components/overall-dashboard/overall-dashboard.component';
import { MetabaseDashboardComponent } from './components/metabase-dashboard/metabase-dashboard.component';
import { MetabaseDashboardService } from './services/metabase-dashboard.service';
import { SharedService } from './services/shared.service';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  declarations: [
    EntryComponent,
    OverallDashboardComponent,
    MetabaseDashboardComponent,
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    OverallDashboardAppRoutingModule,
    MatIconModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
  ],
  providers: [
    MetabaseDashboardService,
    SharedService,
  ],
  exports: [],
})
export class OverallDashboardAppModule {
  constructor(@Optional() @SkipSelf() parentModule: OverallDashboardAppModule) {
    if (parentModule) console.log('OverallDashboardAppModule loaded');
  }

  static forRoot(): ModuleWithProviders<OverallDashboardAppModule> {
    return {
      ngModule: OverallDashboardAppModule,
      providers: [SharedService],
    };
  }

  static forChild(): ModuleWithProviders<OverallDashboardAppModule> {
    return {
      ngModule: OverallDashboardAppModule,
    };
  }
}
