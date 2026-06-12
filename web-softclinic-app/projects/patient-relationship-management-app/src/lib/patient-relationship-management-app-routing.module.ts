import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { Authguard } from "pck-general-components";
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

const routes: Routes = [
  {
    path: "",
    component: PrmEntryComponent,
    children: [
      { path: "", redirectTo: "feedback-dashboard", pathMatch: "full" },
      { path: "feedback-dashboard", component: FeedbackDashboardComponent, canActivate: [Authguard], data: { title: "SubMenu.FeedbackDashboard", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JB"] } },
      { path: "form-builder/create", component: FormBuilderComponent, canActivate: [Authguard], data: { title: "SubMenu.FormBuilder", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JG"], mode: "create" } },
      { path: "form-builder/edit/:formId", component: FormBuilderComponent, canActivate: [Authguard], data: { title: "SubMenu.FormBuilder", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JG"], mode: "edit" } },
      { path: "form-builder/preview/:formId", component: FeedbackFormRunnerComponent, canActivate: [Authguard], data: { title: "SubMenu.FormBuilder", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JG"] } },
      { path: "form-builder", component: FormBuilderComponent, canActivate: [Authguard], data: { title: "SubMenu.FormBuilder", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JG"], mode: "list" } },
      { path: "trigger-event/create", component: TriggerEventComponent, canActivate: [Authguard], data: { title: "SubMenu.TriggerEvent", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JH"], mode: "create" } },
      { path: "trigger-event/edit/:id", component: TriggerEventComponent, canActivate: [Authguard], data: { title: "SubMenu.TriggerEvent", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JH"], mode: "edit" } },
      { path: "trigger-event", component: TriggerEventComponent, canActivate: [Authguard], data: { title: "SubMenu.TriggerEvent", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JH"], mode: "list" } },
      { path: "feedback-sent-list", component: FeedbackSentListComponent, canActivate: [Authguard], data: { title: "SubMenu.FeedbackSentList", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JC"] } },
      { path: "campaign-management", component: CampaignManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.CampaignManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JD"] } },
      { path: "follow-up-management", component: FollowUpManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.FollowUpManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JE"] } },
      { path: "patient-engagement-messages", component: PatientEngagementMessagesComponent, canActivate: [Authguard], data: { title: "SubMenu.PatientEngagementMessages", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JF"] } },
      { path: "feedback-form/:formId", component: FeedbackFormRunnerComponent, data: { title: "SubMenu.FormBuilder" } },
      { path: "complaint-management", component: PatientComplaintsComponent, canActivate: [Authguard], data: { title: "SubMenu.PatientComplaints", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JJ"] } },
      { path: "complaint-management/:id", component: PatientComplaintDetailComponent, canActivate: [Authguard], data: { title: "SubMenu.PatientComplaintDetail", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JJ"] } },
      { path: "complaint-reports", component: PatientComplaintReportsComponent, canActivate: [Authguard], data: { title: "SubMenu.PatientComplaintReports", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JK"] } },
      { path: "doctor-feedback", component: DoctorFeedbackComponent, canActivate: [Authguard], data: { title: "SubMenu.DoctorFeedback", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JL"] } },
      { path: "satisfaction-trends", component: SatisfactionTrendsComponent, canActivate: [Authguard], data: { title: "SubMenu.SatisfactionTrends", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JM"] } },
      { path: "interaction-management", component: InteractionManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.InteractionManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JW"] } },
      { path: "lead-management", component: LeadManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.LeadManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JX"] } },
      { path: "patient-360", component: Patient360ViewComponent, canActivate: [Authguard], data: { title: "SubMenu.Patient360", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JV"] } },
      { path: "patient-360/:patientId", component: Patient360ViewComponent, canActivate: [Authguard], data: { title: "SubMenu.Patient360", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JV"] } },
      { path: "membership-management", component: MembershipManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.MembershipManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JY"] } },
      { path: "corporate-management", component: CorporateManagementComponent, canActivate: [Authguard], data: { title: "SubMenu.CorporateManagement", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "JZ"] } },
      { path: "segmentation", component: SegmentationComponent, canActivate: [Authguard], data: { title: "SubMenu.Segmentation", icon: "vsm-icon pe-7s-comment", aclModule: ["Patient Relationship Management", "KA"] } },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PatientRelationshipManagementAppRoutingModule {}
