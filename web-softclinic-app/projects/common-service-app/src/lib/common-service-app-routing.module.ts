import { GeneralConfigurationtwithOptionComponent } from "./components/general-configurationtwith-option/general-configurationtwith-option.component";
import { CsvimportComponent } from "./components/csvimport/csvimport.component";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { LocationsComponent } from "./components/locations/locations.component";
import { LocationDetailComponent } from "./components/locations/location-detail.component";
import { DepartmentsComponent } from "./components/departments/departments.component";
import { FailitysComponent } from "./components/failitys/failitys.component";
import { ServicesComponent } from "./components/services/services.component";
import { DepartmentsDetailComponent } from "./components/departments/departments-detail.component";
import { FacilitysDetailComponent } from "./components/failitys/facilitys-detail.component";
import { ServicesDetailComponent } from "./components/services/services-detail.component";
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
import { ServiceMandatoryQuestionsComponent } from "./components/service-mandatory-questions/service-mandatory-questions.component";
import { ServiceAdditionalDocumentsComponent } from "./components/service-additional-documents/service-additional-documents.component";
import { ServicePerformingLocationsComponent } from "./components/service-performing-locations/service-performing-locations.component";
import { ServiceAdditionalDocumentsDetailComponent } from "./components/service-additional-documents/service-additional-documents-detail.component";
import { ServiceEquipmentDetailsDetailComponent } from "./components/service-equipment-details/service-equipment-details-detail.component";
import { ServiceTerminologyAreasDetailComponent } from "./components/service-terminology-areas/service-terminology-areas-detail.component";
import { ServiceMandatoryQuestionsDetailComponent } from "./components/service-mandatory-questions/service-mandatory-questions-detail.component";
import { ServicePerformingLocationsDetailComponent } from "./components/service-performing-locations/service-performing-locations-detail.component";
import { ServiceRequisitionRestrictionsDetailComponent } from "./components/service-requisition-restrictions/service-requisition-restrictions-detail.component";
import { ServiceInformationSettingsComponent } from "./components/service-information-settings/service-information-settings.component";
import { ServiceInformationSettingsDetailComponent } from "./components/service-information-settings/service-information-settings-detail.component";
import { ServicesInformationDetailComponent } from "./components/services-information/services-information-detail.component";
import { ServiceRequisitionRestrictionsComponent } from "./components/service-requisition-restrictions/service-requisition-restrictions.component";
import { ServiceEquipmentDetailsComponent } from "./components/service-equipment-details/service-equipment-details.component";
import { ServiceTerminologyAreasComponent } from "./components/service-terminology-areas/service-terminology-areas.component";
import { ServicesInformationComponent } from "./components/services-information/services-information.component";
import { ServiceGroupMastersComponent } from "./components/service-group-masters/service-group-masters.component";
import { ServiceGroupMastersDetailComponent } from "./components/service-group-masters/service-group-masters-detail.component";
import { ServiceTariffsComponent } from "./components/service-tariffs/service-tariffs.component";
import { ServiceTariffsDetailComponent } from "./components/service-tariffs/service-tariffs-detail.component";
import { ServiceTypeMastersComponent } from "./components/service-type-masters/service-type-masters.component";
import { ServiceTypeMastersDetailComponent } from "./components/service-type-masters/service-type-masters-detail.component";
import { ServiceCategoryMastersComponent } from "./components/service-category-masters/service-category-masters.component";
import { ServiceCategoryMastersDetailComponent } from "./components/service-category-masters/service-category-masters-detail.component";
import { BloodComponentMastersComponent } from "./components/blood-component-masters/blood-component-masters.component";
import { BloodComponentMastersDetailComponent } from "./components/blood-component-masters/blood-component-masters-detail.component";
import { MandatoryQuestionnaireMastersComponent } from "./components/mandatory-questionnaire-masters/mandatory-questionnaire-masters.component";
import { MandatoryQuestionnaireMastersDetailComponent } from "./components/mandatory-questionnaire-masters/mandatory-questionnaire-masters-detail.component";
import { AppointmentRestrictionMastersComponent } from "./components/appointment-restriction-masters/appointment-restriction-masters.component";
import { AppointmentRestrictionMastersDetailComponent } from "./components/appointment-restriction-masters/appointment-restriction-masters-detail.component";
import { ConsentFormMastersComponent } from "./components/consent-form-masters/consent-form-masters.component";
import { ConsentFormMastersDetailComponent } from "./components/consent-form-masters/consent-form-masters-detail.component";
import { ConfigurationMastersDetailComponent } from "./components/configuration-masters/configuration-masters-detail.component";
import { ConfigurationMastersComponent } from "./components/configuration-masters/configuration-masters.component";
import { CurrencyMastersDetailComponent } from "./components/currency-masters/currency-masters-detail.component";
import { CurrencyMastersComponent } from "./components/currency-masters/currency-masters.component";
import { FinancialClassMastersComponent } from "./components/financial-class-masters/financial-class-masters.component";
import { FinancialClassMastersDetailComponent } from "./components/financial-class-masters/financial-class-masters-detail.component";
import { SystemSettingModel } from "./models/system-setting-model";
import { SystemSettingsComponent } from "./components/system-settings/system-settings.component";
import { ServiceCenterMastersDetailComponent } from "./components/service-center-masters/service-center-masters-detail.component";
import { ServiceCenterMastersComponent } from "./components/service-center-masters/service-center-masters.component";
import { EquipmentMastersComponent } from "./components/equipment-masters/equipment-masters.component";
import { EquipmentMastersDetailComponent } from "./components/equipment-masters/equipment-masters-detail.component";
import { EquipmentGroupMastersComponent } from "./components/equipment-group-masters/equipment-group-masters.component";
import { EquipmentGroupMastersDetailComponent } from "./components/equipment-group-masters/equipment-group-masters-detail.component";
import { DesignationMastersComponent } from "./components/designation-masters/designation-masters.component";
import { DesignationMastersDetailComponent } from "./components/designation-masters/designation-masters-detail.component";
import { TerminologyCodificationsMastersComponent } from "./components/terminology-codifications-masters/terminology-codifications-masters.component";
import { TerminologyCodificationsMastersDetailComponent } from "./components/terminology-codifications-masters/terminology-codifications-masters-detail.component";
import { ApplicableVisitTypeMastersComponent } from "./components/applicable-visit-type-masters/applicable-visit-type-masters.component";
import { ApplicableVisitTypeMastersDetailComponent } from "./components/applicable-visit-type-masters/applicable-visit-type-masters-detail.component";
import { ServiceConfigSetupMastersComponent } from "./components/service-config-setup-masters/service-config-setup-masters.component";
import { ServiceConfigSetupMastersDetailComponent } from "./components/service-config-setup-masters/service-config-setup-masters-detail.component";
import { ComingSoonComponent } from "./components/coming-soon/coming-soon.component";
import { UomMasterDetailComponent } from "./components/uom-master/uom-master-detail.component";
import { UomMasterComponent } from "./components/uom-master/uom-master.component";
import { OccupationMastersComponent } from "./components/occupation-masters/occupation-masters.component";
import { OccupationMastersDetailComponent } from "./components/occupation-masters/occupation-masters-detail.component";
import { EmployeeSpecialityComponent } from "./components/employee-speciality/employee-speciality.component";
import { EmployeeSpecialityDetailComponent } from "./components/employee-speciality/employee-speciality-detail.component";
import { TenantcodeComponent } from "./components/tenantcode/tenantcode.component";
import { Authguard } from "pck-general-components";
import { NationalityComponent } from "./components/nationality/nationality.component";
import { NationalityDetailComponent } from "./components/nationality/nationality-detail.component";
import { ApplicationConfigurationMastersDetailComponent } from "./components/application-configuration-masters/application-configuration-masters-detail.component";
import { GeneralConfigurationsComponent } from "./components/general-configurations/general-configurations.component";
import { LaboratoryApplicationConfigurationDetailComponent } from "./components/laboratory-application-configuration-detail/laboratory-application-configuration-detail.component";
import { WidgetSettingComponent } from "./components/widget-setting/widget-setting.component";
import { ListPackageComponent } from "./components/package/list-package.component";
import { PackageDetailComponent } from "./components/package/package-detail.component";
import { SectionMasterComponent } from './components/section-master/section-master.component';
import { CertificateDataMasterCreateComponent } from './components/certificate-master/certificate-data-master-create/certificate-data-master-create.component';
import { CertificateDataMasterComponent } from './components/certificate-master/certificate-data-master/certificate-data-master.component';
import { CertificateReportComponent } from './components/certificate-master/certificate-report/certificate-report.component';
import { CerificateDataPreviewComponent } from './components/certificate-master/cerificate-data-preview/cerificate-data-preview.component';
import { CertificatePreviousReportComponent } from './components/certificate-master/certificate-previous-report/certificate-previous-report.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "locations",
        component: LocationsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Locations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Location", "DE"],
        },
      },
      {
        path: "locations/create",
        component: LocationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Locations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Location", "DE"],
        },
      },
      {
        path: "locations/edit/:id",
        component: LocationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Locations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Location", "DE"],
        },
      },
      {
        path: "uommaster",
        component: UomMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.UOM",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "uommaster/create",
        component: UomMasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.UOM",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "uommaster/edit/:id",
        component: UomMasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.UOM",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Inventory Setup", "ZZ"],
        },
      },
      {
        path: "departments",
        component: DepartmentsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Department",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Department", "DC"],
        },
      },
      {
        path: "departments/create",
        component: DepartmentsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Department",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Department", "DC"],
        },
      },
      {
        path: "departments/edit/:id",
        component: DepartmentsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Department",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Department", "DC"],
        },
      },
      {
        path: "facilities",
        component: FailitysComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Facility",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Facility", "DD"],
        },
      },
      {
        path: "facilities/create",
        component: FacilitysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Facility",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Facility", "DD"],
        },
      },
      {
        path: "facilities/edit/:id",
        component: FacilitysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Facility",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Facility", "DD"],
        },
      },
      {
        path: "services",
        component: ServicesComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Services",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CF"],
        },
      },
      {
        path: "services/create",
        component: ServicesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Services",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CF"],
        },
      },
      {
        path: "services/edit/:id",
        component: ServicesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Services",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CF"],
        },
      },
      {
        path: "countries",
        component: CountrysComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Country",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },

      {
        path: "countries/create",
        component: CountrysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Country",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "countries/edit/:id",
        component: CountrysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Country",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "nationalitys",
        component: NationalityComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Nationality",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },

      {
        path: "nationalitys/create",
        component: NationalityDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Nationality",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "nationalitys/edit/:id",
        component: NationalityDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Nationality",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "states",
        component: StatesComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.State",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "states/create",
        component: StatesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.State",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "states/edit/:id",
        component: StatesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.State",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "cities",
        component: CitysComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.City",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "City", "DB"],
        },
      },
      {
        path: "cities/create",
        component: CitysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.City",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "City", "DB"],
        },
      },
      {
        path: "cities/edit/:id",
        component: CitysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.City",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "City", "DB"],
        },
      },
      {
        path: "relationships",
        component: RelationshipsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Relationship",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "relationships/create",
        component: RelationshipsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Relationship",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "relationships/edit/:id",
        component: RelationshipsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Relationship",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "religions",
        component: ReligionsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Religion",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "religions/create",
        component: ReligionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Religion",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "religions/edit/:id",
        component: ReligionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Religion",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "identification-types",
        component: IdentificationTypessComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IdentificationTypes",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "identification-types/create",
        component: IdentificationTypessDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IdentificationTypes",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "identification-types/edit/:id",
        component: IdentificationTypessDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IdentificationTypes",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "districts",
        component: DistrictsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.District",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "districts/create",
        component: DistrictsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.District",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "districts/edit/:id",
        component: DistrictsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.District",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "referrals",
        component: ReferralssComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReferralByHospital/Doctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Referral Hospital or Doctor", "DI"],
        },
      },
      {
        path: "referrals/create",
        component: ReferralssDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReferralByHospital/Doctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Referral Hospital or Doctor", "DI"],
        },
      },
      {
        path: "referrals/edit/:id",
        component: ReferralssDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReferralByHospital/Doctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Referral Hospital or Doctor", "Appointment Masters", "AH", "DI"],
        },
      },
      {
        path: "services-information",
        component: ServicesInformationComponent,
      },
      {
        path: "services-information/create",
        component: ServicesInformationDetailComponent,
      },
      {
        path: "services-information/edit/:id",
        component: ServicesInformationDetailComponent,
      },
      {
        path: "service-requisition-restrictions",
        component: ServiceRequisitionRestrictionsComponent,
      },
      {
        path: "service-requisition-restrictions/create",
        component: ServiceRequisitionRestrictionsDetailComponent,
      },
      {
        path: "service-requisition-restrictions/edit/:id",
        component: ServiceRequisitionRestrictionsDetailComponent,
      },
      {
        path: "service-equipment-details",
        component: ServiceEquipmentDetailsComponent,
      },
      {
        path: "service-equipment-details/create",
        component: ServiceEquipmentDetailsDetailComponent,
      },
      {
        path: "service-equipment-details/edit/:id",
        component: ServiceEquipmentDetailsDetailComponent,
      },
      {
        path: "service-terminology-areas",
        component: ServiceTerminologyAreasComponent,
      },
      {
        path: "service-terminology-areas/create",
        component: ServiceTerminologyAreasDetailComponent,
      },
      {
        path: "service-terminology-areas/edit/:id",
        component: ServiceTerminologyAreasDetailComponent,
      },
      {
        path: "service-mandatory-questions",
        component: ServiceMandatoryQuestionsComponent,
      },
      {
        path: "service-mandatory-questions/create",
        component: ServiceMandatoryQuestionsDetailComponent,
      },
      {
        path: "service-mandatory-questions/edit/:id",
        component: ServiceMandatoryQuestionsDetailComponent,
      },
      {
        path: "service-additional-documents",
        component: ServiceAdditionalDocumentsComponent,
      },
      {
        path: "service-additional-documents/create",
        component: ServiceAdditionalDocumentsDetailComponent,
      },
      {
        path: "service-additional-documents/edit/:id",
        component: ServiceAdditionalDocumentsDetailComponent,
      },
      {
        path: "service-performing-locations",
        component: ServicePerformingLocationsComponent,
      },
      {
        path: "service-performing-locations/create",
        component: ServicePerformingLocationsDetailComponent,
      },
      {
        path: "service-performing-locations/edit/:id",
        component: ServicePerformingLocationsDetailComponent,
      },
      {
        path: "service-information-settings",
        component: ServiceInformationSettingsComponent,
      },
      {
        path: "service-information-settings/create",
        component: ServiceInformationSettingsDetailComponent,
      },
      {
        path: "service-information-settings/edit/:id",
        component: ServiceInformationSettingsDetailComponent,
      },
      {
        path: "service-group",
        component: ServiceGroupMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceGroups",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup"],
        },
      },
      {
        path: "service-group/create",
        component: ServiceGroupMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceGroups",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup"],
        },
      },
      {
        path: "service-group/edit/:id",
        component: ServiceGroupMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceGroups",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup"],
        },
      },
      {
        path: "service-type",
        component: ServiceTypeMastersComponent,
      },
      {
        path: "service-type/create",
        component: ServiceTypeMastersDetailComponent,
      },
      {
        path: "service-type/edit/:id",
        component: ServiceTypeMastersDetailComponent,
      },
      {
        path: "service-center",
        component: ServiceCenterMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCenter",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Service Centre", "DJ"],
        },
      },
      {
        path: "service-center/create",
        component: ServiceCenterMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCenter",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Service Centre", "DJ"],
        },
      },
      {
        path: "service-center/edit/:id",
        component: ServiceCenterMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ServiceCenter",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Service Centre", "DJ"],
        },
      },
      {
        path: "service-category",
        component: ServiceCategoryMastersComponent,
      },
      {
        path: "service-category/create",
        component: ServiceCategoryMastersDetailComponent,
      },
      {
        path: "service-category/edit/:id",
        component: ServiceCategoryMastersDetailComponent,
      },
      {
        path: "blood-component",
        component: BloodComponentMastersComponent,
      },
      {
        path: "blood-component/create",
        component: BloodComponentMastersDetailComponent,
      },
      {
        path: "blood-component/edit/:id",
        component: BloodComponentMastersDetailComponent,
      },
      {
        path: "terminology-codification",
        component: TerminologyCodificationsMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Terminologies",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "terminology-codification/create",
        component: TerminologyCodificationsMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Terminologies",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "terminology-codification/edit/:id",
        component: TerminologyCodificationsMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Terminologies",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "applicable-visit-type",
        component: ApplicableVisitTypeMastersComponent,
      },
      {
        path: "applicable-visit-type/create",
        component: ApplicableVisitTypeMastersDetailComponent,
      },
      {
        path: "applicable-visit-type/edit/:id",
        component: ApplicableVisitTypeMastersDetailComponent,
      },
      {
        path: "service-config-setup",
        component: ServiceConfigSetupMastersComponent,
        data: {
          title: "SubMenu.ServiceConfigSetupMaster",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "service-config-setup/create",
        component: ServiceConfigSetupMastersDetailComponent,
        data: {
          title: "SubMenu.ServiceConfigSetupMaster",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "service-config-setup/edit/:id",
        component: ServiceConfigSetupMastersDetailComponent,
        data: {
          title: "SubMenu.ServiceConfigSetupMaster",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "mandatory-questionnaire",
        component: MandatoryQuestionnaireMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MandatoryInformation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "mandatory-questionnaire/create",
        component: MandatoryQuestionnaireMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MandatoryInformation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "mandatory-questionnaire/edit/:id",
        component: MandatoryQuestionnaireMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.MandatoryInformation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "appointment-restriction",
        component: AppointmentRestrictionMastersComponent,
      },
      {
        path: "appointment-restriction/create",
        component: AppointmentRestrictionMastersDetailComponent,
      },
      {
        path: "appointment-restriction/edit/:id",
        component: AppointmentRestrictionMastersDetailComponent,
      },
      {
        path: "consent-form",
        component: ConsentFormMastersComponent,
      },
      {
        path: "consent-form/create",
        component: ConsentFormMastersDetailComponent,
      },
      {
        path: "consent-form/edit/:id",
        component: ConsentFormMastersDetailComponent,
      },
      {
        path: "configuration",
        component: ConfigurationMastersComponent,
      },
      {
        path: "configuration/create",
        component: ConfigurationMastersDetailComponent,
      },
      {
        path: "configuration/edit/:id",
        component: ConfigurationMastersDetailComponent,
      },
      {
        path: "currency",
        component: CurrencyMastersComponent,
        data: { title: "SubMenu.Currency", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "currency/create",
        component: CurrencyMastersDetailComponent,
        data: { title: "SubMenu.Currency", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "currency/edit/:id",
        component: CurrencyMastersDetailComponent,
        data: { title: "SubMenu.Currency", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "financial-class",
        component: FinancialClassMastersComponent,
        data: { title: "SubMenu.FinancialClass", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "financial-class/create",
        component: FinancialClassMastersDetailComponent,
        data: { title: "SubMenu.FinancialClass", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "financial-class/edit/:id",
        component: FinancialClassMastersDetailComponent,
        data: { title: "SubMenu.FinancialClass", icon: "vsm-icon pe-7s-id" },
      },
      {
        path: "equipment",
        component: EquipmentMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Equipment",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "equipment/edit/:id",
        component: EquipmentMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Equipment",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "equipment/create",
        component: EquipmentMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Equipment",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "equipment-group",
        component: EquipmentGroupMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EquipmentGroup",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "equipment-group/edit/:id",
        component: EquipmentGroupMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EquipmentGroup",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "equipment-group/create",
        component: EquipmentGroupMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EquipmentGroup",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "service-tariffs",
        component: ServiceTariffsComponent,
      },
      {
        path: "service-tariffs/create",
        component: ServiceTariffsDetailComponent,
      },
      {
        path: "service-tariffs/edit/:id",
        component: ServiceTariffsDetailComponent,
      },
      {
        path: "systemsetting",
        component: SystemSettingsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.systemsetting",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup", "DO"],
        },
      },
      {
        path: "widgetsetting",
        component: WidgetSettingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.widgetsetting",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup", "DP"],
        },
      },
      {
        path: "designation",
        component: DesignationMastersComponent,
      },
      {
        path: "designation/edit/:id",
        component: DesignationMastersDetailComponent,
      },
      {
        path: "designation/create",
        component: DesignationMastersDetailComponent,
      },
      {
        path: "comingsoon",
        component: ComingSoonComponent,
      },
      {
        path: "occupation",
        component: OccupationMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Occupations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "occupation/create",
        component: OccupationMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Occupations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "occupation/edit/:id",
        component: OccupationMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Occupations",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "employee-speciality",
        component: EmployeeSpecialityComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.EmployeeSpeciality", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup", "BV", "DL"] },
      },
      {
        path: "employee-speciality/create",
        component: EmployeeSpecialityDetailComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.EmployeeSpeciality", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup", "BV", "DL"] },
      },
      {
        path: "employee-speciality/edit/:id",
        component: EmployeeSpecialityDetailComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.EmployeeSpeciality", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup", "BV", "DL"] },
      },
      {
        path: "tenantcode",
        component: TenantcodeComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Tenantcode",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup", "DQ"],
        },
      },
      {
        path: "csvimport",
        component: CsvimportComponent,
      },
      {
        path: "general-configurations",
        component: GeneralConfigurationtwithOptionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ApplicationConfiguration",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup", "DV"],
        },
      },
      {
        path: "packages",
        component: ListPackageComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Packages",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CI"],
        },
      },
      {
        path: "packages-detail/create",
        component: PackageDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Packages",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CI"],
        },
      },
      {
        path: "packages-detail/edit/:id",
        component: PackageDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Packages",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "CI"],
        },
      },
      // {
      //   path: "applicationconfigurationmasters",
      //   component: ApplicationConfigurationMastersDetailComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.OutPatientServiceAppointment", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup"] },
      // },
      {
        path: "applicationconfigurationmasters/create",
        component: ApplicationConfigurationMastersDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientService",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },

      // {
      //   path: "laboratory-application-configuration-detail",
      //   component: LaboratoryApplicationConfigurationDetailComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.LaboratoryApplicationConfiguration", icon: "vsm-icon pe-7s-lock", aclModule: ["System Setup"] },
      // },
      {
        path: "laboratory-application-configuration-detail",
        component: LaboratoryApplicationConfigurationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LaboratoryApplicationConfiguration",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "generalconfigurationtwith",
        component: GeneralConfigurationtwithOptionComponent,
      },
      {
        path: "section-master",
        component: SectionMasterComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.SectionMaster", icon: "vsm-icon pe-7s-id", aclModule: ["System Setup"] },
      },
      {
        path: "certificatemaster",
        component: CertificateDataMasterComponent,
        canActivate: [Authguard],
        data: { title: "Menu.CertificateMaster", icon: "fa fa-certificate vsm-icon", aclModule: ["CPOE", "GL"] },
      },
      {
        path: "certificatemaster/create",
        component: CertificateDataMasterCreateComponent,
        canActivate: [Authguard],
        data: { title: "Menu.CertificateMaster", icon: "fa fa-certificate vsm-icon", aclModule: ["CPOE", "GL"] },
      },
      {
        path: "certificatereport",
        component: CertificateReportComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.CertificateReport", icon: "fa fa-certificate vsm-icon", aclModule: ["CPOE", "GM"], },
      },
      {
        path: "certificatereport/previousreport",
        component: CertificatePreviousReportComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.PreviousReport", icon: "fa fa-certificate vsm-icon", aclModule: ["CPOE", "GM"], },
      },
      {
        path: "certificatemaster/edit/:id",
        component: CertificateDataMasterCreateComponent,
        canActivate: [Authguard],
        data: {
          title: "CertificateMaster.CertificateEdit",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["System Setup", "CPOE", "GL"],
        },
      },
      {
        path: "certificatemaster/preview/:id",
        component: CerificateDataPreviewComponent,
        canActivate: [Authguard],
        data: {
          title: "CertificateMaster.CertificatePreview",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["System Setup", "CPOE", "GL"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CommonServiceAppRoutingModule { }
