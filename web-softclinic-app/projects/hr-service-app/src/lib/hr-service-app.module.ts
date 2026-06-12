import { NgModule, Optional, SkipSelf, ModuleWithProviders } from '@angular/core';
import { EmployeesComponent } from './components/employees/employees.component';
import { EmployeeTypeComponent } from './components/employee-type/employee-type.component';
import { EmployeeTypeDetailComponent } from './components/employee-type/employee-type-detail.component';
import { EmployeeService } from './services/employee-service';
import { NewEmployeeService } from './services/new-employee-service';
import { EmployeeTypeService } from './services/employee-type-service';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { PckApiModule } from 'pck-api';
import { EmployeeCategoryComponent } from './components/employee-category/employee-category.component';
import { EmployeeDesignationComponent } from './components/employee-designation/employee-designation.component';
import { EmployeeDesignationDetailComponent } from './components/employee-designation/employee-designation-detail.component';
import { EmployeeCategoryDetailComponent } from './components/employee-category/employee-category-detail.component';
import { EmployeeCategoryService } from './services/employee-category-service';
import { EmployeeDesignationService } from './services/employee-designation-service';
import { EmployeesDetailComponent } from './components/employees/employees-detail.component';
import { CommonModule } from '@angular/common';
import { HrServiceAppRoutingModule } from './hr-service-app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EntryComponent } from './components/entry-component';
import { EmployeeMoreInfoDetailComponent } from './components/employee-more-info-detail/employee-more-info-detail.component';
import { EmployeeContactDetailComponent } from './components/employee-contact-detail/employee-contact-detail.component';
import { EmployeeEducationDetailComponent } from './components/employee-education-detail/employee-education-detail.component';
import { EmployeeProfessionalBiometricsDetailComponent } from './components/employee-professional-biometrics-detail/employee-professional-biometrics-detail.component';
import { EmployeeDependentDetailComponent } from './components/employee-dependent-detail/employee-dependent-detail.component';
import { EmployeeServiceGroupActivityDetailComponent } from './components/employee-service-group-activity-detail/employee-service-group-activity-detail.component';
import { EmployeedDepartmentClinicAreaDetailComponent } from './components/employeed-department-clinic-area-detail/employeed-department-clinic-area-detail.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { EmployeeContactTableComponent } from './components/employee-contact-table/employee-contact-table.component';
import { EmployeeEducationTableComponent } from './components/employee-education-table/employee-education-table.component';
import { EmployeeDependentTableComponent } from './components/employee-dependent-table/employee-dependent-table.component';
import { SharedService } from './services/shared.service';
import { MomentUtcDateAdapter } from './utilities/moment-utc-date-adapter';
import { MAT_MOMENT_DATE_FORMATS } from '@angular/material-moment-adapter';
import { MAT_DATE_FORMATS, DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatIconModule } from '@angular/material/icon';
import { PayScaletypeMasterComponent } from './components/PayScaletypeMaster/pay-scaletype-master/pay-scaletype-master.component';
import { PayScaletypeMasterDetailComponent } from './components/PayScaletypeMaster/pay-scaletype-master-detail/pay-scaletype-master-detail.component';
import { PayScaletypeMasterService } from './services/pay-scaletype-master.service';
import { PayScaleMasterComponent } from './components/pay-scale-master/pay-scale-master/pay-scale-master.component';
import { PayScaleMasterDetailComponent } from './components/pay-scale-master/pay-scale-master-detail/pay-scale-master-detail.component';
import { PayScaleMasterService } from './services/pay-scale-master-service';
import { PayScaleMasterSalaryCalculationComponent } from './components/pay-scale-master/pay-scale-master-salary-calculation/pay-scale-master-salary-calculation.component';
import { LeavetypeMasterComponent } from './components/LeavetypeMaster/leavetype-master/leavetype-master.component';
import { LeavetypeMasterDetailComponent } from './components/LeavetypeMaster/leavetype-master-detail/leavetype-master-detail.component';
import { LeavetypeMasterService } from './services/leavetype-master.service';
import { LeaveReasonMasterComponent } from './components/LeaveReasonMaster/leave-reason-master/leave-reason-master.component';
import { LeaveReasonMasterDetailComponent } from './components/LeaveReasonMaster/leave-reason-master-detail/leave-reason-master-detail.component';
import { LeaveReasonMasterService } from './services/leave-reason-master.service';
import { EmployeeLeaveMasterComponent } from './components/EmployeeLeaveMaster/employee-leave-master/employee-leave-master.component';
import { EmployeeLeaveMasterListComponent } from './components/EmployeeLeaveMaster/employee-leave-master-list/employee-leave-master-list.component';
import { EmployeeLeaveMasterDetailsComponent } from './components/EmployeeLeaveMaster/employee-leave-master-details/employee-leave-master-details.component';
import { EmployeeLeaveMasterService } from './services/employee-leave-master-service';
import { EmployeeLeaveRequestComponent } from './components/EmployeeLeaveRequest/employee-leave-request/employee-leave-request.component';
import { EmployeeLeaveRequestDetailComponent } from './components/EmployeeLeaveRequest/employee-leave-request-detail/employee-leave-request-detail.component';
import { EmployeeLeaveRequestService } from './services/employee-leave-request-service';
import { EmployeeLeaveApprovalComponent } from './components/EmployeeLeaveApproval/employee-leave-approval/employee-leave-approval.component';
import { FileManagerComponent } from './components/file-manager/file-manager.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { FileViewerComponent } from './components/file-viewer/file-viewer.component';
import { BankDetailsComponent } from './components/bank-details/bank-details.component';
import { ShiftMasterComponent } from './components/ShiftMaster/shift-master/shift-master.component';
import { ShiftMasterDetailComponent } from './components/ShiftMaster/shift-master-detail/shift-master-detail.component';
import { ShiftMasterService } from './services/shift-master-service';
import { HolidayMasterComponent } from './components/HolidayMaster/holiday-master/holiday-master.component';
import { HolidayMasterDetailComponent } from './components/HolidayMaster/holiday-master-detail/holiday-master-detail.component';
import { HolidayMasterService } from './services/holiday-master-service';
import { NewEmployeesComponent } from './components/new-employees/new-employees.component';
import { NewEmployeesDetailComponent } from './components/new-employees/new-employees-detail.component';
import { EmployeeSalaryDetailComponent } from './components/employee-salary-detail/employee-salary-detail.component';
import { EmployeePaymentInformationComponent } from './components/employee-payment-information/employee-payment-information.component'; import { AttendanceComponent } from './components/Attendance-Form/attendance/attendance.component';
import { CalendarDateFormatter, CalendarModule } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { CustomDateFormatter } from './custom-date-formatter.provider';
import { AttendanceModelService } from './services/attendance-form-service';
import { SalaryOverviewComponent } from './components/SalaryOverview/salary-overview/salary-overview.component';
import { GenerateSalaryComponent } from './components/GenerateSalary/generate-salary/generate-salary.component';
import { SalaryPreviewComponent } from './components/salary-preview/salary-preview.component';


@NgModule({
  declarations: [EntryComponent, EmployeesComponent, EmployeesDetailComponent, EmployeeTypeComponent, EmployeeTypeDetailComponent, EmployeeCategoryComponent, EmployeeCategoryDetailComponent, EmployeeDesignationComponent, EmployeeDesignationDetailComponent, EmployeesDetailComponent, EmployeeMoreInfoDetailComponent, EmployeeContactDetailComponent, EmployeeEducationDetailComponent, EmployeeProfessionalBiometricsDetailComponent, EmployeeDependentDetailComponent, EmployeeServiceGroupActivityDetailComponent, EmployeedDepartmentClinicAreaDetailComponent, EmployeeContactTableComponent, EmployeeEducationTableComponent, EmployeeDependentTableComponent, PayScaletypeMasterComponent, PayScaletypeMasterDetailComponent, LeaveReasonMasterComponent, LeaveReasonMasterDetailComponent, PayScaleMasterComponent, PayScaleMasterDetailComponent, PayScaleMasterSalaryCalculationComponent, LeavetypeMasterComponent, LeavetypeMasterDetailComponent, EmployeeLeaveRequestComponent, EmployeeLeaveRequestDetailComponent, EmployeeLeaveMasterComponent, EmployeeLeaveMasterListComponent, EmployeeLeaveMasterDetailsComponent, EmployeeLeaveApprovalComponent, FileManagerComponent, FileViewerComponent, BankDetailsComponent, NewEmployeesComponent, NewEmployeesDetailComponent, EmployeeSalaryDetailComponent, EmployeePaymentInformationComponent, AttendanceComponent, SalaryOverviewComponent, GenerateSalaryComponent, ShiftMasterComponent, ShiftMasterDetailComponent, HolidayMasterComponent, HolidayMasterDetailComponent, SalaryPreviewComponent],
  entryComponents: [EmployeesDetailComponent],
  imports: [
    CommonModule,
    HrServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    NgSelectModule,
    FontAwesomeModule,
    NgSelectModule,
    NgxDocViewerModule,
    NgxDropzoneModule,
    NgbModule,
    PdfViewerModule,
    MatIconModule,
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
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
    { provide: DateAdapter, useClass: MomentUtcDateAdapter },
    EmployeeService,
    EmployeeTypeService,
    EmployeeCategoryService,
    EmployeeDesignationService,
    EmployeeContactTableComponent,
    SharedService,
    PayScaletypeMasterService,
    PayScaleMasterService,
    LeavetypeMasterService,
    LeaveReasonMasterService,
    EmployeeLeaveMasterService,
    EmployeeLeaveRequestService,
    ShiftMasterService,
    HolidayMasterService,
    NewEmployeeService, ,
    AttendanceModelService
  ],
  exports: []
})
export class HrServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: HrServiceAppModule) {
    if (parentModule) console.log("HrServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<HrServiceAppModule> {
    return {
      ngModule: HrServiceAppModule,
      providers: [
        EmployeeService,
        EmployeeTypeService,
        EmployeeCategoryService,
        EmployeeDesignationService,
        EmployeeContactTableComponent,
        SharedService,
        PayScaletypeMasterService,
        PayScaleMasterService,
        LeavetypeMasterService,
        LeaveReasonMasterService,
        EmployeeLeaveMasterService,
        EmployeeLeaveRequestService,
        ShiftMasterService,
        HolidayMasterService,
        NewEmployeeService
      ],
    };
  }

  static forChild(): ModuleWithProviders<HrServiceAppModule> {
    return {
      ngModule: HrServiceAppModule,
    };
  }
}
