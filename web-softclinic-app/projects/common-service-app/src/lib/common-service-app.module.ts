import { ApplicationConfigurationsService } from './services/application-configurations-service';
import { NationalityComponent } from './components/nationality/nationality.component';
import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
} from "@angular/core";
import { JwBootstrapSwitchNg2Module } from 'jw-bootstrap-switch-ng2';
import { PckApiModule } from "pck-api";
import { PckGeneralComponentsModule } from "pck-general-components";
import { CommonServiceAppRoutingModule } from "./common-service-app-routing.module";
import { LocationsComponent } from "./components/locations/locations.component";
import { LocationDetailComponent } from "./components/locations/location-detail.component";
import { FacilitysDetailComponent } from "./components/failitys/facilitys-detail.component";
import { FailitysComponent } from "./components/failitys/failitys.component";
import { ServicesComponent } from "./components/services/services.component";
import { ServicesDetailComponent } from "./components/services/services-detail.component";
import { DepartmentsComponent } from "./components/departments/departments.component";
import { DepartmentsDetailComponent } from "./components/departments/departments-detail.component";
import { CountrysComponent } from "./components/countrys/countrys.component";
import { CountrysDetailComponent } from "./components/countrys/countrys-detail.component";
import { StatesComponent } from "./components/states/states.component";
import { StatesDetailComponent } from "./components/states/states-detail.component";
import { CitysComponent } from "./components/citys/citys.component";
import { CitysDetailComponent } from "./components/citys/citys-detail.component";
import { RelationshipsComponent } from "./components/relationships/relationships.component";
import { RelationshipsDetailComponent } from "./components/relationships/relationships-detail.component";
import { ReligionsComponent } from "./components/religions/religions.component";
import { ReligionsDetailComponent } from "./components/religions/religions-detail.component";
import { IdentificationTypessComponent } from "./components/identification-typess/identification-typess.component";
import { IdentificationTypessDetailComponent } from "./components/identification-typess/identification-typess-detail.component";
import { DistrictsComponent } from "./components/districts/districts.component";
import { DistrictsDetailComponent } from "./components/districts/districts-detail.component";
import { ReferralssComponent } from "./components/referralss/referralss.component";
import { ReferralssDetailComponent } from "./components/referralss/referralss-detail.component";
import { LocationService } from "./services/location-service";
import { AppointmentService } from "./services/appointment-service";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { EntryComponent } from "./components/entry-component";
import { CommissionService } from "./services/commission-service";
import { DepartmentService } from "./services/department-service";
import { FacilityService } from "./services/facility-service";
import { InvoiceService } from "./services/invoice-service";
import { ServiceUsageService } from "./services/service-usage-service";
import { TpaMasterService } from "./services/tpa-master-service";
import { VendorService } from "./services/vendor-service";
import { VisitService } from "./services/visit-service";
import { PriceListService } from "./services/price-list-service";
import { CountryService } from "./services/country-service";
import { NationalityService } from './services/nationality-service';
import { StateService } from "./services/state-service";
import { CityService } from "./services/city-service";
import { RelationshipService } from "./services/relationship-service";
import { ReligionsService } from "./services/religions-service";
import { IdentificationTypesService } from "./services/identification-types-service";
import { NamespacesService } from "./services/namespaces-service";
import { DistrictService } from "./services/district-service";
import { ReferralsService } from "./services/referrals-service";
import { ServicePerformingLocationsComponent } from "./components/service-performing-locations/service-performing-locations.component";
import { ServicePerformingLocationsDetailComponent } from "./components/service-performing-locations/service-performing-locations-detail.component";
import { ServicesService } from "./services/services-service";
import { CommonModule, registerLocaleData } from "@angular/common";
import { ServicesInformationDetailComponent } from "./components/services-information/services-information-detail.component";
import { ServicesInformationComponent } from "./components/services-information/services-information.component";
import { ServicesInformationService } from "./services/services-information-service";
import { ServiceRequisitionRestrictionsComponent } from "./components/service-requisition-restrictions/service-requisition-restrictions.component";
import { ServiceRequisitionRestrictionsDetailComponent } from "./components/service-requisition-restrictions/service-requisition-restrictions-detail.component";
import { ServiceEquipmentDetailsComponent } from "./components/service-equipment-details/service-equipment-details.component";
import { ServiceEquipmentDetailsDetailComponent } from "./components/service-equipment-details/service-equipment-details-detail.component";
import { ServiceTerminologyAreasComponent } from "./components/service-terminology-areas/service-terminology-areas.component";
import { ServiceTerminologyAreasDetailComponent } from "./components/service-terminology-areas/service-terminology-areas-detail.component";
import { ServiceMandatoryQuestionsComponent } from "./components/service-mandatory-questions/service-mandatory-questions.component";
import { ServiceMandatoryQuestionsDetailComponent } from "./components/service-mandatory-questions/service-mandatory-questions-detail.component";
import { ServiceAdditionalDocumentsComponent } from "./components/service-additional-documents/service-additional-documents.component";
import { ServiceAdditionalDocumentsDetailComponent } from "./components/service-additional-documents/service-additional-documents-detail.component";
import { ServiceAdditionalDocumentService } from "./services/service-additional-document-service";
import { ServiceEquipmentDetailService } from "./services/service-equipment-detail-service";
import { ServiceMandatoryQuestionService } from "./services/service-mandatory-question-service";
import { ServicePerformingLocationService } from "./services/service-performing-location-service";
import { ServiceRequisitionRestrictionService } from "./services/service-requisition-restriction-service";
import { ServiceTerminologyAreaService } from "./services/service-terminology-area-service";
import { ServiceInformationSettingsDetailComponent } from "./components/service-information-settings/service-information-settings-detail.component";
import { ServiceInformationSettingsComponent } from "./components/service-information-settings/service-information-settings.component";
import { ServicesInformationSettingService } from "./services/services-information-setting-service";
import { ServiceInformationConfigSettingsService } from "./services/service-information-config-settings-service";
import { ServiceGroupMastersComponent } from "./components/service-group-masters/service-group-masters.component";
import { ServiceGroupMastersDetailComponent } from "./components/service-group-masters/service-group-masters-detail.component";
import { ServiceTariffsComponent } from "./components/service-tariffs/service-tariffs.component";
import { ServiceTariffsDetailComponent } from "./components/service-tariffs/service-tariffs-detail.component";
import { ServiceTariffService } from "./services/service-tariff-service";
import { ServiceTypeMastersComponent } from "./components/service-type-masters/service-type-masters.component";
import { ServiceTypeMastersDetailComponent } from "./components/service-type-masters/service-type-masters-detail.component";
import { ServiceTypeMasterService } from "./services/service-type-master-service";
import { ServiceCategoryMastersComponent } from "./components/service-category-masters/service-category-masters.component";
import { ServiceCategoryMastersDetailComponent } from "./components/service-category-masters/service-category-masters-detail.component";
import { ServiceCategoryMasterService } from "./services/service-category-master-service";
import { BloodComponentMastersComponent } from "./components/blood-component-masters/blood-component-masters.component";
import { BloodComponentMastersDetailComponent } from "./components/blood-component-masters/blood-component-masters-detail.component";
import { BloodComponentMasterService } from "./services/blood-component-master-service";
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { MandatoryQuestionnaireMastersComponent } from "./components/mandatory-questionnaire-masters/mandatory-questionnaire-masters.component";
import { MandatoryQuestionnaireMastersDetailComponent } from "./components/mandatory-questionnaire-masters/mandatory-questionnaire-masters-detail.component";
import { MandatoryQuestionnaireMasterService } from "./services/mandatory-questionnaire-masters-service";
import { AppointmentRestrictionMastersComponent } from "./components/appointment-restriction-masters/appointment-restriction-masters.component";
import { AppointmentRestrictionMastersDetailComponent } from "./components/appointment-restriction-masters/appointment-restriction-masters-detail.component";
import { AppointmentRestrictionMasterService } from "./services/appointment-restriction-master-service";
import { ConsentFormMastersComponent } from "./components/consent-form-masters/consent-form-masters.component";
import { ConsentFormMastersDetailComponent } from "./components/consent-form-masters/consent-form-masters-detail.component";
import { ConsentFormMasterService } from "./services/consent-form-master-service";
import { ConfigurationMastersComponent } from "./components/configuration-masters/configuration-masters.component";
import { ConfigurationMastersDetailComponent } from "./components/configuration-masters/configuration-masters-detail.component";
import { ConfigurationMasterService } from "./services/configuration-master-service";
import { NgSelectModule } from "@ng-select/ng-select";
import { CurrencyMastersComponent } from "./components/currency-masters/currency-masters.component";
import { CurrencyMastersDetailComponent } from "./components/currency-masters/currency-masters-detail.component";
import { CurrencyMasterService } from "./services/currency-master-service";
import { FinancialClassMastersComponent } from "./components/financial-class-masters/financial-class-masters.component";
import { FinancialClassMastersDetailComponent } from "./components/financial-class-masters/financial-class-masters-detail.component";
import { FinancialClassMasterService } from "./services/financial-class-master-service";
import { SystemSettingsComponent } from "./components/system-settings/system-settings.component";
import { SystemSettingService } from "./services/system-setting-service";
import { LicenseService } from "./services/license-service";
import { ServiceCenterMastersDetailComponent } from "./components/service-center-masters/service-center-masters-detail.component";
import { ServiceCenterMastersComponent } from "./components/service-center-masters/service-center-masters.component";
import { ServiceCenterMasterService } from "./services/service-center-master-service";
import { FacilityAffiliationOrgDetailsComponent } from "./components/failitys/facility-affiliation-org-details/facility-affiliation-org-details.component";
import { FacilityContactPersonDetailsComponent } from "./components/failitys/facility-contact-person-details/facility-contact-person-details.component";
import { FacilityAddressComponent } from "./components/failitys/facilityaddress/facility-address.component";
import { FacilityAddressService } from "./services/facility-address";
import { FacilityContactPersonDetailsService } from "./services/facility-contact-person-details";
import { FacilityAffiliationOrgDetailsService } from "./services/facility-affiliation-org-details";
import { EquipmentMastersDetailComponent } from "./components/equipment-masters/equipment-masters-detail.component";
import { EquipmentMastersComponent } from "./components/equipment-masters/equipment-masters.component";
import { EquipmentMasterService } from "./services/equipment-master-service";
import { EquipmentGroupMastersComponent } from "./components/equipment-group-masters/equipment-group-masters.component";
import { EquipmentGroupMastersDetailComponent } from "./components/equipment-group-masters/equipment-group-masters-detail.component";
import { DesignationMastersComponent } from "./components/designation-masters/designation-masters.component";
import { DesignationMastersDetailComponent } from "./components/designation-masters/designation-masters-detail.component";
import { DesignationMasterService } from "./services/designation-master-service";
import { TerminologyCodificationsMastersComponent } from "./components/terminology-codifications-masters/terminology-codifications-masters.component";
import { TerminologyCodificationsMastersDetailComponent } from "./components/terminology-codifications-masters/terminology-codifications-masters-detail.component";
import { TerminologyCodificationsMasterService } from "./services/terminology-codifications-master-service";
import { ApplicableVisitTypeMastersComponent } from "./components/applicable-visit-type-masters/applicable-visit-type-masters.component";
import { ApplicableVisitTypeMastersDetailComponent } from "./components/applicable-visit-type-masters/applicable-visit-type-masters-detail.component";
import { ApplicableVisitTypeMasterService } from "./services/applicable-visit-type-master-service";
import { ServiceConfigSetupMastersComponent } from "./components/service-config-setup-masters/service-config-setup-masters.component";
import { ServiceConfigSetupMastersDetailComponent } from "./components/service-config-setup-masters/service-config-setup-masters-detail.component";
import { ServiceConfigSetupMasterService } from "./services/service-config-setup-master-service";
import { CommonService } from "./services/common-service";
import { PaymentService } from './services/payment-service';
import { ComingSoonComponent } from './components/coming-soon/coming-soon.component';
import { UomMasterComponent } from './components/uom-master/uom-master.component';
import { UomMasterDetailComponent } from './components/uom-master/uom-master-detail.component';
import { UOMMasterService } from './services/uom-master-service';
import { OccupationMastersComponent } from './components/occupation-masters/occupation-masters.component';
import { OccupationMastersDetailComponent } from './components/occupation-masters/occupation-masters-detail.component';
import { OccupationMasterService } from './services/occupation-master-service';
import { EmployeeSpecialityComponent } from './components/employee-speciality/employee-speciality.component';
import { EmployeeSpecialityDetailComponent } from './components/employee-speciality/employee-speciality-detail.component';
import { EmployeeSpecialityService } from "./services/employee-speciality-service";
import { TenantcodeComponent } from './components/tenantcode/tenantcode.component';
import { TenantcodeService } from './services/tenantcode-service';
import localeFr from "@angular/common/locales/fr";
import localeEs from "@angular/common/locales/es";
import localeAr from '@angular/common/locales/ar';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { SharedService } from './services/shared.service';
import { CsvimportComponent } from './components/csvimport/csvimport.component';
registerLocaleData(localeFr);
registerLocaleData(localeEs);
registerLocaleData(localeAr);
import { MatMomentDateModule, MAT_MOMENT_DATE_FORMATS } from '@angular/material-moment-adapter';
import { MomentUtcDateAdapter } from './utilities/moment-utc-date-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralImportComponent } from './components/general-import/general-import.component';
import { NationalityDetailComponent } from './components/nationality/nationality-detail.component';
import { ApplicationConfigurationMastersDetailComponent } from './components/application-configuration-masters/application-configuration-masters-detail.component';
import { ApplicationConfigurationMasterService } from './services/application-configuration-master-service';
import { OutPatientAppointmentLaboratoryComponent } from './components/application-configuration-masters/out-patient-appointment-laboratory/out-patient-appointment-laboratory.component';
import { ColorcodeConfigurationAppointmentComponent } from './components/application-configuration-masters/colorcode-configuration-appointment/colorcode-configuration-appointment.component';
import { ColorcodeConfigurationSchedularslotComponent } from './components/application-configuration-masters/colorcode-configuration-schedularslot/colorcode-configuration-schedularslot.component';
import { LaboratoryApplicationConfigurationDetailComponent } from './components/laboratory-application-configuration-detail/laboratory-application-configuration-detail.component';
import { LaboratoryApplicationConfigurationService } from "./services/laboratory-application-configuration-service";
import { GeneralConfigurationsComponent } from './components/general-configurations/general-configurations.component';
import { ApplicationLanguageDetailComponent } from './components/general-configurations/application-language-detail/application-language-detail.component';
import { EmployeeAddressEtailsComponent } from './components/general-configurations/employee-address-etails/employee-address-etails.component';
import { ApplicationDateTimeFormatsComponent } from './components/general-configurations/application-date-time-formats/application-date-time-formats.component';
import { VoiceTextConversionFunctionalityComponent } from './components/general-configurations/voice-text-conversion-functionality/voice-text-conversion-functionality.component';
// import { VpatientBannerFormateComponent } from './components/general-configurations/vpatient-banner-formate/vpatient-banner-formate.component';
import { GeneralConfigurationtwithOptionComponent } from './components/general-configurationtwith-option/general-configurationtwith-option.component';
import { ColorPickerModule } from 'ngx-color-picker';
import { DoctorwiseTarrifService } from './services/doctor-wise-tarrif-service';
import { WidgetSettingComponent } from './components/widget-setting/widget-setting.component';
import { widgettagService } from './services/widgettag-service';
import { ApplicationConfigurationPatientaccountComponent } from './components/application-configuration-patientaccount/application-configuration-patientaccount.component';
import { ApplicationConfigurationPatientAccountService } from './services/application-configuration-patient-account';
import { ApplicationConfigurationBedmanagementComponent } from './components/application-configuration-bedmanagement/application-configuration-bedmanagement.component';
import { ApplicationConfigurationBedManageService } from './services/application-configuration-bedmanage';
import { PaperSettingComponent } from './components/general-configurations/paper-setting/paper-setting.component';
import { ListPackageComponent } from './components/package/list-package.component';
import { PackageDetailComponent } from './components/package/package-detail.component';
import { PrescriptionandVisitSummaryConfigurationComponent } from './components/application-configuration-masters/prescriptionand-visit-summary-configuration/prescriptionand-visit-summary-configuration.component';
import { PackageService } from './services/package-service';
import { BillingClassComponent } from './components/package/billing-class/billing-class.component';
import { PackageServiceComponent } from './components/package/inclusion-exclusion/package-service/package-service.component';
import { PackageItemsComponent } from './components/package/inclusion-exclusion/package-items/package-items.component';
import { PaperPrintService } from './services/paper-print-service';
import { ReportConfigurationComponent } from './components/general-configurations/report-configuration/report-configuration.component';
import { ServiceTariffBedwiseComponent } from './components/service-tariffs/service-tariff-bedwise/service-tariff-bedwise.component';
import { ServiceTariffOraganisationwiseComponent } from './components/service-tariffs/service-tariff-oraganisationwise/service-tariff-oraganisationwise.component';
import { ServiceTariffDoctorwiseComponent } from './components/service-tariffs/service-tariff-doctorwise/service-tariff-doctorwise.component';
import { OrganisationBedwiseComponent } from './components/service-tariffs/organisation-bedwise/organisation-bedwise.component';
import { SectionMasterComponent } from './components/section-master/section-master.component';
import { SectionMasterDetailComponent } from './components/section-master/section-master-detail.component';
import { SectionMasterService } from './services/section-master-service';
import { TimeZoneService } from './services/timezone-service';
import { ApplicationConfigurationIntegrationComponent } from './components/application-configuration-integration/application-configuration-integration.component';
import { ServiceAccountCategoryTenentService } from './services/serviceaccountcategorytenent-service';
import { TenantcodeFacilityComponent } from './components/tenantcode/tenantcode-facility/tenantcode-facility.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { InventoryNotificationSettingsComponent } from './components/general-configurations/inventory-notification-settings/inventory-notification-settings.component';
import { InventoryNotificationService } from './services/inventory-notification-settings-service';
import { CertificateDataMasterCreateComponent } from './components/certificate-master/certificate-data-master-create/certificate-data-master-create.component';
import { CertificatemasterService } from './services/certificatemaster-service';
import { CertificateDataMasterComponent } from './components/certificate-master/certificate-data-master/certificate-data-master.component';
import { CertificateReportComponent } from './components/certificate-master/certificate-report/certificate-report.component';
import { CerificateDataPreviewComponent } from './components/certificate-master/cerificate-data-preview/cerificate-data-preview.component';
import { CommonUsedAppModule } from 'common-module-service-app';
import { CertificatePreviousReportComponent } from './components/certificate-master/certificate-previous-report/certificate-previous-report.component';
import { ReportSettingComponent } from './components/general-configurations/report-setting/report-setting.component';
import { ReportTemplateConfigService } from './services/report-template-config-service';
import { DischargeSummarySettingComponent } from './components/general-configurations/discharge-summary-setting/discharge-summary-setting.component';
import { DischargeSummaryService } from './services/discharge-summary-service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { BillingprintsequenceComponent } from './components/general-configurations/billingprintsequence/billingprintsequence.component';
import { BillingPrintSequenceService } from './services/billing-print-sequence-service';
import { LabelPrintSettingComponent } from './components/general-configurations/label-print-setting/label-print-setting.component';
import { LabelPrintSettingService } from './services/Label-Print-Setting-Service';
import { ZipcodePincodeConfigurationComponent } from './components/general-configurations/zipcode-pincode-configuration/zipcode-pincode-configuration.component';
import { ThermalPrinterSettingComponent } from './components/general-configurations/thermal-printer-setting/thermal-printer-setting.component';
import { ThermalPrinterService } from './services/thermal-printer-serivce';



@NgModule({
  imports: [
    CommonModule,
    CommonServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    CommonUsedAppModule.forChild(),
    NgSelectModule,
    AngularEditorModule,
    JwBootstrapSwitchNg2Module,
    ColorPickerModule,
    NgxSpinnerModule,
    FontAwesomeModule
  ],
  declarations: [
    EntryComponent,
    LocationsComponent,
    LocationDetailComponent,
    FailitysComponent,
    FacilitysDetailComponent,
    ServicesComponent,
    ServicesDetailComponent,
    DepartmentsComponent,
    DepartmentsDetailComponent,
    CountrysComponent,
    CountrysDetailComponent,
    ServicePerformingLocationsComponent,
    ServicePerformingLocationsDetailComponent,
    StatesComponent,
    StatesDetailComponent,
    ServicesInformationComponent,
    ServicesInformationDetailComponent,
    ServiceRequisitionRestrictionsComponent,
    ServiceRequisitionRestrictionsDetailComponent,
    ServiceEquipmentDetailsComponent,
    ServiceEquipmentDetailsDetailComponent,
    ServiceTerminologyAreasComponent,
    ServiceTerminologyAreasDetailComponent,
    ServiceMandatoryQuestionsComponent,
    ServiceMandatoryQuestionsDetailComponent,
    ServiceAdditionalDocumentsComponent,
    ServiceAdditionalDocumentsDetailComponent,
    ServiceInformationSettingsComponent,
    ServiceInformationSettingsDetailComponent,
    CitysComponent,
    CitysDetailComponent,
    RelationshipsComponent,
    RelationshipsDetailComponent,
    ReligionsComponent,
    ReligionsDetailComponent,
    IdentificationTypessComponent,
    IdentificationTypessDetailComponent,
    DistrictsComponent,
    DistrictsDetailComponent,
    ReferralssComponent,
    ReferralssDetailComponent,
    ServiceGroupMastersComponent,
    ServiceGroupMastersDetailComponent,
    ServiceTariffsComponent,
    ServiceTariffsDetailComponent,
    ServiceTypeMastersComponent,
    ServiceTypeMastersDetailComponent,
    ServiceCenterMastersComponent,
    ServiceCenterMastersDetailComponent,
    ServiceCategoryMastersComponent,
    ServiceCategoryMastersDetailComponent,
    BloodComponentMastersComponent,
    BloodComponentMastersDetailComponent,
    MandatoryQuestionnaireMastersComponent,
    MandatoryQuestionnaireMastersDetailComponent,
    AppointmentRestrictionMastersComponent,
    AppointmentRestrictionMastersDetailComponent,
    ConsentFormMastersComponent,
    ConsentFormMastersDetailComponent,
    ConfigurationMastersComponent,
    ConfigurationMastersDetailComponent,
    CurrencyMastersComponent,
    CurrencyMastersDetailComponent,
    FinancialClassMastersComponent,
    FinancialClassMastersDetailComponent,
    SystemSettingsComponent,
    FacilityAddressComponent,
    FacilityAffiliationOrgDetailsComponent,
    FacilityContactPersonDetailsComponent,
    EquipmentMastersComponent,
    EquipmentMastersDetailComponent,
    EquipmentGroupMastersComponent,
    EquipmentGroupMastersDetailComponent,
    DesignationMastersComponent,
    DesignationMastersDetailComponent,
    TerminologyCodificationsMastersComponent,
    TerminologyCodificationsMastersDetailComponent,
    ApplicableVisitTypeMastersComponent,
    ApplicableVisitTypeMastersDetailComponent,
    ServiceConfigSetupMastersComponent,
    ServiceConfigSetupMastersDetailComponent,
    ComingSoonComponent,
    UomMasterComponent,
    UomMasterDetailComponent,
    OccupationMastersComponent,
    OccupationMastersDetailComponent,
    EmployeeSpecialityComponent,
    EmployeeSpecialityDetailComponent,
    ServiceInformationSettingsDetailComponent,
    TenantcodeComponent,
    CsvimportComponent,
    GeneralImportComponent,
    NationalityDetailComponent,
    NationalityComponent,
    ApplicationConfigurationMastersDetailComponent,
    OutPatientAppointmentLaboratoryComponent,
    ColorcodeConfigurationAppointmentComponent,
    ColorcodeConfigurationSchedularslotComponent,
    LaboratoryApplicationConfigurationDetailComponent,
    GeneralConfigurationsComponent,
    ApplicationLanguageDetailComponent,
    EmployeeAddressEtailsComponent,
    ApplicationDateTimeFormatsComponent,
    VoiceTextConversionFunctionalityComponent,
    // VpatientBannerFormateComponent,
    LaboratoryApplicationConfigurationDetailComponent,
    GeneralConfigurationtwithOptionComponent,
    WidgetSettingComponent,
    ApplicationConfigurationPatientaccountComponent,
    ApplicationConfigurationBedmanagementComponent,
    PaperSettingComponent,
    ListPackageComponent,
    PackageDetailComponent,
    PrescriptionandVisitSummaryConfigurationComponent,
    BillingClassComponent,
    PackageServiceComponent,
    PackageItemsComponent,
    ReportConfigurationComponent,
    ServiceTariffBedwiseComponent,
    ServiceTariffOraganisationwiseComponent,
    ServiceTariffDoctorwiseComponent,
    OrganisationBedwiseComponent,
    ApplicationConfigurationIntegrationComponent,
    TenantcodeFacilityComponent,
    SectionMasterComponent,
    SectionMasterDetailComponent,
    InventoryNotificationSettingsComponent,
    CertificateDataMasterComponent,
    CertificateDataMasterCreateComponent,
    CertificateReportComponent,
    CerificateDataPreviewComponent,
    CertificatePreviousReportComponent,
    ReportSettingComponent,
    DischargeSummarySettingComponent,
    BillingprintsequenceComponent,
    LabelPrintSettingComponent,
    ZipcodePincodeConfigurationComponent,
    ThermalPrinterSettingComponent
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
    { provide: DateAdapter, useClass: MomentUtcDateAdapter },
    LocationService,
    AppointmentService,
    CommissionService,
    DepartmentService,
    FacilityService,
    InvoiceService,
    ServiceUsageService,
    TpaMasterService,
    VendorService,
    VisitService,
    PriceListService,
    CountryService,
    NationalityService,
    ServicesService,
    StateService,
    CityService,
    IdentificationTypesService,
    RelationshipService,
    ReligionsService,
    NamespacesService,
    DistrictService,
    ReferralsService,
    PackageService,
    CertificatemasterService,
    ServicesInformationService,
    ServiceAdditionalDocumentService,
    ServiceEquipmentDetailService,
    ServiceMandatoryQuestionService,
    ServicePerformingLocationService,
    DoctorwiseTarrifService,
    ServiceRequisitionRestrictionService,
    ServiceTerminologyAreaService,
    ServicesInformationSettingService,
    ServiceInformationConfigSettingsService,
    ServiceTypeMasterService,
    ServiceCenterMasterService,
    ServiceCategoryMasterService,
    BloodComponentMasterService,
    ServiceMandatoryQuestionService,
    AppointmentRestrictionMasterService,
    ConsentFormMasterService,
    ConfigurationMasterService,
    ServiceTariffService,
    CurrencyMasterService,
    FinancialClassMasterService,
    SystemSettingService,
    LicenseService,
    SystemSettingsComponent,
    FacilityAddressService,
    FacilityAffiliationOrgDetailsService,
    FacilityContactPersonDetailsService,
    EquipmentMasterService,
    DesignationMasterService,
    TerminologyCodificationsMasterService,
    ApplicableVisitTypeMasterService,
    ServiceConfigSetupMasterService,
    CommonService,
    PaymentService,
    UOMMasterService,
    OccupationMasterService,
    EmployeeSpecialityService,
    TenantcodeService,
    MandatoryQuestionnaireMasterService,
    SharedService,
    ApplicationConfigurationMasterService,
    ApplicationConfigurationsService,
    LaboratoryApplicationConfigurationService,
    widgettagService,
    ApplicationConfigurationPatientAccountService,
    ApplicationConfigurationBedManageService,
    PaperPrintService,
    SectionMasterService,
    TimeZoneService,
    ServiceAccountCategoryTenentService,
    InventoryNotificationService,
    ReportTemplateConfigService,
    DischargeSummaryService,
    BillingPrintSequenceService,
    LabelPrintSettingService,
    ThermalPrinterService
  ],
  exports: [ReferralssDetailComponent,
    ColorPickerModule],
})
export class CommonServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: CommonServiceAppModule) {
    if (parentModule) console.log("CommonServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<CommonServiceAppModule> {
    return {
      ngModule: CommonServiceAppModule,
      providers: [
        LocationService,
        AppointmentService,
        CommissionService,
        DepartmentService,
        FacilityService,
        InvoiceService,
        ServiceUsageService,
        TpaMasterService,
        VendorService,
        VisitService,
        PriceListService,
        CountryService,
        NationalityService,
        ServicesService,
        StateService,
        CityService,
        RelationshipService,
        ReligionsService,
        IdentificationTypesService,
        NamespacesService,
        DistrictService,
        ReferralsService,
        PackageService,
        CertificatemasterService,
        ServicesInformationService,
        ServiceAdditionalDocumentService,
        ServiceEquipmentDetailService,
        ServiceMandatoryQuestionService,
        ServicePerformingLocationService,
        DoctorwiseTarrifService,
        ServiceRequisitionRestrictionService,
        ServiceTerminologyAreaService,
        ServicesInformationSettingService,
        ServiceInformationConfigSettingsService,
        ServiceTypeMasterService,
        ServiceCenterMasterService,
        ServiceCategoryMasterService,
        BloodComponentMasterService,
        MandatoryQuestionnaireMasterService,
        AppointmentRestrictionMasterService,
        ConsentFormMasterService,
        ConfigurationMasterService,
        ServiceTariffService,
        CurrencyMasterService,
        FinancialClassMasterService,
        SystemSettingService,
        LicenseService,
        SystemSettingsComponent,
        FacilityAddressService,
        FacilityAffiliationOrgDetailsService,
        FacilityContactPersonDetailsService,
        EquipmentMasterService,
        DesignationMasterService,
        TerminologyCodificationsMasterService,
        ApplicableVisitTypeMasterService,
        ServiceConfigSetupMasterService,
        CommonService,
        UOMMasterService,
        OccupationMasterService,
        EmployeeSpecialityService,
        TenantcodeService,
        SharedService,
        ApplicationConfigurationMasterService,
        ApplicationConfigurationsService,
        LaboratoryApplicationConfigurationService,
        widgettagService,
        ApplicationConfigurationPatientAccountService,
        ApplicationConfigurationBedManageService,
        PaperPrintService,
        SectionMasterService,
        ServiceAccountCategoryTenentService,
        InventoryNotificationService,
        ReportTemplateConfigService,
        DischargeSummaryService,
        BillingPrintSequenceService,
        LabelPrintSettingService,
        ThermalPrinterService

      ],
    };
  }

  static forChild(): ModuleWithProviders<CommonServiceAppModule> {
    return {
      ngModule: CommonServiceAppModule,
    };
  }
}
