import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaintenanceManagementServiceAppRoutingRoutingModule } from './maintenance-management-service-app-routing-routing.module';
import { EntryComponent } from './components/entry-component.component';
import { CommonErrorComponent } from './components/common-component/common-error/common-error.component';
import { SearchableSelectComponent } from './components/common-component/searchable-select/searchable-select.component';
import { StatusSwitchComponent } from './components/common-component/status-switch/status-switch.component';
import { DashboardWidgetComponent } from './components/dashboard-widget/dashboard-widget.component';
import { MaintenanceDashboardComponent } from './components/maintenance-dashboard/maintenance-dashboard.component';
import { ModelPreventiveMaintenanceComponent } from './components/model-preventive-maintenance/model-preventive-maintenance.component';
import { ModelPreventiveMaintenanceDetailsComponent } from './components/model-preventive-maintenance/model-preventive-maintenance-details/model-preventive-maintenance-details.component';
import { PreventiveMaintenanceComponent } from './components/preventive-maintenance/preventive-maintenance.component';
import { PreventiveMaintenanceDetailsComponent } from './components/preventive-maintenance/preventive-maintenance-details/preventive-maintenance-details.component';
import { StaticMasterCommonComponent } from './components/Static-Masters/static-master-common/static-master-common.component';
import { SharedModule } from './shared/shared.module';
import { PckGeneralComponentsModule, FormValidationService, ResourceTranslationService, TableComponent, TextColumnComponent } from 'pck-general-components';
import { SharedService } from './services/shared.service';
import { ModelPreventiveMaintenanceService } from './services/model-preventive-maintenance-service';
import { PreventiveMaintenanceService } from './services/preventive-maintenance-service';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { MaintenanceModalComponent } from './components/maintenance-dashboard/maintenance-modal/maintenance-modal.component';
import { AssetManagementAppModule } from 'asset-management-app';


@NgModule({
  declarations: [
    EntryComponent,
    CommonErrorComponent,
    DashboardWidgetComponent,
    MaintenanceDashboardComponent,
    ModelPreventiveMaintenanceComponent,
    ModelPreventiveMaintenanceDetailsComponent,
    PreventiveMaintenanceComponent,
    PreventiveMaintenanceDetailsComponent,
    StaticMasterCommonComponent,
    MaintenanceModalComponent,
  ],
  imports: [
    CommonModule,
    MaintenanceManagementServiceAppRoutingRoutingModule,
    SharedModule,
    PckGeneralComponentsModule,
    NgMultiSelectDropDownModule.forRoot(),
    AssetManagementAppModule.forChild(),
    // TableComponent,
    // TextColumnComponent
  ],
  providers: [
    SharedService,
    FormValidationService,
    ResourceTranslationService,
    ModelPreventiveMaintenanceService,
    PreventiveMaintenanceService,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class MaintenanceManagementServiceAppModule { }
