import { AllegrycategoryDetailComponent } from "./componets/allegry-category/allegrycategory-detail.component";
import { AllegryCategoryComponent } from "./componets/allegry-category/allegry-category.component";
import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { EntryComponent } from "./componets/entry-component";
import { ReasonofexamdcpmasterDetailComponent } from "./componets/reasonofexamdcpmaster/reasonofexamdcpmaster-detail.component";
import { ReasonofexamdcpmasterComponent } from "./componets/reasonofexamdcpmaster/reasonofexamdcpmaster.component";
import { DropfactormasterComponent } from "./componets/dropfactormaster/dropfactormaster.component";
import { DropfactormasterDetailComponent } from "./componets/dropfactormaster/dropfactormaster-detail.component";
import { FrequencymasterComponent } from "./componets/frequencymaster/frequencymaster.component";
import { FrequencymasterDetailComponent } from "./componets/frequencymaster/frequencymaster-detail.component";
import { DirectionmasterComponent } from "./componets/directionmaster/directionmaster.component";
import { DirectionmasterDetailComponent } from "./componets/directionmaster/directionmaster-detail.component";
import { BiopsytypemasterComponent } from "./componets/biopsytypemaster/biopsytypemaster.component";
import { BiopsytypemasterDetailComponent } from "./componets/biopsytypemaster/biopsytypemaster-detail.component";
import { DurationmasterComponent } from "./componets/durationmaster/durationmaster.component";
import { DurationmasterDetailComponent } from "./componets/durationmaster/durationmaster-detail.component";
import { AnatomictypemasterComponent } from "./componets/anatomictypemaster/anatomictypemaster.component";
import { AnatomictypemasterDetailComponent } from "./componets/anatomictypemaster/anatomictypemaster-detail.component";
import { QuestionTemplateComponent } from "./componets/question-template/question-template.component";
import { QusetiontemplateListComponent } from "./componets/question-template/qusetiontemplate-list.component";
import { QuestionmasterComponent } from "./componets/questionmaster/questionmaster.component";
import { QuestionmasterDetailComponent } from "./componets/questionmaster/questionmaster-detail.component";
import { PatientorderComponent } from "./componets/patientorder/patientorder.component";
import { AppointmentCategorysDetailComponent } from "./componets/appointment/appointment-categorys/appointment-categorys-detail.component";
import { AppointmentCategorysComponent } from "./componets/appointment/appointment-categorys/appointment-categorys.component";
import { AppointmentOutPatientDetailComponent } from "./componets/appointment/appointment-out-patient/appointment-out-patient-detail.component";
import { AppointmentSlotTypeDetailComponent } from "./componets/appointment/appointment-slot-type/appointment-slot-type-detail.component";
import { AppointmentSlotTypeComponent } from "./componets/appointment/appointment-slot-type/appointment-slot-type.component";
import { ClinicDetailComponent } from "./componets/appointment/clinic/clinic-detail.component";
import { ClinicComponent } from "./componets/appointment/clinic/clinic.component";
import { ResourceCalendarDetailComponent } from "./componets/appointment/resource-calendar/resource-calendar-detail.component";
import { ResourceCalendarComponent } from "./componets/appointment/resource-calendar/resource-calendar.component";
import { DiagnosisComponent } from "./componets/diagnosis/diagnosis.component";
import { DiagnosisDetailComponent } from "./componets/diagnosis/diagnosis-detail.component";
import { AllergenmasterComponent } from "./componets/allergenmaster/allergenmaster.component";
import { AllergenmasterDetailComponent } from "./componets/allergenmaster/allergenmaster-detail.component";
import { AppointmentListComponent } from "./componets/appointment/appointment-list/appointment-list.component";
import { PatientOrderDetailsComponent } from "./componets/patient-order-details/patient-order-details.component";
import { VitalSignChartConfigurationMasterComponent } from "./componets/vital-sign-chart-configuration-master/vital-sign-chart-configuration-master.component";
import { VitalSignChartConfigurationDetailComponent } from "./componets/vital-sign-chart-configuration-master/vital-sign-chart-configuration-detail.component";
import { VitalMasterDetailComponent } from "./componets/vital-master-detail/vital-master-detail.component";
import { VitalMastersComponent } from "./componets/vital-master-detail/vital-masters.component";
import { ReactionmasterdetailComponent } from "./componets/reactionmaster/reactionmasterdetail.component";
import { ReactionmasterComponent } from "./componets/reactionmaster/reactionmaster.component";
import { DiagnosisStageDetailComponent } from "./componets/diagnosis-stage/diagnosis-stage-detail.component";
import { DiagnosisStageComponent } from "./componets/diagnosis-stage/diagnosis-stage.component";
import { VitalSignChartSectionComponent } from "./componets/vital-sign-chart-section/vital-sign-chart-section.component";
import { VitalSignChartSectionDetailComponent } from "./componets/vital-sign-chart-section/vital-sign-chart-section-detail.component";
import { SeverityComponent } from "./componets/severity/severity.component";
import { SeverityDetailComponent } from "./componets/severity/severity-detail.component";
import { ChiefComplaintsComponent } from "./componets/chief-complaints/chief-complaints.component";
import { ChiefComplaintsDetailComponent } from "./componets/chief-complaints/chief-complaints-detail.component";
import { TempaletsectionComponent } from "./componets/tempaletsection/tempaletsection.component";
import { TempaletsectiondetailComponent } from "./componets/tempaletsection/tempaletsectiondetail.component";
import { DiagnosisTreeViewComponent } from "./componets/diagnosis/diagnosis-tree-view/diagnosis-tree-view.component";
import { SentenceBuildersComponent } from "./componets/sentence-builder-detail/sentence-builders.component";
import { SentenceBuilderDetailComponent } from "./componets/sentence-builder-detail/sentence-builder-detail.component";
import { DwbLandingScreenComponent } from "./componets/dwb-landing-screen/dwb-landing-screen.component";
import { PatientConsultationSoapNotesEntryComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/patient-consultation-soap-notes-entry.component";
import { SoapnotestamplateComponent } from "./componets/soapnotestamplate/soapnotestamplate.component";
import { SoapnotestamplatedetailsComponent } from "./componets/soapnotestamplate/soapnotestamplatedetails.component";
import { NotesQuestionnaireComponent } from "./componets/notes-questionnaire/notes-questionnaire.component";
import { NotesQuestionnaireDetailComponent } from "./componets/notes-questionnaire/notes-questionnaire-detail.component";
import { DiagnosesOrProblemListComponent } from "./componets/dwb-landing-screen/portlets/diagnoses-or-problem-list/diagnoses-or-problem-list.component";
import { DiagnosesOrProblemListDetailTableComponent } from "./componets/dwb-landing-screen/portlets/diagnoses-or-problem-list-detail-table/diagnoses-or-problem-list-detail-table.component";
import { PatientVitalSignRecordingsComponent } from "./componets/patient-vital-sign-recording-and-reviewing-detail/patient-vital-sign-recordings.component";
import { PatientVitalSignRecordingAndReviewingDetailComponent } from "./componets/patient-vital-sign-recording-and-reviewing-detail/patient-vital-sign-recording-and-reviewing-detail.component";
import { DiagnosisproblemrecordingComponent } from "./componets/diagnosisproblemrecording/diagnosisproblemrecording.component";
import { PatientAllergyComponent } from "./componets/Patient-Allergy/patient-allergy.component";
import { PatientAllergyDetailsComponent } from "./componets/Patient-Allergy/patient-allergy-details.component";
import { AllergenSearchComponent } from "./componets/Patient-Allergy/allergen-search/allergen-search.component";
import { ChiefComplaintsHistoryComponent } from "./componets/dwb-landing-screen/portlets/patient-chief-complaints/chief-complaints-history/chief-complaints-history.component";
import { Authguard } from "pck-general-components";
import { SoapNoteListComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/soap-note-list/soap-note-list.component";
import { ReportOverviewComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/soap-note-list/report-overview/report-overview.component";
import { BayManagementComponent } from "./componets/bay-management/bay-management.component";
import { AddMediacationsComponent } from "./componets/add-mediacations/add-mediacations.component";
import { OrderTemplateComponent } from "./componets/patientorder/order-template/order-template.component";
import { PortlateDetailsComponent } from "./componets/portlate-details/portlate-details.component";
import { NursingWorkBenchComponent } from "./componets/nursing-work-bench/nursing-work-bench.component";
import { WardManagementComponent } from "./componets/ward-management/ward-management.component";
import { OrderItemDetailComponent } from "./componets/patientorder/order-item-detail/order-item-detail.component";
import { DynemicTableComponent } from "./componets/dwb-landing-screen/Dynemic-table/dynemic-table/dynemic-table.component";
import { PatientCpoeComponent } from "./componets/patient-cpoe/patient-cpoe.component";
import { VitalDetailDataComponent } from "./componets/vital-detail-data/vital-detail-data.component";
import { FollowupPatientListComponent } from './componets/appointment/followup-patient-list/followup-patient-list.component';
import { CpoeMedicationorderComponent } from './componets/cpoe-medicationorder/cpoe-medicationorder.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "reasonofexamdcpmaster",
        component: ReasonofexamdcpmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReasonOfExamDCPMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "reasonofexamdcpmaster/create",
        component: ReasonofexamdcpmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReasonOfExamDCPMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "reasonofexamdcpmaster/edit/:id",
        component: ReasonofexamdcpmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReasonOfExamDCPMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "dropfactormaster",
        component: DropfactormasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DropFactorMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "dropfactormaster/create",
        component: DropfactormasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DropFactorMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "dropfactormaster/edit/:id",
        component: DropfactormasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DropFactorMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "frequencymaster",
        component: FrequencymasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.FrequencyMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "BD"],
        },
      },
      {
        path: "frequencymaster/create",
        component: FrequencymasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.FrequencyMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "BD"],
        },
      },
      {
        path: "frequencymaster/edit/:id",
        component: FrequencymasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.FrequencyMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "BD"],
        },
      },
      {
        path: "directionmaster",
        component: DirectionmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DirectionsMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "directionmaster/create",
        component: DirectionmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DirectionsMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "directionmaster/edit/:id",
        component: DirectionmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DirectionsMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "biopsytypemaster",
        component: BiopsytypemasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BiopsyTypesMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "biopsytypemaster/create",
        component: BiopsytypemasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BiopsyTypesMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "biopsytypemaster/edit/:id",
        component: BiopsytypemasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BiopsyTypesMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "durationmaster",
        component: DurationmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DurationMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "durationmaster/create",
        component: DurationmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DurationMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "durationmaster/edit/:id",
        component: DurationmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DurationMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "anatomictypemaster",
        component: AnatomictypemasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AnatomicTypeMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "anatomictypemaster/create",
        component: AnatomictypemasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AnatomicTypeMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "anatomictypemaster/edit/:id",
        component: AnatomictypemasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AnatomicTypeMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientorder",
        component: PatientorderComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientOrders",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientorder/edit/:id",
        component: PatientorderComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientOrders",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "questiontemplate",
        component: QusetiontemplateListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QuestionTemplate",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "EC"],
        },
      },
      {
        path: "questiontemplate/create",
        component: QuestionTemplateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QuestionTemplate",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "EC"],
        },
      },
      {
        path: "questiontemplate/edit/:id",
        component: QuestionTemplateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.QuestionTemplate",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "EC"],
        },
      },
      /*   {
                  path: "certificatemaster",
                  component: CertificatemasterComponent,
                  canActivate: [Authguard],
                  data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
              },
              {
                  path: "certificatemaster/create",
                  component: CertificateDataMasterCreateComponent,
                  canActivate: [Authguard],
                  data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
              }, */
      /*{
              path: "certificatemaster",
              component: CertificatemasterComponent,
              canActivate: [Authguard],
              data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
          },
          {
              path: "certificatemaster/create",
              component: CertificatemasterDetailComponent,
              canActivate: [Authguard],
              data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
          },
         {
              path: "certificatemaster/edit/:id",
              component: CertificatemasterDetailComponent,
              canActivate: [Authguard],
              data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
          },
          {
              path: "certificatemaster/print/:id",
              component: CertificatemasterPrintComponent,
              canActivate: [Authguard],
              data: { title: "Menu.CertificateMaster", icon: "vsm-icon pe-7s-ticket", aclModule: ["CPOE", "EA"] },
          },
          {
              path: "questionmaster",
              component: QuestionmasterComponent,
              canActivate: [Authguard],
              data: { title: "SubMenu.QuestionMaster", icon: "vsm-icon pe-7s-ticket", parent: "SubMenu.Masters", aclModule: ["CPOE", "EB"] },
          },
          {
              path: "questionmaster/create",
              component: QuestionmasterDetailComponent,
              canActivate: [Authguard],
              data: { title: "SubMenu.QuestionMaster", icon: "vsm-icon pe-7s-ticket", parent: "SubMenu.Masters", aclModule: ["CPOE", "EB"] },
          },
          {
              path: "questionmaster/edit/:id",
              component: QuestionmasterDetailComponent,
              canActivate: [Authguard],
              data: { title: "SubMenu.QuestionMaster", icon: "vsm-icon pe-7s-ticket", parent: "SubMenu.Masters", aclModule: ["CPOE", "EB"] },
          }, */
      {
        path: "appointment-category",
        component: AppointmentCategorysComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentCategory",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Category", "AI"],
        },
      },
      {
        path: "appointment-category/create",
        component: AppointmentCategorysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentCategory",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Category", "AI"],
        },
      },
      {
        path: "appointment-category/edit/:id",
        component: AppointmentCategorysDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentCategory",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Category", "AI"],
        },
      },
      {
        path: "appointment-slot-type",
        component: AppointmentSlotTypeComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentSlotTypes",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Slot Types", "AJ"],
        },
      },
      {
        path: "appointment-slot-type/create",
        component: AppointmentSlotTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentSlotTypes",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Slot Types", "AJ"],
        },
      },
      {
        path: "appointment-slot-type/edit/:id",
        component: AppointmentSlotTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AppointmentSlotTypes",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Appointment Slot Types", "AJ"],
        },
      },
      {
        path: "appointment-outpatient",
        component: AppointmentOutPatientDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientScheduling",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["Appointment Scheduling", "Outpatient Scheduling", "AG"],
        },
      },
      {
        path: "appointment-outpatient/create",
        component: AppointmentOutPatientDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientScheduling",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["Appointment Scheduling", "Outpatient Scheduling", "AG"],
        },
      },
      {
        path: "appointment-outpatient/edit/:id",
        component: AppointmentOutPatientDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientScheduling",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["Appointment Scheduling", "Outpatient Scheduling", "AG"],
        },
      },
      {
        path: "resource-calendar",
        component: ResourceCalendarComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ResourceCalendar",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Resource Calander", "AL"],
        },
      },
      {
        path: "resource-calendar/create",
        component: ResourceCalendarDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ResourceCalendar",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Resource Calander", "AL"],
        },
      },
      {
        path: "resource-calendar/edit/:id",
        component: ResourceCalendarDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ResourceCalendar",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Resource Calander", "AL"],
        },
      },
      {
        path: "appointment",
        component: AppointmentListComponent,
        data: {
          title: "SubMenu.AppointmentList",
          icon: "vsm-icon pe-7s-ticket",
        },
      },
      {
        path: "followup-patient",
        component: FollowupPatientListComponent,
        data: {
          title: "SubMenu.FollowupPatientList",
          icon: "vsm-icon pe-7s-ticket",
        },
      },
      {
        path: "clinic",
        component: ClinicComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Clinic",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Clinic", "AK"],
        },
      },
      {
        path: "clinic/create",
        component: ClinicDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Clinic",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Clinic", "AK"],
        },
      },
      {
        path: "clinic/edit/:id",
        component: ClinicDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Clinic",
          icon: "vsm-icon pe-7s-ticket",
          parent: "SubMenu.Masters",
          aclModule: ["Appointment Masters", "Clinic", "AK"],
        },
      },
      {
        path: "allergycategory",
        component: AllegrycategoryDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "allergycategory/create",
        component: AllegryCategoryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "allergycategory/edit/:id",
        component: AllegryCategoryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "diagnosis",
        component: DiagnosisComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Diagnosis",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AU"],
        },
      },
      {
        path: "diagnosis/create",
        component: DiagnosisTreeViewComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Diagnosis",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AU"],
        },
      },
      {
        path: "diagnosis/edit/:id",
        component: DiagnosisDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Diagnosis",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AU"],
        },
      },
      {
        path: "allergenmaster",
        component: AllergenmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergenMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AS"],
        },
      },
      {
        path: "allergenmaster/create",
        component: AllergenmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergenMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AS"],
        },
      },
      {
        path: "allergenmaster/edit/:id",
        component: AllergenmasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergenMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AS"],
        },
      },
      {
        path: "dynemic",
        component: DynemicTableComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Dynemic",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "allergycategory",
        component: AllegryCategoryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "allergycategory/create",
        component: AllegrycategoryDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "allergycategory/edit/:id",
        component: AllegrycategoryDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AllergyCategory",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "pateintorderlist",
        component: PatientOrderDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PateintOrderList",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "AR"],
        },
      },
      {
        path: "vitalmaster",
        component: VitalMastersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BA"],
        },
      },
      {
        path: "vitalmaster/create",
        component: VitalMasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BA"],
        },
      },
      {
        path: "vitalmaster/edit/:id",
        component: VitalMasterDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BA"],
        },
      },
      {
        path: "reactionmaster",
        component: ReactionmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReactionMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AV"],
        },
      },
      {
        path: "reactionmaster/create",
        component: ReactionmasterdetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReactionMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AV"],
        },
      },
      {
        path: "reactionmaster/edit/:id",
        component: ReactionmasterdetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReactionMaster",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AV"],
        },
      },
      {
        path: "diagnosisstage",
        component: DiagnosisStageComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DignosisStage",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "Diagnosis"],
        },
      },
      {
        path: "diagnosisstage/create",
        component: DiagnosisStageDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DignosisStage",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "Diagnosis"],
        },
      },
      {
        path: "diagnosisstage/edit/:id",
        component: DiagnosisStageDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DignosisStage",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "Diagnosis"],
        },
      },
      {
        path: "vitalsignchartsection",
        component: VitalSignChartSectionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BC"],
        },
      },
      {
        path: "vitalsignchartsection/create",
        component: VitalSignChartSectionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BC"],
        },
      },
      {
        path: "vitalsignchartsection/edit/:id",
        component: VitalSignChartSectionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BC"],
        },
      },
      {
        path: "severity",
        component: SeverityComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Severity",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "severity/create",
        component: SeverityDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Severity",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "severity/edit/:id",
        component: SeverityDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Severity",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "vitalsignchartconfiguration",
        component: VitalSignChartConfigurationMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartConfiguration",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BB"],
        },
      },
      {
        path: "vitalsignchartconfiguration/create",
        component: VitalSignChartConfigurationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartConfiguration",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BB"],
        },
      },
      {
        path: "vitalsignchartconfiguration/edit/:id",
        component: VitalSignChartConfigurationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.VitalSignChartConfiguration",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "BB"],
        },
      },
      {
        path: "chiefcomplaints",
        component: ChiefComplaintsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ChiefComplaintsProblems",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AT"],
        },
      },
      {
        path: "chiefcomplaints/create",
        component: ChiefComplaintsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ChiefComplaintsProblems",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AT"],
        },
      },
      {
        path: "chiefcomplaints/edit/:id",
        component: ChiefComplaintsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ChiefComplaintsProblems",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AT"],
        },
      },
      {
        path: "soapnotestemplate",
        component: SoapnotestamplateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNoteTamplate",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AX"],
        },
      },
      {
        path: "soapnotestemplate/create",
        component: SoapnotestamplatedetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNoteTamplate",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AX"],
        },
      },
      {
        path: "soapnotestemplate/edit/:id",
        component: SoapnotestamplatedetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNoteTamplate",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AX"],
        },
      },
      {
        path: "notesquestionnaires",
        component: NotesQuestionnaireComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.NotesQuestionnaire",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AY"],
        },
      },
      {
        path: "notesquestionnaires/create",
        component: NotesQuestionnaireDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.NotesQuestionnaire",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AY"],
        },
      },
      {
        path: "notesquestionnaires/edit/:id",
        component: NotesQuestionnaireDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.NotesQuestionnaire",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AY"],
        },
      },
      {
        path: "tempatesectionmaster",
        component: TempaletsectionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TempateSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AZ"],
        },
      },
      {
        path: "tempatesectionmaster/create",
        component: TempaletsectiondetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TempateSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AZ"],
        },
      },
      {
        path: "tempatesectionmaster/edit/:id",
        component: TempaletsectiondetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TempateSection",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AZ"],
        },
      },
      {
        path: "patientallergymaster",
        component: PatientAllergyDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientAllergyMaster",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "diagnosisproblemrecording",
        component: DiagnosisproblemrecordingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiagnosisProblemRecordning",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "diagnosisproblemrecording/edit/:id",
        component: DiagnosisproblemrecordingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiagnosisProblemRecordning",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientAllergymaster",
        component: PatientAllergyComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientAllergyMaster",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientallergymaster/create",
        component: PatientAllergyComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientAllergyMaster",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientallergymaster/edit/:id",
        component: PatientAllergyComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientAllergyMaster",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patientallergymaster/:patientId/:crNo/:visitNumberId",
        component: PatientAllergyComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientAllergyMaster",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "sentencebuilder",
        component: SentenceBuildersComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SentenceBuilder",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AW"],
        },
      },
      {
        path: "sentencebuilder/create",
        component: SentenceBuilderDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SentenceBuilder",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AW"],
        },
      },
      {
        path: "sentencebuilder/edit/:id",
        component: SentenceBuilderDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SentenceBuilder",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE", "AW"],
        },
      },
      {
        path: "dwb-list",
        component: DwbLandingScreenComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorDashboard",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "Doctor Dashboard", "AP"],
        },
      },
      {
        path: "patientorder/:patientId/:crNo/:visitNumberId",
        component: PatientorderComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientOrders",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "AP"],
        },
      },
      {
        path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId/:type/:value",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "AP"],
        },
      },
      {
        path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId/:type/:value/:dischargeSummaryId",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "AP"],
        },
      },
      {
        //path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId",
        path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId/:type",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "AP"],
        },
      },
      {
        path: "patient-soap-notes/:appId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId/:type/:NursingWorkBench",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "AP"],
        },
      },
      {
        path: "diagnosisproblemrecording/:patientId/:crNo/:visitNumberId",
        component: DiagnosisproblemrecordingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiagnosisProblemRecordning",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "appointment-outpatient/:patientId/:crNo/:visitNumberId",
        component: AppointmentOutPatientDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientScheduling",
          icon: "vsm-icon pe-7s-ticket",
          aclModule: ["Appointment Scheduling", "Outpatient Scheduling"],
        },
      },
      {
        path: "patient-soap-notes",
        component: PatientConsultationSoapNotesEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapNotes",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "diagnoses-or-problem-list",
        component: DiagnosesOrProblemListComponent,
      },
      {
        path: "diagnoses-or-problem-list-detail-table",
        component: DiagnosesOrProblemListDetailTableComponent,
      },
      {
        path: "cpoe-allergen-search",
        component: AllergenSearchComponent,
      },
      {
        path: "vital-sign-recording/:patientId/:crNo/:visitNumberId",
        component: PatientVitalSignRecordingAndReviewingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientVitalSignRecording",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "vital-sign-recordings",
        component: PatientVitalSignRecordingsComponent,
        data: {
          title: "SubMenu.PatientVitalSignRecording",
          icon: "vsm-icon pe-7s-users",
        },
      },
      {
        path: "vital-sign-recording/create",
        component: PatientVitalSignRecordingAndReviewingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientVitalSignRecording",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "vital-sign-recording/edit/:id",
        component: PatientVitalSignRecordingAndReviewingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientVitalSignRecording",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "vital-signs-review-and-recording",
        component: PatientVitalSignRecordingAndReviewingDetailComponent,
      },
      {
        path: "ChiefComplaintsHistory",
        component: ChiefComplaintsHistoryComponent,
      },
      {
        path: "ordertemplet",
        component: OrderTemplateComponent,
      },
      {
        path: "medicationOrder/:appointmentId/:patientId/:crNo/:visitNumberId/:isSummury/:doctorId/:visitTypeId/:value",
        component: CpoeMedicationorderComponent,
        data: {
          title: "SubMenu.OrderDetail",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "soapnote-list",
        component: SoapNoteListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SoapnoteList",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "SOAP Note List", "AQ"],
        },
      },
      {
        path: "report-overview",
        component: ReportOverviewComponent,
        canActivate: [Authguard],
        data: {
          title: "Report Overview",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "SOAP Note List", "AQ"],
        },
      },
      {
        path: "orderitemdetail/edit/:id",
        component: OrderItemDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Diagnosis",
          icon: "vsm-icon pe-7s-users",
          parent: "SubMenu.Masters",
          aclModule: ["CPOE"],
        },
      },
      {
        path: "bay-management",
        component: BayManagementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BayDashboard",
          icon: "vsm-icon pe-7s-monitor",
          aclModule: ["CPOE", "Appointments - Dashboard", "CA"],
        },
      },
      // {
      //     path: "addMediacations",
      //     component: AddMediacationsComponent,
      //     canActivate: [Authguard],
      //     data: { title: "SubMenu.Mediacations", icon: "vsm-icon pe-7s-monitor", aclModule: ["CPOE"] }
      // }
      {
        path: "portlate-details",
        component: PortlateDetailsComponent,
      },
      {
        path: "nursingworkbench",
        component: NursingWorkBenchComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.NursingWorkBench",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "Nursing Dashboard", "DW"],
        },
      },
      {
        path: "wardmanagement",
        component: WardManagementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardManagement",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "Ward Management", "DX"],
        },
      },
      {
        path: "vital-detail-data",
        component: VitalDetailDataComponent,
        canActivate: [Authguard],
        data: {
          title: "Vital Data Sheet",
          icon: "vsm-icon pe-7s-graph1",
          aclModule: ["CPOE", "Ward Management", "DX"],
        },
      },
      {
        path: "patient-cpoe/:patientId/:appointmentId",
        component: PatientCpoeComponent,
        canActivate: [Authguard],
        data: {
          title: "Common.CPOE",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["CPOE", "Ward Management", "DX"],
        },
      },
      /*   {
                  path: "nursingworkbench",
                  component: NursingWorkBenchComponent,
                  canActivate: [Authguard],
                  data: { title: "SubMenu.NursingWorkBench", icon: "vsm-icon pe-7s-users", aclModule: ["CPOE", "Nursing Dashboard"] },
              },
              {
                  path: "wardmanagement",
                  component: WardManagementComponent,
                  canActivate: [Authguard],
                  data: { title: "SubMenu.WardManagement", icon: "vsm-icon pe-7s-users", aclModule: ["CPOE", "Ward Management"] },
              }, */
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CpoeServiceAppRoutingModule { }
