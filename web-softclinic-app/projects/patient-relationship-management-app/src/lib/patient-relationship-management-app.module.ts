import { NgModule, ModuleWithProviders, Optional, SkipSelf } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatCardModule } from "@angular/material/card";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { L10nTranslationModule } from "angular-l10n";
import { Authguard, PckGeneralComponentsModule } from "pck-general-components";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { PatientRelationshipManagementAppRoutingModule } from "./patient-relationship-management-app-routing.module";
import { FormBuilderComponent } from "./componets/form-builder/form-builder.component";
import { TriggerEventComponent } from "./componets/trigger-event/trigger-event.component";
import { FeedbackDashboardComponent } from "./componets/feedback-dashboard/feedback-dashboard.component";
import { FeedbackSentListComponent } from "./componets/feedback-sent-list/feedback-sent-list.component";
import { CampaignManagementComponent } from "./componets/campaign-management/campaign-management.component";
import { FollowUpManagementComponent } from "./componets/follow-up-management/follow-up-management.component";
import { PatientEngagementMessagesComponent } from "./componets/patient-engagement-messages/patient-engagement-messages.component";
import { FeedbackFormRunnerComponent } from "./componets/feedback-form-runner/feedback-form-runner.component";
import { PrmEntryComponent } from "./componets/prm-entry/prm-entry.component";
import { PatientComplaintsComponent } from "./componets/patient-complaints/patient-complaints.component";
import { PatientComplaintDetailComponent } from "./componets/patient-complaint-detail/patient-complaint-detail.component";
import { PatientComplaintReportsComponent } from "./componets/patient-complaint-reports/patient-complaint-reports.component";
import { DoctorFeedbackComponent } from "./componets/doctor-feedback/doctor-feedback.component";
import { SatisfactionTrendsComponent } from "./componets/satisfaction-trends/satisfaction-trends.component";
import { InteractionManagementComponent } from "./componets/interaction-management/interaction-management.component";
import { LeadManagementComponent } from "./componets/lead-management/lead-management.component";
import { Patient360ViewComponent } from "./componets/patient-360-view/patient-360-view.component";
import { MembershipManagementComponent } from "./componets/membership-management/membership-management.component";
import { CorporateManagementComponent } from "./componets/corporate-management/corporate-management.component";
import { SegmentationComponent } from "./componets/segmentation/segmentation.component";
@NgModule({
  declarations: [
    FormBuilderComponent,
    TriggerEventComponent,
    FeedbackDashboardComponent,
    FeedbackSentListComponent,
    CampaignManagementComponent,
    FollowUpManagementComponent,
    PatientEngagementMessagesComponent,
    FeedbackFormRunnerComponent,
    PrmEntryComponent,
    PatientComplaintsComponent,
    PatientComplaintDetailComponent,
    PatientComplaintReportsComponent,
    DoctorFeedbackComponent,
    SatisfactionTrendsComponent,
    InteractionManagementComponent,
    LeadManagementComponent,
    Patient360ViewComponent,
    MembershipManagementComponent,
    CorporateManagementComponent,
    SegmentationComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatTooltipModule,
    MatCardModule,
    DragDropModule,
    NgxChartsModule,
    L10nTranslationModule,
    PckGeneralComponentsModule,
    NgbModule,
    PatientRelationshipManagementAppRoutingModule,
  ],
  providers: [Authguard],
})
export class PatientRelationshipManagementAppModule {
  constructor(@Optional() @SkipSelf() parentModule: PatientRelationshipManagementAppModule) {
  }

  static forRoot(): ModuleWithProviders<PatientRelationshipManagementAppModule> {
    return {
      ngModule: PatientRelationshipManagementAppModule,
    };
  }

  static forChild(): ModuleWithProviders<PatientRelationshipManagementAppModule> {
    return {
      ngModule: PatientRelationshipManagementAppModule,
    };
  }
}
