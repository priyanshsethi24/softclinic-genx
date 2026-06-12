import { MachineTypeMappingService } from './services/machine-type-mapping-service';
import { MachineSettingService } from './services/machine-setting-service';
import { EntryComponent } from './components/entry-component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { NgModule, Optional, SkipSelf, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MachineTypeComponent } from './components/machine-type/machine-type.component';
import { MachineTypeDetailComponent } from './components/machine-type/machine-type-detail.component';
import { MachineTypeService } from './services/machine-type-service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { DocumentViewerModule } from '@txtextcontrol/tx-ng-document-viewer';
import { LabintegrationAppRouting } from './labintegration-app-routing.module';
import { MachineSettingComponent } from './components/machine-setting/machine-setting.component';
import { MachineSettingDetailComponent } from './components/machine-setting/machine-setting-detail.component';
import { MachineTypeMappingComponent } from './components/machine-type-mapping/machine-type-mapping.component';
import { MachineTypeMappingDetailComponent } from './components/machine-type-mapping/machine-type-mapping-detail.component';
import { HlsevensplitComponent } from './components/hlsevensplit/hlsevensplit.component';
import { HlsevensplitDetailComponent } from './components/hlsevensplit/hlsevensplit-detail.component';
import { HlsevensplitService } from './services/hlsevensplit-service';
import { MachineResultLogListComponent } from './components/machine-result-log-list/machine-result-log-list.component';
import { MachineResultRowdataComponent } from './components/machine-result-rowdata/machine-result-rowdata.component';
import { MachineRowDatalogService } from './services/machine-row-datalog';
import { MachineResultLogService } from './services/machine-result-log-service';


@NgModule({
  declarations: [
    EntryComponent,
    MachineTypeComponent,
    MachineTypeDetailComponent,
    MachineSettingComponent,
    MachineSettingDetailComponent,
    MachineTypeMappingComponent,
    MachineTypeMappingDetailComponent,
    HlsevensplitComponent,
    HlsevensplitDetailComponent,
    MachineResultLogListComponent,
    MachineResultRowdataComponent
  ],
  imports: [
    LabintegrationAppRouting,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    // PatientServiceAppModule.forChild(),
    //AccountingBillingServiceAppModule.forChild(),
    NgSelectModule,
    AngularEditorModule,
    NgxDocViewerModule,
    DocumentViewerModule,
    FontAwesomeModule
  ],
  providers: [
    MachineTypeService,
    MachineSettingService,
    MachineTypeMappingService,
    HlsevensplitService,
    MachineRowDatalogService,
    MachineResultLogService

  ],
  exports: []
})
export class LabintegrationAppModule {

  constructor(@Optional() @SkipSelf() parentModule: LabintegrationAppModule) {
    if (parentModule) console.log("LabintegrationAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<LabintegrationAppModule> {
    return {
      ngModule: LabintegrationAppModule,
      providers: [
        // MachineTypeService
      ],
    };
  }
  static forChild(): ModuleWithProviders<LabintegrationAppModule> {
    return {
      ngModule: LabintegrationAppModule,
      providers: [
        MachineTypeService,
        MachineSettingService,
        MachineTypeMappingService,
        HlsevensplitService,
        MachineRowDatalogService,
        MachineResultLogService

      ]
    };
  }
}
