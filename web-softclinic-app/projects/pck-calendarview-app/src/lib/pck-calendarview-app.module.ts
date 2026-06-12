import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from "@angular/common";
import { MatMenuModule } from "@angular/material/menu";
import { CalendarDateFormatter, CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { FormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { CalendarViewComponent } from './components/calendar-view/calendar-view.component';
import { CustomDateFormatter } from './components/calendar-view/custom-date-formatter.provider';
import { JwBootstrapSwitchNg2Module } from 'jw-bootstrap-switch-ng2';

@NgModule({
  declarations: [
    CalendarViewComponent
  ],
  imports: [
    FormsModule,
    CommonModule,
    MatMenuModule,
    CalendarModule.forRoot(
      {
        provide: DateAdapter,
        useFactory: adapterFactory,
      },
      {
        dateFormatter: {
          provide: CalendarDateFormatter,
          useClass: CustomDateFormatter,
        },
      },
    ),
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    JwBootstrapSwitchNg2Module
  ],
  exports: [
    CalendarViewComponent,
    MatMenuModule,
    CalendarModule
  ]
})
export class PckCalendarviewAppModule {
  constructor(
    @Optional() @SkipSelf() parentModule: PckCalendarviewAppModule
  ) {
    if (parentModule) console.log("PckCalendarviewAppModule loaded");
  }

  static forRoot(): ModuleWithProviders<PckCalendarviewAppModule> {
    return {
      ngModule: PckCalendarviewAppModule,
      providers: [
      ],
    };
  }

  static forChild(): ModuleWithProviders<PckCalendarviewAppModule> {
    return {
      ngModule: PckCalendarviewAppModule,
    };
  }
}
