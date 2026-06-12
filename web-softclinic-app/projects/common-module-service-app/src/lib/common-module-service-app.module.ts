import { NgModule, Optional, SkipSelf, ModuleWithProviders } from "@angular/core";
import { PckApiModule } from "pck-api";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { PatienttypeService } from "./services/patienttype-service";

import { PatientregistrationService } from "./services/patientregistration-service";
import { NgSelectModule } from "@ng-select/ng-select";
import { SharedService } from './services/shared.service';

import { PatientInfoService } from './services/patient-info-service';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { NgxSpinnerModule } from 'ngx-spinner';
import { CommonModuleServiceAppRoutingModule } from './common-module-service-app-routing.module';
import { EntryComponent } from './components/entry-component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { PatientprefixService } from './services/patientprefix-service';
import { RegistrationtypeService } from './services/registrationtype-service';
import { PatientAddressService } from './services/patient-address.service';
import { PatienListComponent } from './components/patien-list/patien-list.component';
import { PatientInfoComponent } from './components/patient-info/patient-info.component';
import { PatientinfoSearchComponent } from './components/patientinfo-search/patientinfo-search.component';
@NgModule({
  declarations: [
    EntryComponent,
    PatienListComponent,
    PatientInfoComponent,
    PatientinfoSearchComponent
  ],
  imports: [
    CommonModule,
    CommonModuleServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgSelectModule,
    NgxDocViewerModule,
    NgxDropzoneModule,
    NgMultiSelectDropDownModule.forRoot(),
    NgbModule,
    PdfViewerModule,
    NgxSpinnerModule
  ],
  exports: [
    PatienListComponent,
    PatientInfoComponent,
    PatientinfoSearchComponent
  ],
  providers: [
    PatienttypeService,
    RegistrationtypeService,
    PatientprefixService,
    PatientregistrationService,
    SharedService,
    PatientInfoService,
    PatientAddressService
  ],
})
export class CommonUsedAppModule {
  constructor(@Optional() @SkipSelf() parentModule: CommonUsedAppModule) {
    if (parentModule) console.log("CommonUsedAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<CommonUsedAppModule> {
    return {
      ngModule: CommonUsedAppModule,
      providers: [
        PatienttypeService,
        RegistrationtypeService,
        PatientprefixService,
        PatientregistrationService,
        SharedService,
        PatientInfoService,
        PatientAddressService
      ],
    };
  }

  static forChild(): ModuleWithProviders<CommonUsedAppModule> {
    return {
      ngModule: CommonUsedAppModule,
    };
  }
}
