import { NgModule, ModuleWithProviders, SkipSelf, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { DashboardAppRoutingModule } from './dashboard-app-routing.module';
import { EntryComponent } from './components/entry-component';
import { WidgetChatBoxComponent } from './components/widget-chat-box/widget-chat-box.component';
import { WidgetCardFourSquareComponent } from './components/widget-card-four-square/widget-card-four-square.component';
import { WidgetColumnGraphComponent } from './components/widget-column-graph/widget-column-graph.component';
import { WidgetFormComponent } from './components/widget-form/widget-form.component';
import { WidgetLineGraphComponent } from './components/widget-line-graph/widget-line-graph.component';
import { WidgetMixedGraphComponent } from './components/widget-mixed-graph/widget-mixed-graph.component';
import { WidgetPieGraphComponent } from './components/widget-pie-graph/widget-pie-graph.component';
import { WidgetPolarGraphComponent } from './components/widget-polar-graph/widget-polar-graph.component';
import { WidgetTaskListComponent } from './components/widget-task-list/widget-task-list.component';
import { WidgetTimeLineComponent } from './components/widget-time-line/widget-time-line.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DashboardService } from './services/dashboard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { SlickCarouselModule } from 'ngx-slick-carousel';
import { CommonServiceAppModule } from 'common-service-app';
import { PatientServiceAppModule } from 'patient-service-app';
import { PckCalendarviewAppModule } from 'pck-calendarview-app';
import { SharedService } from './services/shared.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Dashboard2Component } from './components/dashboard2/dashboard2.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Dashboard2AppoinementDetailsComponent } from './components/dashboard2/dashboard2-appoinement-details/dashboard2-appoinement-details.component';
import { HomePageComponent } from './components/home-page/home-page.component';
import { JwBootstrapSwitchNg2Module } from 'jw-bootstrap-switch-ng2';
import { Dashboard3Component } from './components/dashboard3/dashboard3.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { AppointmentDetailComponent } from './components/appointment-detail/appointment-detail.component';
import { PatientDetailComponent } from './components/patient-detail/patient-detail.component';
import { PharmacydetailComponent } from './components/pharmacydetail/pharmacydetail.component';
import { LaboratoryComponent } from './components/laboratory/laboratory.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { BookAppointmentdetailComponent } from './components/book-appointmentdetail/book-appointmentdetail.component';
import { Top5doctorsdetailsComponent } from './components/top5doctorsdetails/top5doctorsdetails.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { AdmissionDischargeDetailsComponent } from './components/admission-discharge-details/admission-discharge-details.component';
import { BedDetailsComponent } from './components/bed-details/bed-details.component';
import { IPOPDepositDetailsComponent } from './components/ipopdeposit-details/ipopdeposit-details.component';
import { IpoprefundDetailsComponent } from './components/ipoprefund-details/ipoprefund-details.component';
import { IpopreceiptsdatilsComponent } from './components/ipopreceiptsdatils/ipopreceiptsdatils.component';
import { IpbillcountdetailsComponent } from './components/ipbillcountdetails/ipbillcountdetails.component';
import { IpunsettledComponent } from './components/ipunsettled/ipunsettled.component';
import { PharmacyIPOPCountDetailsComponent } from './components/pharmacy-ipopcount-details/pharmacy-ipopcount-details.component';
import { PharmacyIPOPAmountDetailsComponent } from './components/pharmacy-ipopamount-details/pharmacy-ipopamount-details.component';
import { PurchaseAmountDetailsComponent } from './components/purchase-amount-details/purchase-amount-details.component';
import { GRNAmounttDetailsComponent } from './components/grnamountt-details/grnamountt-details.component';
import { CpoeServiceAppModule } from 'cpoe-service-app';
import { PatientRegistrationModalComponent } from './components/dashboard3/all-chart-modal/patient-registration-modal/patient-registration-modal.component';
import { PharmacyAnalyticsModalComponent } from './components/dashboard3/all-chart-modal/pharmacy-analytics-modal/pharmacy-analytics-modal.component';
import { InvestigationAnaliyticsModalComponent } from './components/dashboard3/all-chart-modal/investigation-analiytics-modal/investigation-analiytics-modal.component';
import { AddmissionChargeModalComponent } from './components/dashboard3/all-chart-modal/addmission-charge-modal/addmission-charge-modal.component';
import { DoctorModalComponent } from './components/dashboard3/all-chart-modal/doctor-modal/doctor-modal.component';
import { AppoinmentStatusModalComponent } from './components/dashboard3/all-chart-modal/appoinment-status-modal/appoinment-status-modal.component';
import { BookedAppoinmntModalComponent } from './components/dashboard3/all-chart-modal/booked-appoinmnt-modal/booked-appoinmnt-modal.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ReferralModalComponent } from './components/dashboard3/all-chart-modal/referral-modal/referral-modal.component';
import { AppoimentReferalDetailsComponent } from './components/appoiment-referal-details/appoiment-referal-details.component';
@NgModule({
  declarations: [
    EntryComponent,
    DashboardComponent,
    WidgetChatBoxComponent,
    WidgetCardFourSquareComponent,
    WidgetColumnGraphComponent,
    WidgetFormComponent,
    WidgetLineGraphComponent,
    WidgetMixedGraphComponent,
    WidgetPieGraphComponent,
    WidgetPolarGraphComponent,
    WidgetTaskListComponent,
    WidgetTimeLineComponent,
    Dashboard2Component,
    Dashboard2AppoinementDetailsComponent,
    HomePageComponent,
    Dashboard3Component,
    AppointmentDetailComponent,
    PatientDetailComponent,
    PharmacydetailComponent,
    LaboratoryComponent,
    BookAppointmentdetailComponent,
    Top5doctorsdetailsComponent,
    AdmissionDischargeDetailsComponent,
    BedDetailsComponent,
    IPOPDepositDetailsComponent,
    IpoprefundDetailsComponent,
    IpopreceiptsdatilsComponent,
    IpbillcountdetailsComponent,
    IpunsettledComponent,
    PharmacyIPOPCountDetailsComponent,
    PharmacyIPOPAmountDetailsComponent,
    PurchaseAmountDetailsComponent,
    GRNAmounttDetailsComponent,
    PatientRegistrationModalComponent,
    PharmacyAnalyticsModalComponent,
    InvestigationAnaliyticsModalComponent,
    AddmissionChargeModalComponent,
    DoctorModalComponent,
    AppoinmentStatusModalComponent,
    BookedAppoinmntModalComponent,
    ReferralModalComponent,
    AppoimentReferalDetailsComponent,
  ],
  imports: [
    CommonModule,
    DashboardAppRoutingModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    CommonServiceAppModule.forChild(),
    PatientServiceAppModule.forChild(),
    CpoeServiceAppModule.forChild(),
    PckCalendarviewAppModule.forRoot(),
    NgSelectModule,
    SlickCarouselModule,
    FontAwesomeModule,
    FormsModule,
    ReactiveFormsModule,
    JwBootstrapSwitchNg2Module,
    NgxSpinnerModule,
    NgxChartsModule,
    PerfectScrollbarModule,
    DragDropModule
  ],
  providers: [
    DashboardService,
    SharedService
  ],
  exports: []
})
export class DashboardAppModule {
  constructor(@Optional() @SkipSelf() parentModule: DashboardAppModule) {
    if (parentModule) console.log("DashboardAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<DashboardAppModule> {
    return {
      ngModule: DashboardAppModule,
      providers: [
        SharedService
      ],
    };
  }

  static forChild(): ModuleWithProviders<DashboardAppModule> {
    return {
      ngModule: DashboardAppModule,
    };
  }
}
