import { IpdserviceAppRoutingRoutingModule } from "./ipdservice-app-routing.module";
import { WardmasterComponent } from "./Components/wardmaster/wardmaster.component";
import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
} from "@angular/core";
import { PckGeneralComponentsModule } from "pck-general-components";
import { PckApiModule } from "pck-api";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { EntryComponent } from "./Components/entry-component";
import { MAT_MOMENT_DATE_FORMATS } from "@angular/material-moment-adapter";
import {
  MAT_DATE_FORMATS,
  DateAdapter,
  MAT_DATE_LOCALE,
} from "@angular/material/core";
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { NgSelectModule } from "@ng-select/ng-select";
import { WardmasterService } from "./services/wardmaster-service";
import { WardmasterListComponent } from "./Components/wardmaster/wardmasterlist.component";
import { RoommasterService } from "./services/roommaster-service";
import { RoommasterComponent } from "./Components/roommaster/roommaster.component";
import { RoommasterListComponent } from "./Components/roommaster/roommasterlist.component";
import { BedmasterComponent } from "./Components/bedmaster/bedmaster.component";
import { BedmasterdetailComponent } from "./Components/bedmaster/bedmasterdetail.component";
import { BedmasterService } from "./services/bedmaster-service";
import { RejectioncommentsDetailComponent } from "./Components/rejectioncomments-detail/rejectioncomments-detail.component";
import { RejectioncommentsComponent } from "./Components/rejectioncomments-detail/rejectioncomments.component";
import { RejectioncommentsService } from "./services/rejectioncomments-service";
import { ReasonsAddmissionRequestComponent } from "./Components/reasons-addmission-request/reasons-addmission-request.component";
import { ReasonsAddmissionRequestDetailComponent } from "./Components/reasons-addmission-request/reasons-addmission-request-detail.component";
import { AdmissiontypemasterComponent } from "./Components/admissiontypemaster/admissiontypemaster.component";
import { AdmissiontypemasterdetailComponent } from "./Components/admissiontypemaster/admissiontypemasterdetail.component";
import { PckCalendarviewAppModule } from "pck-calendarview-app";

// import { BedmasterComponent } from './Components/bedmaster/bedmaster.component';
// import { BedmasterdetailComponent } from './Components/bedmaster/bedmasterdetail.component';
// import { BedmasterService } from './service/bedmaster-service';

import { ReasonsAddmissionRequestService } from "./services/Reasons-Addmission-Request-Service";
import { SharedService } from "./services/SharedService";
import { admissiontypemasterService } from "./services/admissiontypemasterService";
import { BedclassComponent } from "./Components/bedclass/bedclass.component";
import { BedclassDetailComponent } from "./Components/bedclass/bedclass-detail.component";
import { BedspecificationComponent } from "./Components/bedspecification/bedspecification.component";
import { BedspecificationDetailComponent } from "./Components/bedspecification/bedspecification-detail.component";
import { BedSpecificationService } from "./services/bedspecification-service";
import { AdmissionListComponent } from "./Components/admission/admission-list.component";
import { AdmissionDetailComponent } from "./Components/admission/admission-detail.component";
import { AdmissionAccompaniedComponent } from "./Components/admission/admission-accompanied/admission-accompanied.component";
import { AdmissionConsultantComponent } from "./Components/admission/admission-consultant/admission-consultant.component";
import { AdmissionNotesComponent } from "./Components/admission/admission-notes/admission-notes.component";
import { AdmissionPatienthistoryComponent } from "./Components/admission/admission-patienthistory/admission-patienthistory.component";
import { AdmissionInformationComponent } from "./Components/admission/admission-information/admission-information.component";
import { DischargeListComponent } from "./Components/discharge/discharge-list.component";
import { DischargeDetailComponent } from "./Components/discharge/discharge-detail.component";
import { PatientServiceAppModule } from "patient-service-app";
import { DirectAdmissionService } from "./services/directadmission-service";
import { CommonServiceAppModule } from "common-service-app";
import { DischargeDatetimeComponent } from "./Components/discharge/discharge-datetime/discharge-datetime.component";
import { BedclassService } from "./services/bedclass-service";
import { DischargeService } from "./services/discharge-service";
import { DischargeRemarksComponent } from "./Components/discharge/discharge-remarks/discharge-remarks.component";
import { DischargePharmacyComponent } from "./Components/discharge/discharge-pharmacy/discharge-pharmacy.component";
import { DischargeDeathComponent } from "./Components/discharge/discharge-death/discharge-death.component";
import { DischargeClearanceComponent } from "./Components/discharge/discharge-clearance/discharge-clearance.component";
import { DischargePhysicalComponent } from "./Components/discharge/discharge-physical/discharge-physical.component";
import { OperationListComponent } from "./Components/operation-theatre/operation-list/operation-list.component";
import { OperationDashboardComponent } from "./Components/operation-theatre/operation-dashboard.component";
import { OperationAddComponent } from "./Components/operation-theatre/operation-add/operation-add.component";
import { OperationCalendarComponent } from "./Components/operation-theatre/operation-calendar/operation-calendar.component";
import { BedBrowserComponent } from "./Components/bed-browser/bed-browser.component";
import { OperationtheatreService } from "./services/operationtheatre-service";
import { ListBedtransferComponent } from "./Components/bed-transfer/list-bedtransfer.component";
import { BedTransferDetailComponent } from "./Components/bed-transfer/bed-transfer-detail.component";
import { BedtransferService } from "./services/bedtransfer-service";
import { BedBrowserDetailComponent } from "./Components/bed-browser/bed-browser-detail/bed-browser-detail.component";
import { AdmissionEligibilityDetailsComponent } from "./Components/admission/admission-eligibility-details/admission-eligibility-details.component";
import { BedtypemasterComponent } from "./Components/bedtypemaster/bedtypemaster.component";
import { BedtypemasterdetailComponent } from "./Components/bedtypemaster/bedtypemasterdetail/bedtypemasterdetail.component";
import { BedTypeMasterService } from "./services/bedtypemaster-service";
import { NgxSpinnerModule } from "ngx-spinner";
import { DoctorWiseAdmissionListComponent } from "./Components/doctor-wise-admission-list/doctor-wise-admission-list.component";
import { WardwiseAdmissionListComponent } from "./Components/wardwise-admission-list/wardwise-admission-list.component";
import { DischargelistReportComponent } from "./Components/dischargelist-report/dischargelist-report.component";
import { AdmissionlistReportComponent } from "./Components/admissionlist-report/admissionlist-report.component";
import { AdmissionPackageComponent } from "./Components/admission/admission-package/admission-package.component";
import { ExpiredPatientListComponent } from "./Components/expired-patient-list/expired-patient-list.component";
import { TransferListReportComponent } from "./Components/transfer-list-report/transfer-list-report.component";
import { WardWiseDischargeListComponent } from "./Components/ward-wise-discharge-list/ward-wise-discharge-list.component";
import { DoctorWiseDischargeListComponent } from "./Components/doctor-wise-discharge-list/doctor-wise-discharge-list.component";
import { CreditCompanyWiseAdmissionListComponent } from "./Components/credit-company-wise-admission-list/credit-company-wise-admission-list.component";
import { WardWiseBedInformationListComponent } from "./Components/ward-wise-bed-information-list/ward-wise-bed-information-list.component";
import { OperationSlotDetailComponent } from "./Components/operation-theatre/operation-slot-detail/operation-slot-detail.component";
import { IpdReceiptListComponent } from "./Components/ipd-receipt-list/ipd-receipt-list.component";
import { IpdBillingListComponent } from "./Components/ipd-billing-list/ipd-billing-list.component";
import { AccountingBillingServiceAppModule } from "accounting-billing-service-app";
import { ThermalPrintPreviewComponent } from "./Components/admission/thermal-printer/thermal-print-preview.component";
import { PrintPreviewComponent } from "./Components/print-preview/print-preview.component";
import { BedBrowserModule } from "./Components/bed-browser/bed-browser.module";
import { AdmissionMLCDetailsComponent } from "./Components/admission/admission-mlc-details/admission-mlc-details.component";

// export class IpdserviceAppRoutingModule { }
@NgModule({
  declarations: [
    EntryComponent,
    WardmasterComponent,
    WardmasterListComponent,
    RoommasterComponent,
    RoommasterListComponent,
    RejectioncommentsDetailComponent,
    RejectioncommentsComponent,
    ReasonsAddmissionRequestDetailComponent,
    ReasonsAddmissionRequestComponent,
    BedmasterComponent,
    BedmasterdetailComponent,
    AdmissiontypemasterComponent,
    AdmissiontypemasterdetailComponent,
    BedclassComponent,
    BedclassDetailComponent,
    BedspecificationComponent,
    BedspecificationDetailComponent,
    AdmissionListComponent,
    AdmissionDetailComponent,
    AdmissionAccompaniedComponent,
    AdmissionConsultantComponent,
    AdmissionNotesComponent,
    AdmissionPatienthistoryComponent,
    AdmissionInformationComponent,
    DischargeListComponent,
    DischargeDetailComponent,
    DischargeDatetimeComponent,
    DischargeRemarksComponent,
    DischargePharmacyComponent,
    DischargeDeathComponent,
    DischargeClearanceComponent,
    DischargePhysicalComponent,
    OperationListComponent,
    OperationDashboardComponent,
    OperationAddComponent,
    OperationCalendarComponent,
    BedBrowserComponent,
    ListBedtransferComponent,
    BedTransferDetailComponent,
    BedBrowserDetailComponent,
    AdmissionEligibilityDetailsComponent,
    BedtypemasterComponent,
    BedtypemasterdetailComponent,
    DoctorWiseAdmissionListComponent,
    WardwiseAdmissionListComponent,
    DischargelistReportComponent,
    AdmissionlistReportComponent,
    AdmissionPackageComponent,
    ExpiredPatientListComponent,
    TransferListReportComponent,
    WardWiseDischargeListComponent,
    DoctorWiseDischargeListComponent,
    CreditCompanyWiseAdmissionListComponent,
    WardWiseBedInformationListComponent,
    OperationSlotDetailComponent,
    IpdReceiptListComponent,
    IpdBillingListComponent,
    ThermalPrintPreviewComponent,
    PrintPreviewComponent,
    AdmissionMLCDetailsComponent,
    // BedmasterComponent,
    // BedmasterdetailComponent
  ],
  imports: [
    CommonModule,
    IpdserviceAppRoutingRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    PckCalendarviewAppModule.forChild(),
    PatientServiceAppModule.forChild(),
    CommonServiceAppModule.forChild(),
    AccountingBillingServiceAppModule,
    NgMultiSelectDropDownModule.forRoot(),
    NgSelectModule,
    FontAwesomeModule,
    NgxSpinnerModule,
    BedBrowserModule,
    // SharedModule
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: "en-GB" },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
    WardmasterService,
    RoommasterService,
    RejectioncommentsService,
    ReasonsAddmissionRequestService,
    BedmasterService,
    SharedService,
    admissiontypemasterService,
    BedSpecificationService,
    BedclassService,
    DirectAdmissionService,
    BedSpecificationService,
    DischargeService,
    OperationtheatreService,
    BedtransferService,
    BedTypeMasterService,
  ],
  exports: [
    AdmissionListComponent,
    BedTransferDetailComponent,
    ThermalPrintPreviewComponent,
  ],
  entryComponents: [ThermalPrintPreviewComponent],
})
export class ipdServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: ipdServiceAppModule) {
    if (parentModule) console.log("ipdServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<ipdServiceAppModule> {
    return {
      ngModule: ipdServiceAppModule,
      providers: [
        WardmasterService,
        RoommasterService,
        RejectioncommentsService,
        ReasonsAddmissionRequestService,
        SharedService,
        BedmasterService,
        BedSpecificationService,
        BedclassService,
        DirectAdmissionService,
        DischargeService,
        OperationtheatreService,
        BedtransferService,
        BedTypeMasterService,
      ],
    };
  }

  static forChild(): ModuleWithProviders<ipdServiceAppModule> {
    return {
      ngModule: ipdServiceAppModule,
    };
  }
}
