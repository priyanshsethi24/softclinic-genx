import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatRadioModule } from '@angular/material/radio';

import { ReportviewerAppRoutingModule } from './reportviewer-app-routing.module';
import { EntryComponent } from './components/entry-component';
import { MainreportviewerComponent } from './components/mainreportviewer/mainreportviewer.component';
import { AccountingBillingServiceAppModule } from 'accounting-billing-service-app';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { SharedService } from './services/shared.service';
import { LabServiceAppModule } from 'lab-service-app';
import { CpoeServiceAppModule } from 'cpoe-service-app';
import { SummaryReportsComponent } from './components/misreports/summary-reports.component';
import { ListMisReportsComponent } from './components/misreports/list-mis-reports/list-mis-reports.component';
import { MisNewSearchComponent } from './components/misreports/mis-new-search/mis-new-search.component';
import { MisResultsComponent } from './components/misreports/mis-results/mis-results.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddFilterComponent } from './components/misreports/mis-new-search/add-filter/add-filter.component';
import { MISReportService } from './services/misreport.service';
import { CustomGridComponent } from './components/misreports/custom-grid/custom-grid.component';
import { ThalassemiaPatientSummaryComponent } from './components/thalassemia-patient-summary/thalassemia-patient-summary.component';

@NgModule({
  declarations: [
    EntryComponent,
    MainreportviewerComponent,
    SummaryReportsComponent,
    ListMisReportsComponent,
    MisNewSearchComponent,
    MisResultsComponent,
    AddFilterComponent,
    CustomGridComponent,
    ThalassemiaPatientSummaryComponent
  ],
  imports: [
    CommonModule,
    ReportviewerAppRoutingModule,

    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatTabsModule,
    MatRadioModule,

    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,

    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    AccountingBillingServiceAppModule.forChild(),
    LabServiceAppModule.forChild(),
    CpoeServiceAppModule.forChild(),
  ],
  providers: [
    SharedService,
    MISReportService,
    { provide: 'ThemeOptions', useFactory: () => {
      try {
        return (window as any).themeOptions || null;
      } catch {
        return null;
      }
    }}
  ]
})
export class ReportviewerAppModule {
  constructor(@Optional() @SkipSelf() parentModule: ReportviewerAppModule) {
    if (parentModule) console.log("ReportviewerAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<ReportviewerAppModule> {
    return {
      ngModule: ReportviewerAppModule,
      providers: [
        MISReportService
        // MachineTypeService
        //eeer
      ],
    };
  }
  static forChild(): ModuleWithProviders<ReportviewerAppModule> {
    return {
      ngModule: ReportviewerAppModule,
      providers: [
        SharedService
      ]
    };
  }
}
