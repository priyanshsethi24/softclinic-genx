import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
} from "@angular/core";
import { PckApiModule } from "pck-api";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { PatientServiceAppRoutingModule } from "./patient-service-app-routing.module";
import { PatienttypesComponent } from "./componets/patienttypes/patienttypes.component";
import { PatienttypeService } from "./services/patienttype-service";
import { PatienttypesDetailComponent } from "./componets/patienttypes/patienttypes-detail.component";
import { EntryComponent } from "./componets/entry-component";
import { RegistrationtypesComponent } from "./componets/registrationtypes/registrationtypes.component";
import { RegistrationtypesDetailComponent } from "./componets/registrationtypes/registrationtypes-detail.component";
import { RegistrationtypeService } from "./services/registrationtype-service";
import { PatientprefixsComponent } from "./componets/patientprefixs/patientprefixs.component";
import { PatientprefixsDetailComponent } from "./componets/patientprefixs/patientprefixs-detail.component";
import { PatientprefixService } from "./services/patientprefix-service";
import { PatientregistrationsComponent } from "./componets/patientregistrations/patientregistrations.component";
import { PatientregistrationsDetailComponent } from "./componets/patientregistrations/patientregistrations-detail.component";
import { PatientdetailsReportComponent } from "./componets/patientdetails-report/patientdetails-report.component";
import { PatregiComponent } from "./componets/patientregistrations/patregi/patregi.component";
import { PersonalidentificationComponent } from "./componets/patientregistrations/personalidentification/personalidentification.component";
import { ContactdetailsComponent } from "./componets/patientregistrations/contactdetails/contactdetails.component";
import { EmergencycontactdetailsComponent } from "./componets/patientregistrations/emergencycontactdetails/emergencycontactdetails.component";
import { BiometricdetailsComponent } from "./componets/patientregistrations/biometricdetails/biometricdetails.component";
import { DeathdetailsComponent } from "./componets/patientregistrations/deathdetails/deathdetails.component";
import { PatientregistrationService } from "./services/patientregistration-service";
import { NgSelectModule } from "@ng-select/ng-select";
import { CommonServiceAppModule } from "common-service-app";
import { RefferealdetailsComponent } from "./componets/patientregistrations/refferealdetails/refferealdetails.component";
import { FileManagerService } from "./services/file-manager-service";
//import { NgxDropzoneModule } from "ngx-dropzone";
import { FileManagerComponent } from "./file-manager/file-manager.component";
import { PrintPageComponent } from "./print-page/print-page.component";
import { RegistrationfeatureComponent } from "./componets/registrationtypes/registrationfeature/registrationfeature.component";
import { PatienttypeComponent } from "./componets/registrationtypes/patienttype/patienttype.component";
import { RegistrationfeeComponent } from "./componets/registrationtypes/registrationfee/registrationfee.component";
//import { FlatpickrModule } from 'angularx-flatpickr';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { SharedService } from "./services/shared.service";
import { PatientInfoComponent } from "./componets/patient-info/patient-info.component";
import { PatienListComponent } from "./componets/patien-list/patien-list.component";
import { PatientInfoService } from "./services/patient-info-service";
import { PatientinfoSearchComponent } from "./componets/patientinfo-search/patientinfo-search.component";
import { DocumentListComponent } from "./file-manager/document-list/document-list.component";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { PckGeneralComponentsModule } from "pck-general-components";
import { NgxDocViewerModule } from "ngx-doc-viewer";
import { NgxDropzoneModule } from "ngx-dropzone";
import { PatientinsuranceComponent } from "./componets/patientregistrations/patientinsurance/patientinsurance.component";
import { FileViewerComponent } from "./file-manager/file-viewer/file-viewer.component";
import { PatientAddressListComponent } from "./componets/patient-address-list/patient-address-list.component";
import { PatientAddressService } from "./services/patient-address.service";
import { FertilityinformationComponent } from "./componets/patientregistrations/fertilityinformation/fertilityinformation.component";
import { PdfViewerModule } from "ng2-pdf-viewer";
import { NgxSpinnerModule } from "ngx-spinner";
import { TableComponent } from "./componets/mat-table/table.component";
import { TextColumnComponent } from "./componets/mat-table/text-column.component";
import { MatTableModule } from "@angular/material/table";
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatSortModule } from "@angular/material/sort";
import { MatMenuModule } from "@angular/material/menu";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatSelectModule } from "@angular/material/select";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { MatDividerModule } from "@angular/material/divider";
import { AadhaarScannerComponent } from "./componets/aadhaar-scanner/aadhaar-scanner.component";
import { AadhaarScannerPageComponent } from "./componets/aadhaar-scanner/aadhaar-scanner-page.component";
import { AadhaarQrScannerService } from "./services/aadhaar-qr-scanner.service";
import { PrmFeedbackTriggerScheduleService } from "./services/prm-feedback-trigger-schedule.service";
import { NotificationTriggerSchedulerService } from "./services/notification-trigger-scheduler.service";
import { AadhaarQRScannerComponent } from "./componets/patientregistrations/aadhaar-qrscanner/aadhaar-qrscanner.component";
@NgModule({
  declarations: [
    EntryComponent,
    PatienttypesComponent,
    PatienttypesDetailComponent,
    RegistrationtypesComponent,
    RegistrationtypesDetailComponent,
    PatientprefixsComponent,
    PatientprefixsDetailComponent,
    PatientregistrationsComponent,
    PatientregistrationsDetailComponent,
    PatientdetailsReportComponent,
    PatregiComponent,
    PersonalidentificationComponent,
    ContactdetailsComponent,
    EmergencycontactdetailsComponent,
    RefferealdetailsComponent,
    BiometricdetailsComponent,
    DeathdetailsComponent,
    FileManagerComponent,
    PrintPageComponent,
    RegistrationfeatureComponent,
    PatienttypeComponent,
    RegistrationfeeComponent,
    PatientInfoComponent,
    PatienListComponent,
    PatientinfoSearchComponent,
    DocumentListComponent,
    PatientinsuranceComponent,
    FileViewerComponent,
    PatientAddressListComponent,
    FertilityinformationComponent,
    TableComponent,
    TextColumnComponent,
    AadhaarScannerComponent,
    AadhaarScannerPageComponent,
    AadhaarQRScannerComponent,
  ],
  imports: [
    CommonModule,
    PatientServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    CommonServiceAppModule.forChild(),
    NgSelectModule,
    NgxDocViewerModule,
    NgxDropzoneModule,
    // FlatpickrModule.forRoot(),
    NgMultiSelectDropDownModule.forRoot(),
    NgbModule,
    PdfViewerModule,
    NgxSpinnerModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatDividerModule,
  ],
  exports: [
    PatientServiceAppRoutingModule,
    FileManagerComponent,
    FileViewerComponent,
    PrintPageComponent,
    PatienttypeComponent,
    PatientregistrationsDetailComponent,
    PatientregistrationsComponent,
    PatientInfoComponent,
    PatienListComponent,
    PatientAddressListComponent,
    PatientinfoSearchComponent,
    DocumentListComponent,
    TableComponent,
    TextColumnComponent
  ],
  providers: [
    PatienttypeService,
    RegistrationtypeService,
    PatientprefixService,
    PatientregistrationService,
    FileManagerService,
    FileManagerComponent,
    PrintPageComponent,
    PatienttypeComponent,
    SharedService,
    PatientInfoService,
    PatientAddressService,
    AadhaarQrScannerService,
    PrmFeedbackTriggerScheduleService,
    NotificationTriggerSchedulerService,
  ],
})
export class PatientServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: PatientServiceAppModule) {
    if (parentModule) console.log("PatientServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<PatientServiceAppModule> {
    return {
      ngModule: PatientServiceAppModule,
      providers: [
        PatienttypeService,
        RegistrationtypeService,
        PatientprefixService,
        PatientregistrationService,
        FileManagerService,
        PrintPageComponent,
        PatienttypeComponent,
        SharedService,
        PatientInfoService,
        PatientAddressService,
        PrmFeedbackTriggerScheduleService,
        NotificationTriggerSchedulerService,
      ],
    };
  }

  static forChild(): ModuleWithProviders<PatientServiceAppModule> {
    return {
      ngModule: PatientServiceAppModule,
    };
  }
}
