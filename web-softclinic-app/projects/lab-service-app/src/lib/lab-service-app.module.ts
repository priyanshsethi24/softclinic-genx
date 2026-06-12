import { NgModule, Optional, SkipSelf, ModuleWithProviders, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { EntryComponent } from './components/entry-component';
import { CommonModule } from '@angular/common';
import { LabServiceAppRoutingModule } from './lab-service-app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { AdditiveFixativeComponent } from './components/additive-fixative/additive-fixative.component';
import { AdditiveFixativeService } from './services/additive-fixative-service';
import { AdditiveFixativeDetailComponent } from './components/additive-fixative/additive-fixative-detail.component';
import { ContainerTypesComponent } from './components/container-type/container-types.component';
import { ContainerTypeDetailComponent } from './components/container-type/container-type-detail.component';
import { ContainerTypeService } from './services/container-type-service';
import { MacroDataComponent } from './components/macro-data/macro-data.component';
import { MacroDataDetailComponent } from './components/macro-data/macro-data-detail.component';
import { MacroDataService } from './services/macro-data-service';
import { SpecimenComponent } from './components/specimen/specimen.component';
import { SpecimenDetailComponent } from './components/specimen/specimen-detail.component';
import { StainingMethodDetailComponent } from './components/staining-method/staining-method-detail.component';
import { StainingMethodComponent } from './components/staining-method/staining-method.component';
import { SpecimenService } from './services/specimen-service';
import { StainingMethodService } from './services/staining-method-service';
import { SpecimenRemarksDetailComponent } from './components/specimen-remarks/specimen-remarks-detail.component';
import { SpecimenRemarksComponent } from './components/specimen-remarks/specimen-remarks.component';
import { SpecimenRemarksService } from './services/specimen-remarks-service';
import { InvestigationResultTypeComponent } from './components/investigation-result-type/investigation-result-type.component';
import { InvestigationResultTypeDetailComponent } from './components/investigation-result-type/investigation-result-type-detail.component';
import { InvestigationResultTypeService } from './services/investigation-result-type-service';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { InvestigationService } from './services/investigation-service';
import { InvestigationComponent } from './components/investigation/investigation.component';
import { InvestigationDetailComponent } from './components/investigation/investigation-detail.component';
import { InvestigationMoreInfoComponent } from './components/investigation/investigation-more-info/investigation-more-info.component';
import { SpecimenInfoTableComponent } from './components/investigation/specimen-info-table/specimen-info-table.component';
import { SpecimenInfoComponent } from './components/investigation/specimen-info/specimen-info.component';
import { DeltaCheckComponent } from './components/investigation/delta-check/delta-check.component';
import { InvestigationProfileComponent } from './components/investigation/investigation-profile/investigation-profile.component';
import { DocumentViewerModule } from '@txtextcontrol/tx-ng-document-viewer';
import { SharedService } from './services/shared.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { ResultEntryConfigurationDetailComponent } from './components/investigation/result-entry-configuration-detail/result-entry-configuration-detail.component';
import { ResultEntryCodedElementComponent } from './components/investigation/result-entry-configuration-detail/result-entry-coded-element/result-entry-coded-element.component';
import { ResultEntryReferenceRangeComponent } from './components/investigation/result-entry-configuration-detail/result-entry-reference-range/result-entry-reference-range.component';
import { ResultEntryResultTextComponent } from './components/investigation/result-entry-configuration-detail/result-entry-result-text/result-entry-result-text.component';
import { DerivedResultComponent } from './components/investigation/derived-result/derived-result.component';
import { DerivedResultListComponent } from './components/investigation/derived-result/derived-result-list/derived-result-list.component';
import { FormulaConfigurationToolComponent } from './components/investigation/derived-result/formula-configuration-tool/formula-configuration-tool.component';
import { ResultEntryParameterConfigurationComponent } from './components/investigation/result-entry-configuration-detail/result-entry-parameter-configuration/result-entry-parameter-configuration.component';
import { ResultEntrySubParameterConfigurationComponent } from './components/investigation/result-entry-configuration-detail/result-entry-sub-parameter-configuration/result-entry-sub-parameter-configuration.component';
import { RequisitionsComponent } from './components/requisitions/requisitions.component';
import { RequisitionsDetailComponent } from './components/requisitions/requisitions-detail.component';
import { InvestigationOrderDetailComponent } from './components/requisitions/investigation-order-detail/investigation-order-detail.component';
import { PatientServiceAppModule } from 'patient-service-app';
import { AccountingBillingServiceAppModule } from 'accounting-billing-service-app';
import { LabResultEntryComponent } from './components/requisitions/lab-result-entry/lab-result-entry.component';
import { RequisitionsEntryService } from './services/requisitions-entry-service';
import { ResultCertificationComponent } from './components/requisitions/result-certification/result-certification.component';
import { InvestigationReportPrintComponent } from './components/requisitions/investigation-report-print/investigation-report-print.component';
import { RequisitionSettingComponent } from './components/requisitions/requisition-setting/requisition-setting.component';
import { CommonServiceAppModule, LocationService } from 'common-service-app';
import { RequisitionSampleCollectionComponent } from './components/requisitions/requisition-sample-collection/requisition-sample-collection.component';
import { SampleReceiveAcceptanceComponent } from './components/requisitions/sample-receive-acceptance/sample-receive-acceptance.component';
// import { MachineTypeComponent } from './components/machine-type/machine-type.component';
// import { MachineTypeDetailComponent } from './components/machine-type/machine-type-detail.component';
// import { MachineTypeService } from './services/machine-type-service';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { SearchPipe } from './search.pipe';
import { PatientDetailsComponent } from './components/requisitions/patient-details/patient-details.component';
import { ResultEntryTemplateComponent } from './components/investigation/result-entry-configuration-detail/result-entry-template/result-entry-template.component';
import { RadiologyRequistionsComponent } from './components/requisitions/radiology-requistions/radiology-requisitions.component';
import { RadiologyRequisitionService } from './services/radiology-requisition-service';
import { RadiologyRequisitionReportComponent } from './components/requisitions/radiology-requistions/radiology-requisition-report/radiology-requisition-report.component';
import { ParameterListComponent } from './components/requisitions/requisition-sample-collection/parameter-list/parameter-list.component';
import { ParameterDefinitionComponent } from './components/investigation/parameter-definition/parameter-definition.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { RadiologyTemplateMasterComponent } from './components/radiology-template-master/radiology-template-master.component';
import { RadiologyRequisitionTemplateMasterService } from './services/radiology-requisition-template-master-service';
import { RadiologyTemplateCreateComponent } from './components/radiology-template-master/radiology-template-create/radiology-template-create.component';
import { RadiologyTemplateServiceLinkComponent } from './components/radiology-template-service-link/radiology-template-service-link.component';
import { RadiologyTemplateServiceLinkService } from './services/radiology-template-service-link-service';
import { RadiologyTemplateServiceDetailComponent } from './components/radiology-template-service-link/radiology-template-service-detail/radiology-template-service-detail.component';
import { RadiologyDoctorLinkComponent } from './components/radiology-doctor-link/radiology-doctor-link.component';
import { RadiologyTemplateDoctorLinkService } from './services/radiology-template-doctor-link-service';
import { RadiologyTemplateDoctorLinkDetailComponent } from './components/radiology-doctor-link/radiology-template-doctor-link-detail/radiology-template-doctor-link-detail.component';
import { ParameterMasterComponent } from './components/investigation/parameter-master/parameter-master.component';
import { InvestigationReportPrint2Component } from './components/requisitions/investigation-report-print2/investigation-report-print2.component';
import { LabBillingListComponent } from './components/lab-billing-list/lab-billing-list.component';
import { LabReceiptListComponent } from './components/lab-receipt-list/lab-receipt-list.component';
import { RadiologyBillingListComponent } from './components/radiology-billing-list/radiology-billing-list.component';
import { RadiologyReceiptListComponent } from './components/radiology-receipt-list/radiology-receipt-list.component';
import { OutsourceReportComponent } from './components/requisitions/outsource-report/outsource-report.component';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { PendingMachineResultsComponent } from './components/requisitions/pending-machine-results/pending-machine-results.component';
import { PendingMachineResultDetailComponent } from './components/requisitions/pending-machine-results/pending-machine-result-detail.component';
import { MachineResultService } from './services/machine-result-service';

@NgModule({
  declarations: [
    EntryComponent,
    AdditiveFixativeComponent,
    AdditiveFixativeDetailComponent,
    ContainerTypesComponent,
    ContainerTypeDetailComponent,
    SpecimenComponent,
    SpecimenDetailComponent,
    StainingMethodComponent,
    StainingMethodDetailComponent,
    MacroDataComponent,
    MacroDataDetailComponent,
    SpecimenRemarksComponent,
    SpecimenRemarksDetailComponent,
    InvestigationResultTypeComponent,
    InvestigationResultTypeDetailComponent,
    InvestigationResultTypeDetailComponent,
    InvestigationComponent,
    InvestigationDetailComponent,
    InvestigationMoreInfoComponent,
    SpecimenInfoComponent,
    SpecimenInfoTableComponent,
    DeltaCheckComponent,
    InvestigationProfileComponent,
    ResultEntryConfigurationDetailComponent,
    ResultEntryCodedElementComponent,
    ResultEntryReferenceRangeComponent,
    ResultEntryResultTextComponent,
    DerivedResultComponent,
    DerivedResultListComponent,
    FormulaConfigurationToolComponent,
    ResultEntryParameterConfigurationComponent,
    ResultEntrySubParameterConfigurationComponent,
    RequisitionsComponent,
    RequisitionsDetailComponent,
    InvestigationOrderDetailComponent,
    LabResultEntryComponent,
    ResultCertificationComponent,
    InvestigationReportPrintComponent,
    RequisitionSettingComponent,
    RequisitionSampleCollectionComponent,
    SampleReceiveAcceptanceComponent,
    SearchPipe,
    PatientDetailsComponent,
    ResultEntryTemplateComponent,
    RadiologyRequistionsComponent,
    RadiologyRequisitionReportComponent,
    ParameterListComponent,
    ParameterDefinitionComponent,
    RadiologyTemplateMasterComponent,
    RadiologyTemplateCreateComponent,
    RadiologyTemplateServiceLinkComponent,
    RadiologyTemplateServiceDetailComponent,
    RadiologyDoctorLinkComponent,
    RadiologyTemplateDoctorLinkDetailComponent,
    ParameterMasterComponent,
    InvestigationReportPrint2Component,
    LabBillingListComponent,
    LabReceiptListComponent,
    RadiologyBillingListComponent,
    RadiologyReceiptListComponent,
    OutsourceReportComponent,
    PendingMachineResultsComponent,
    PendingMachineResultDetailComponent,
  ],

  imports: [
    CommonModule,
    LabServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    PatientServiceAppModule.forChild(),
    AccountingBillingServiceAppModule,
    CommonServiceAppModule.forChild(),
    NgSelectModule,
    AngularEditorModule,
    NgxDocViewerModule,
    DocumentViewerModule,
    FontAwesomeModule,
    NgxSpinnerModule,
    MatIconModule,
    NgxDropzoneModule
  ],
  providers: [
    AdditiveFixativeService,
    ContainerTypeService,
    SpecimenService,
    StainingMethodService,
    MacroDataService,
    SpecimenRemarksService,
    InvestigationResultTypeService,
    InvestigationService,
    SharedService,
    RequisitionsEntryService,
    LocationService,
    RadiologyRequisitionService,
    RadiologyRequisitionTemplateMasterService,
    RadiologyTemplateServiceLinkService,
    RadiologyTemplateDoctorLinkService,
    MachineResultService,
  ],
  exports: [
    InvestigationReportPrintComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class LabServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: LabServiceAppModule) {
    if (parentModule) console.log("LabServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<LabServiceAppModule> {
    return {
      ngModule: LabServiceAppModule,
      providers: [
        AdditiveFixativeService,
        ContainerTypeService,
        SpecimenService,
        StainingMethodService,
        MacroDataService,
        SpecimenRemarksService,
        InvestigationResultTypeService,
        InvestigationService,
        SharedService,
        RequisitionsEntryService,
        RadiologyRequisitionService,
        RadiologyRequisitionTemplateMasterService,
        RadiologyTemplateServiceLinkService
      ],
    };
  }

  static forChild(): ModuleWithProviders<LabServiceAppModule> {
    return {
      ngModule: LabServiceAppModule,
      providers: [

      ]
    };
  }
}
