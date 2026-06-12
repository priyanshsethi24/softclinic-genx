import { CommonModule } from "@angular/common";
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  ModuleWithProviders,
  NgModule,
  Optional,
  SkipSelf,
} from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MAT_MOMENT_DATE_FORMATS } from "@angular/material-moment-adapter";
import { AngularEditorModule } from "@kolkov/angular-editor";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgSelectModule } from "@ng-select/ng-select";
import { AccountingBillingServiceAppModule } from "accounting-billing-service-app";
import { TextMaskModule } from "angular2-text-mask";
import { CommonServiceAppModule } from "common-service-app";
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { NgxDocViewerModule } from "ngx-doc-viewer";
import { SlickCarouselModule } from "ngx-slick-carousel";
//import { PatientregistrationService, PatientServiceAppModule } from 'pck-general-components/lib/components/mat-inline-editable-table/inline-editable-table-column.component';
import {
  PatientregistrationService,
  PatientServiceAppModule,
} from "patient-service-app";
import { PckApiModule } from "pck-api";
import { PckCalendarviewAppModule } from "pck-calendarview-app";
import { PckGeneralComponentsModule } from "pck-general-components";
import { AllegryCategoryComponent } from "./componets/allegry-category/allegry-category.component";
import { AllegrycategoryDetailComponent } from "./componets/allegry-category/allegrycategory-detail.component";
import { AllergenmasterDetailComponent } from "./componets/allergenmaster/allergenmaster-detail.component";
import { AllergenmasterComponent } from "./componets/allergenmaster/allergenmaster.component";
import { AnatomictypemasterDetailComponent } from "./componets/anatomictypemaster/anatomictypemaster-detail.component";
import { AnatomictypemasterComponent } from "./componets/anatomictypemaster/anatomictypemaster.component";
import { OtherDetailsComponent } from "./componets/appointment/other-details/other-details.component";
import { PatienteligibilitydetailComponent } from "./componets/appointment/patienteligibilitydetail/patienteligibilitydetail.component";
import { BiopsytypemasterDetailComponent } from "./componets/biopsytypemaster/biopsytypemaster-detail.component";
import { BiopsytypemasterComponent } from "./componets/biopsytypemaster/biopsytypemaster.component";
import { ChartParameterDetailTableComponent } from "./componets/chart-parameter-detail/chart-parameter-detail-table.component";
import { ChartParameterDetailComponent } from "./componets/chart-parameter-detail/chart-parameter-detail.component";
import { ChiefComplaintsDetailComponent } from "./componets/chief-complaints/chief-complaints-detail.component";
import { ChiefComplaintsComponent } from "./componets/chief-complaints/chief-complaints.component";
import { DiagnosisStageDetailComponent } from "./componets/diagnosis-stage/diagnosis-stage-detail.component";
import { DiagnosisStageComponent } from "./componets/diagnosis-stage/diagnosis-stage.component";
////import { DiagnosisDataComponent } from './componets/tempatesectionmaster/templatesectionmaster/templatesectionmaster.component';

import { DiagnosisDataComponent } from "./componets/diagnosis/diagnosis-data/diagnosis-data.component";
import { DiagnosisDetailComponent } from "./componets/diagnosis/diagnosis-detail.component";
import { DiagnosisTreeViewComponent } from "./componets/diagnosis/diagnosis-tree-view/diagnosis-tree-view.component";
import { DiagnosisComponent } from "./componets/diagnosis/diagnosis.component";
import { DiagnosisDetailRecordingTableComponent } from "./componets/diagnosisproblemrecording/diagnosis-detail-recording-table/diagnosis-detail-recording-table.component";
import { DiagnosisDetailRecordingComponent } from "./componets/diagnosisproblemrecording/diagnosis-detail-recording/diagnosis-detail-recording.component";
import { DiagnosisproblemrecordingComponent } from "./componets/diagnosisproblemrecording/diagnosisproblemrecording.component";
import { ProblemDetailRecordingTableComponent } from "./componets/diagnosisproblemrecording/problem-detail-recording-table/problem-detail-recording-table.component";
import { ProblemDetailRecordingComponent } from "./componets/diagnosisproblemrecording/problem-detail-recording/problem-detail-recording.component";
import { DiagnosissearchComponent } from "./componets/diagnosissearch/diagnosissearch.component";
import { DirectionmasterDetailComponent } from "./componets/directionmaster/directionmaster-detail.component";
import { DirectionmasterComponent } from "./componets/directionmaster/directionmaster.component";
import { DoctorInfoComponent } from "./componets/doctor-info/doctor-info.component";
import { DropfactormasterDetailComponent } from "./componets/dropfactormaster/dropfactormaster-detail.component";
import { DropfactormasterComponent } from "./componets/dropfactormaster/dropfactormaster.component";
import { DurationmasterDetailComponent } from "./componets/durationmaster/durationmaster-detail.component";
import { DurationmasterComponent } from "./componets/durationmaster/durationmaster.component";
import { DwbActivitiesComponent } from "./componets/dwb-landing-screen/dwb-activities/dwb-activities.component";
import { DwbLandingScreenComponent } from "./componets/dwb-landing-screen/dwb-landing-screen.component";
import { PatientConsultationSoapNotesEntryComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/patient-consultation-soap-notes-entry.component";
import { AddAllergiesComponent } from "./componets/dwb-landing-screen/portlets/allergies/add-allergies/add-allergies.component";
import { AllergiesComponent } from "./componets/dwb-landing-screen/portlets/allergies/allergies.component";
import { AddAssesmentPlanComponent } from "./componets/dwb-landing-screen/portlets/assesment-plan/add-assesment-plan/add-assesment-plan.component";
import { AssesmentListComponent } from "./componets/dwb-landing-screen/portlets/assesment-plan/assesment-list/assesment-list.component";
import { AssesmentPlanComponent } from "./componets/dwb-landing-screen/portlets/assesment-plan/assesment-plan.component";
import { DiagnosesOrProblemListDetailTableComponent } from "./componets/dwb-landing-screen/portlets/diagnoses-or-problem-list-detail-table/diagnoses-or-problem-list-detail-table.component";
import { DiagnosisOrProblemHistoryComponent } from "./componets/dwb-landing-screen/portlets/diagnoses-or-problem-list-detail-table/diagnosis-or-problem-history/diagnosis-or-problem-history.component";
import { DiagnosesOrProblemListComponent } from "./componets/dwb-landing-screen/portlets/diagnoses-or-problem-list/diagnoses-or-problem-list.component";
import { AddDocumentsComponent } from "./componets/dwb-landing-screen/portlets/documents/add-documents/add-documents.component";
import { DocumentsComponent } from "./componets/dwb-landing-screen/portlets/documents/documents.component";
import { DWBHistoriesComponent } from "./componets/dwb-landing-screen/portlets/dwb-histories/dwb-histories.component";
import { HistoriesListComponent } from "./componets/dwb-landing-screen/portlets/dwb-histories/histories-list/histories-list.component";
import { FollowUpComponent } from "./componets/dwb-landing-screen/portlets/follow-up/follow-up.component";
import { AddIllnessHistoryComponent } from "./componets/dwb-landing-screen/portlets/illness-history/add-illness-history/add-illness-history.component";
import { IllnessHistorySearchComponent } from "./componets/dwb-landing-screen/portlets/illness-history/illness-history-search/illness-history-search.component";
import { IllnessHistoryComponent } from "./componets/dwb-landing-screen/portlets/illness-history/illness-history.component";
import { LabResultsComponent } from "./componets/dwb-landing-screen/portlets/lab-results/lab-results.component";
import { MedicationsComponent } from "./componets/dwb-landing-screen/portlets/medications/medications.component";
import { AddObjectiveComponent } from "./componets/dwb-landing-screen/portlets/objective-physical-examinination/add-objective/add-objective.component";
import { ObjectivePhysicalExamininationComponent } from "./componets/dwb-landing-screen/portlets/objective-physical-examinination/objective-physical-examinination.component";
import { ObjectiveSearchComponent } from "./componets/dwb-landing-screen/portlets/objective-physical-examinination/objective-search/objective-search.component";
import { OtherOrdersComponent } from "./componets/dwb-landing-screen/portlets/other-orders/other-orders.component";
import { ChiefComplaintsHistoryComponent } from "./componets/dwb-landing-screen/portlets/patient-chief-complaints/chief-complaints-history/chief-complaints-history.component";
import { ChiefComplaintsListComponent } from "./componets/dwb-landing-screen/portlets/patient-chief-complaints/chief-complaints-list/chief-complaints-list.component";
import { SoapNoteChiefComplaintsListComponent } from "./componets/dwb-landing-screen/portlets/patient-chief-complaints/chief-complaints-list/soap-note-chief-complaints-list/soap-note-chief-complaints-list.component";
import { PatientChiefComplaintsComponent } from "./componets/dwb-landing-screen/portlets/patient-chief-complaints/patient-chief-complaints.component";
import { AddProblemComponent } from "./componets/dwb-landing-screen/portlets/problem-list/add-problem/add-problem.component";
import { ProblemListComponent } from "./componets/dwb-landing-screen/portlets/problem-list/problem-list.component";
import { AddReviewOfSystemComponent } from "./componets/dwb-landing-screen/portlets/review-of-systems/add-review-of-system/add-review-of-system.component";
import { ReviewOfSystemSearchComponent } from "./componets/dwb-landing-screen/portlets/review-of-systems/review-of-system-search/review-of-system-search.component";
import { ReviewOfSystemsComponent } from "./componets/dwb-landing-screen/portlets/review-of-systems/review-of-systems.component";
import { VitalRecordingComponent } from "./componets/dwb-landing-screen/portlets/vital-recording/vital-recording.component";
import { VitalSignsComponent } from "./componets/dwb-landing-screen/portlets/vital-recording/vital-signs/vital-signs.component";
import { SoapNotesActivityComponent } from "./componets/dwb-landing-screen/soap-notes-activity/soap-notes-activity.component";
import { EntryComponent } from "./componets/entry-component";
import { FrequencymasterDetailComponent } from "./componets/frequencymaster/frequencymaster-detail.component";
import { FrequencymasterComponent } from "./componets/frequencymaster/frequencymaster.component";
import { ListOfValuesComponent } from "./componets/list-of-values/list-of-values.component";
import { ChildResponseComponent } from "./componets/notes-questionnaire/child-response/child-response.component";
import { NotesQuestionnaireDetailComponent } from "./componets/notes-questionnaire/notes-questionnaire-detail.component";
import { NotesQuestionnaireComponent } from "./componets/notes-questionnaire/notes-questionnaire.component";
import { ResponseAnswerDetailComponent } from "./componets/notes-questionnaire/response-answer-detail/response-answer-detail.component";
import { PackageDetailsComponent } from "./componets/package-details/package-details.component";
import { AllergenSearchComponent } from "./componets/Patient-Allergy/allergen-search/allergen-search.component";
import { PatientAllergyAddComponent } from "./componets/Patient-Allergy/patient-allergy-add/patient-allergy-add.component";
import { PatientAllergyDetailsComponent } from "./componets/Patient-Allergy/patient-allergy-details.component";
import { PatientAllergyComponent } from "./componets/Patient-Allergy/patient-allergy.component";
import { ReactionSearchComponent } from "./componets/Patient-Allergy/reaction-search/reaction-search.component";
import { PatientOrderDetailsComponent } from "./componets/patient-order-details/patient-order-details.component";
import { AddVitalComponent } from "./componets/patient-vital-sign-recording-and-reviewing-detail/add-vital/add-vital.component";
import { PatientVitalSignRecordingAndReviewingDetailComponent } from "./componets/patient-vital-sign-recording-and-reviewing-detail/patient-vital-sign-recording-and-reviewing-detail.component";
import { PatientVitalSignRecordingsComponent } from "./componets/patient-vital-sign-recording-and-reviewing-detail/patient-vital-sign-recordings.component";
import { ConsumableOrderComponent } from "./componets/patientorder/consumable-order/consumable-order.component";
import { FreeTextSigDetailsComponent } from "./componets/patientorder/free-text-sig-details/free-text-sig-details.component";
import { LabOrdersComponent } from "./componets/patientorder/lab-orders/lab-orders.component";
import { MedicationOrdersComponent } from "./componets/patientorder/medication-orders/medication-orders.component";
import { OrderItemDetailComponent } from "./componets/patientorder/order-item-detail/order-item-detail.component";
import { OrderviewmasterComponent } from "./componets/patientorder/orderviewmaster/orderviewmaster.component";
import { PatientOrderHistoryTableComponent } from "./componets/patientorder/patient-order-history/patient-order-history-table/patient-order-history-table.component";
import { PatientOrderHistoryComponent } from "./componets/patientorder/patient-order-history/patient-order-history.component";
import { PatientOrderPrintComponent } from "./componets/patientorder/patient-order-print/patient-order-print.component";
import { PatientPreviousOrderListComponent } from "./componets/patientorder/patient-previous-order-list/patient-previous-order-list.component";
import { PatientorderComponent } from "./componets/patientorder/patientorder.component";
import { PatientorderdetailsComponent } from "./componets/patientorder/patientorderdetails/patientorderdetails.component";
import { PreviousPatientOrdersComponent } from "./componets/patientorder/previous-patient-orders/previous-patient-orders.component";
import { QuickorderComponent } from "./componets/patientorder/quickorder/quickorder.component";
import { RadiologyOrdersComponent } from "./componets/patientorder/radiology-orders/radiology-orders.component";
import { SearchFilterDetailsComponent } from "./componets/patientorder/search-filter-details/search-filter-details.component";
import { TaperingDetailsComponent } from "./componets/patientorder/tapering-details/tapering-details.component";
import { ProblemsearchComponent } from "./componets/problemsearch/problemsearch.component";
import { QuestionTemplateComponent } from "./componets/question-template/question-template.component";
import { QuestiontemplateDetailComponent } from "./componets/question-template/questiontemplate-detail.component";
import { QusetiontemplateListComponent } from "./componets/question-template/qusetiontemplate-list.component";
import { QuestionmasterDetailComponent } from "./componets/questionmaster/questionmaster-detail.component";
import { QuestionmasterComponent } from "./componets/questionmaster/questionmaster.component";
import { ReactionmasterComponent } from "./componets/reactionmaster/reactionmaster.component";
import { ReactionmasterdetailComponent } from "./componets/reactionmaster/reactionmasterdetail.component";
import { ReasonofexamdcpmasterDetailComponent } from "./componets/reasonofexamdcpmaster/reasonofexamdcpmaster-detail.component";
import { ReasonofexamdcpmasterComponent } from "./componets/reasonofexamdcpmaster/reasonofexamdcpmaster.component";
import { ReferenceRangeDetailComponent } from "./componets/reference-range-detail/reference-range-detail.component";
import { SentenceBuilderDetailComponent } from "./componets/sentence-builder-detail/sentence-builder-detail.component";
import { SentenceBuildersComponent } from "./componets/sentence-builder-detail/sentence-builders.component";
import { SentenseToAppearChildComponent } from "./componets/sentence-builder-detail/sentense-to-appear-child/sentense-to-appear-child.component";
import { SentenseToAppearComponent } from "./componets/sentence-builder-detail/sentense-to-appear/sentense-to-appear.component";
import { SeverityDetailComponent } from "./componets/severity/severity-detail.component";
import { SeverityComponent } from "./componets/severity/severity.component";
import { SoapnotestamplateComponent } from "./componets/soapnotestamplate/soapnotestamplate.component";
import { SoapnotestamplatedetailsComponent } from "./componets/soapnotestamplate/soapnotestamplatedetails.component";
import { TamplatesectionblockdetailComponent } from "./componets/tamplatesection-blockdetail/tamplatesectionblockdetail.component";
import { TempaletsectionComponent } from "./componets/tempaletsection/tempaletsection.component";
import { TempaletsectiondetailComponent } from "./componets/tempaletsection/tempaletsectiondetail.component";
import { VitalMasterDetailComponent } from "./componets/vital-master-detail/vital-master-detail.component";
import { VitalMastersComponent } from "./componets/vital-master-detail/vital-masters.component";
import { VitalSignChartConfigurationDetailComponent } from "./componets/vital-sign-chart-configuration-master/vital-sign-chart-configuration-detail.component";
import { VitalSignChartConfigurationMasterComponent } from "./componets/vital-sign-chart-configuration-master/vital-sign-chart-configuration-master.component";
import { VitalSignChartSectionDetailComponent } from "./componets/vital-sign-chart-section/vital-sign-chart-section-detail.component";
import { VitalSignChartSectionComponent } from "./componets/vital-sign-chart-section/vital-sign-chart-section.component";
import { CpoeServiceAppRoutingModule } from "./cpoe-service-app-routing.module";
import { AddmediacationsServices } from "./services/addmediacations-service";
import { AllergenService } from "./services/allergen-service";
import { AllegrycategoryServices } from "./services/allergycategory-service";
import { AnalysisPlanService } from "./services/analysis-plan-service";
import { AnatomictypemasterService } from "./services/anatomictypemaster-service";
import { AppointmentCategoryMasterService } from "./services/appointment-category-master-service";
//import { AppointmentDetailService } from 'patient-service-app';
import { AppointmentDetailService } from "./services/appointment-detail-service";
import { AppointmentSlotTypeService } from "./services/appointment-slot-type-service";
import { BiopsytypemasterService } from "./services/biopsytypemaster-service";
import { ChiefComplaintsService } from "./services/chief-complaints-service";
import { ClinicService } from "./services/clinic-service";
import { DiagnosisDetailService } from "./services/diagnosis-detail-service";
import { DiagnosisService } from "./services/Diagnosis-service";
import { DiagnosisStageService } from "./services/diagnosis-stage-service";
import { DiagnosisproblemrecordingService } from "./services/diagnosisproblemrecording-service";
import { DirectionmasterService } from "./services/directionmaster-service";
import { DoctorfavouriteService } from "./services/doctorfavourite-service";
import { DropfactormasterService } from "./services/dropfactormaster-service";
import { DurationmasterService } from "./services/durationmaster-service";
import { DwbLandingScreenService } from "./services/dwb-landing-screen-service";
import { FollowUpService } from "./services/follow-up-service";
import { FrequencymasterService } from "./services/frequencymaster-service";
import { NotesQuestionnaireService } from "./services/notes-questionnaire-service";
import { PatientAllergyService } from "./services/patient-allergy-service";
import { PatientConsultationSoapNotesService } from "./services/patient-consultation-soap-notes-service";
import { PatientVitalSignRecordingAndReviewingService } from "./services/patient-vital-sign-recording-and-reviewing-service";
import { PatientorderService } from "./services/patientorder-service";
import { ProblemDetailService } from "./services/problem-detail-service";
import { QuestionmasterService } from "./services/questionmaster-service";
import { QuestiontemplateformService } from "./services/questiontemplateform-service";
import { ReactionmasterService } from "./services/reactionmaster-service";
import { ReasonofexamdcpmasterService } from "./services/reasonofexamdcpmaster-service";
import { ResourceCalendarService } from "./services/resource-calendar-service";
import { ReviewSystemService } from "./services/review-system-service";
import { SentenceBuilderService } from "./services/sentence-builder-service";
import { SeverityService } from "./services/severity.service";
import { SharedService } from "./services/shared.service";
import { SoapNotesHistroyService } from "./services/soap-notes-histroy-service";
import { SoapnotechiefcomplaintsService } from "./services/soapnotechiefcomplaints.service";
import { SummaryReportComponent } from "./componets/summary-report/summary-report.component";
import { DynemicPortletComponent } from "./componets/dwb-landing-screen/portlets/dynemic-portlet/dynemic-portlet.component";
import { SignAndForwardDetailsComponent } from "./componets/dwb-landing-screen/sign-and-forward-details/sign-and-forward-details.component";
import { SignAndForwardDetailsService } from "./services/sign-and-forward-details-service";
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
} from "@angular/material/core";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { AppointmentCategorysComponent } from "./componets/appointment/appointment-categorys/appointment-categorys.component";
import { AppointmentCategorysDetailComponent } from "./componets/appointment/appointment-categorys/appointment-categorys-detail.component";
import { AppointmentSlotTypeDetailComponent } from "./componets/appointment/appointment-slot-type/appointment-slot-type-detail.component";
import { AppointmentSlotTypeComponent } from "./componets/appointment/appointment-slot-type/appointment-slot-type.component";
import { AppointmentdetailComponent } from "./componets/appointment/appointmentdetail/appointmentdetail.component";
import { ClinicDetailComponent } from "./componets/appointment/clinic/clinic-detail.component";
import { ClinicComponent } from "./componets/appointment/clinic/clinic.component";
import { PreviousAppointmentsComponent } from "./componets/appointment/previous-appointments/previous-appointments.component";
import { ReferralDetailsComponent } from "./componets/appointment/referral-details/referral-details.component";
import { AvailabilityDetailsComponent } from "./componets/appointment/resource-calendar/availability-details/availability-details.component";
import { NonAvailabilityDetailsComponent } from "./componets/appointment/resource-calendar/non-availability-details/non-availability-details.component";
import { ResourceCalendarDetailComponent } from "./componets/appointment/resource-calendar/resource-calendar-detail.component";
import { ResourceCalendarComponent } from "./componets/appointment/resource-calendar/resource-calendar.component";
import { AppointmentCalendarComponent } from "./componets/appointment/appointment-calendar/appointment-calendar.component";
import { AppointmentOutPatientDetailComponent } from "./componets/appointment/appointment-out-patient/appointment-out-patient-detail.component";
import { AppointmentListComponent } from "./componets/appointment/appointment-list/appointment-list.component";
import { LabReportComponent } from "./componets/dwb-landing-screen/portlets/lab-report/lab-report.component";
import { LabReportDetailsComponent } from "./componets/dwb-landing-screen/portlets/lab-report/lab-report-details.component";
import { LabReportService } from "./services/lab-report-service";
import { ChiefcomplaintComponent } from "./componets/dwb-landing-screen/portlets/chiefcomplaint/chiefcomplaint.component";
import { SoapNoteListComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/soap-note-list/soap-note-list.component";
import { ReportOverviewComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/soap-note-list/report-overview/report-overview.component";
import { BayManagementComponent } from "./componets/bay-management/bay-management.component";
import { BayManagementService } from "./services/bay-management-service";
import { AddMediacationsComponent } from "./componets/add-mediacations/add-mediacations.component";
import { VisitHistoryComponent } from "./componets/dwb-landing-screen/visit-history/visit-history.component";
import { SoapnotestamplateService } from "./services/soapnotestamplate-service";
import { SubjectiveObjectiveService } from "./services/subjective-objective-service";
import { TemplatesectionService } from "./services/templatesection-service";
import { VitalMasterService } from "./services/vital-master-service";
import { VitalConfigurationService } from "./services/vital-configuration-service";
import { VitalDailyDataService } from "./services/vital-daily-data-service";
import { VitalSignChartConfigurationService } from "./services/vital-sign-chart-configuration-service";
import { VitalSignChartSectionService } from "./services/vital-sign-chart-section-service.service";
import { MomentUtcDateAdapter } from "./utilities/moment-utc-date-adapter";
import { MedicationtamplateService } from "./services/medicationtamplate-service";
import { PrescriptionDetailComponent } from "./componets/prescription-detail/prescription-detail.component";
import {
  ipdServiceAppModule,
  BedclassService,
  BedtransferService,
} from "ipdservice-app";
import { QueueManagementAppModule, QueueTokenService } from "queue-management-app";
import { OrderTemplateComponent } from "./componets/patientorder/order-template/order-template.component";
import { PortlateDetailsComponent } from "./componets/portlate-details/portlate-details.component";
import { MedicineOrderTemplateComponent } from "./componets/patientorder/medicine-order-template/medicine-order-template.component";
import { NursingWorkBenchComponent } from "./componets/nursing-work-bench/nursing-work-bench.component";
import { NursingActivitiesComponent } from "./componets/nursing-work-bench/nursing-activities/nursing-activities.component";
import { NurseInfoComponent } from "./componets/nurse-info/nurse-info.component";
import { AddAdviceComponent } from "./componets/add-advice/add-advice.component";
import { RefractioncorrectionComponent } from "./componets/dwb-landing-screen/portlets/refractioncorrection/refractioncorrection.component";
import { AddRefractionCorrectionComponent } from "./componets/dwb-landing-screen/portlets/refractioncorrection/add-refraction-correction/add-refraction-correction.component";
import { RefractionCorrectionService } from "./services/refraction-correction-service";
import { ReportService } from "./services/report-service";
import { LoadTemplateComponent } from "./componets/dwb-landing-screen/load-template/load-template.component";
import { LoadPreviousvVsitDataComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/load-previousv-vsit-data/load-previousv-vsit-data.component";
import { PatientPreviousPrescriptionComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/patient-previous-prescription/patient-previous-prescription.component";
import { LabResultViewerComponent } from "./componets/lab-result-viewer/lab-result-viewer.component";
import { LabResultViewerInvestigationComponent } from "./componets/lab-result-viewer-investigation/lab-result-viewer-investigation.component";
import { WardManagementComponent } from "./componets/ward-management/ward-management.component";
import { DrawingPadComponent } from "./componets/dwb-landing-screen/portlets/drawing-pad/drawing-pad.component";
import { CanvasWhiteboardModule } from "ng2-canvas-whiteboard";
import { MaximizeDirective } from "./services/maximize.directive";
import { WebCameraComponent } from "./componets/dwb-landing-screen/portlets/web-camera/web-camera.component";
import { CameraCaptureComponent } from "./componets/dwb-landing-screen/portlets/camera-capture/camera-capture.component";
import { WebcamModule } from "ngx-webcam";
import { PatientImagesService } from "./services/patientImages-service";
import { DynemicPortletViewComponent } from "./componets/dwb-landing-screen/portlets/dynemic-portlet/dynemic-portlet-view/dynemic-portlet-view.component";
import { AppointmentSlotDetailComponent } from "./componets/appointment/appointmentdetail/appointment-slot-detail/appointment-slot-detail.component";
import { JwBootstrapSwitchNg2Module } from "jw-bootstrap-switch-ng2";
import { NgxSpinnerModule } from "ngx-spinner";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { DynemicTableComponent } from "./componets/dwb-landing-screen/Dynemic-table/dynemic-table/dynemic-table.component";
import { DynemicTableDetailComponent } from "./componets/dwb-landing-screen/Dynemic-table/dynemic-table-detail/dynemic-table-detail.component";
import { IpdPrintSettingComponent } from "./componets/dwb-landing-screen/patient-consultation-soap-notes-entry/ipd-print-setting/ipd-print-setting.component";
import { PatientCpoeComponent } from "./componets/patient-cpoe/patient-cpoe.component";
import { DynamicPortletViewModalComponent } from "./componets/dwb-landing-screen/portlets/dynemic-portlet/dynamic-portlet-view-modal/dynamic-portlet-view-modal.component";
import { CommonUsedAppModule } from "common-module-service-app";
import { VitalDetailDataComponent } from './componets/vital-detail-data/vital-detail-data.component';
import { VitalConfigurationDetailsComponent } from './componets/vital-configuration-details/vital-configuration-details.component';
import { VitalConfigurationComponent } from './componets/vital-configuration/vital-configuration.component';
import { VitalGraphDetailsComponent } from './componets/vital-graph-details/vital-graph-details.component';
import { FollowupPatientListComponent } from './componets/appointment/followup-patient-list/followup-patient-list.component';
import { CpoeMedicationorderComponent } from './componets/cpoe-medicationorder/cpoe-medicationorder.component';
@NgModule({
  declarations: [
    EntryComponent,
    ReasonofexamdcpmasterDetailComponent,
    ReasonofexamdcpmasterComponent,
    DropfactormasterComponent,
    DropfactormasterDetailComponent,
    FrequencymasterComponent,
    FrequencymasterDetailComponent,
    DirectionmasterComponent,
    DirectionmasterDetailComponent,
    BiopsytypemasterComponent,
    BiopsytypemasterDetailComponent,
    DurationmasterComponent,
    DurationmasterDetailComponent,
    AnatomictypemasterComponent,
    AnatomictypemasterDetailComponent,
    PatientorderComponent,
    OrderviewmasterComponent,
    PatientorderdetailsComponent,
    MedicationOrdersComponent,
    LabOrdersComponent,
    RadiologyOrdersComponent,
    TaperingDetailsComponent,
    FreeTextSigDetailsComponent,
    SearchFilterDetailsComponent,
    QuestionTemplateComponent,
    QuestiontemplateDetailComponent,
    QusetiontemplateListComponent,
    QuestionmasterComponent,
    QuestionmasterDetailComponent,
    QuestionTemplateComponent,
    QuestiontemplateDetailComponent,
    QusetiontemplateListComponent,
    QuestionmasterComponent,
    QuestionmasterDetailComponent,
    PatientOrderHistoryComponent,
    QuickorderComponent,
    ConsumableOrderComponent,
    PreviousPatientOrdersComponent,
    PatientPreviousOrderListComponent,
    AppointmentCategorysComponent,
    AppointmentCategorysDetailComponent,
    AppointmentSlotTypeComponent,
    AppointmentSlotTypeDetailComponent,
    AppointmentCalendarComponent,
    AppointmentOutPatientDetailComponent,
    AppointmentdetailComponent,
    AppointmentListComponent,
    ResourceCalendarComponent,
    ResourceCalendarDetailComponent,
    AvailabilityDetailsComponent,
    NonAvailabilityDetailsComponent,
    ClinicComponent,
    ClinicDetailComponent,
    PatienteligibilitydetailComponent,
    ReferralDetailsComponent,
    PackageDetailsComponent,
    PreviousAppointmentsComponent,
    OtherDetailsComponent,
    AllegrycategoryDetailComponent,
    AllegryCategoryComponent,
    DiagnosisComponent,
    DiagnosisDetailComponent,
    AllergenmasterComponent,
    AllergenmasterDetailComponent,
    PatientOrderPrintComponent,
    PatientOrderHistoryTableComponent,
    PatientOrderDetailsComponent,
    VitalSignChartConfigurationMasterComponent,
    VitalSignChartConfigurationDetailComponent,
    ChartParameterDetailComponent,
    VitalMasterDetailComponent,
    VitalMastersComponent,
    ReferenceRangeDetailComponent,
    ListOfValuesComponent,
    ReactionmasterComponent,
    ReactionmasterdetailComponent,
    DiagnosisStageComponent,
    DiagnosisStageDetailComponent,
    VitalSignChartSectionComponent,
    VitalSignChartSectionDetailComponent,
    SeverityComponent,
    SeverityDetailComponent,
    ChiefComplaintsComponent,
    ChiefComplaintsDetailComponent,
    TempaletsectionComponent,
    TempaletsectiondetailComponent,
    DiagnosisDataComponent,
    DiagnosisTreeViewComponent,
    SoapnotestamplatedetailsComponent,
    SoapnotestamplateComponent,
    DiagnosisTreeViewComponent,
    DwbLandingScreenComponent,
    DwbActivitiesComponent,
    ReviewOfSystemsComponent,
    PatientConsultationSoapNotesEntryComponent,
    PatientChiefComplaintsComponent,
    ObjectivePhysicalExamininationComponent,
    TamplatesectionblockdetailComponent,
    NotesQuestionnaireComponent,
    NotesQuestionnaireDetailComponent,
    ResponseAnswerDetailComponent,
    DiagnosisTreeViewComponent,
    SentenceBuilderDetailComponent,
    SentenceBuildersComponent,
    SentenseToAppearComponent,
    SentenseToAppearChildComponent,
    ChildResponseComponent,
    DiagnosissearchComponent,
    DiagnosisproblemrecordingComponent,
    DiagnosisDetailRecordingComponent,
    PatientAllergyDetailsComponent,
    PatientAllergyComponent,
    ChildResponseComponent,
    DiagnosissearchComponent,
    SoapNotesActivityComponent,
    DocumentsComponent,
    IllnessHistoryComponent,
    DiagnosesOrProblemListComponent,
    DiagnosesOrProblemListDetailTableComponent,
    AllergiesComponent,
    ProblemDetailRecordingComponent,
    MedicationsComponent,
    AssesmentPlanComponent,
    PatientVitalSignRecordingAndReviewingDetailComponent,
    PatientVitalSignRecordingsComponent,
    DiagnosisDetailRecordingTableComponent,
    ProblemDetailRecordingTableComponent,
    ReactionSearchComponent,
    AllergenSearchComponent,
    VitalRecordingComponent,
    PatientAllergyAddComponent,
    AddVitalComponent,
    ChartParameterDetailTableComponent,
    DoctorInfoComponent,
    DWBHistoriesComponent,
    VitalSignsComponent,
    AddReviewOfSystemComponent,
    AddAssesmentPlanComponent,
    AddDocumentsComponent,
    DiagnosisOrProblemHistoryComponent,
    ProblemListComponent,
    AddProblemComponent,
    AssesmentListComponent,
    ReviewOfSystemSearchComponent,
    ObjectiveSearchComponent,
    AddObjectiveComponent,
    IllnessHistorySearchComponent,
    AddIllnessHistoryComponent,
    AddAllergiesComponent,
    ChiefComplaintsHistoryComponent,
    ChiefComplaintsListComponent,
    AddDocumentsComponent,
    OrderItemDetailComponent,
    HistoriesListComponent,
    LabResultsComponent,
    OtherOrdersComponent,
    ProblemsearchComponent,
    SoapNoteChiefComplaintsListComponent,
    SummaryReportComponent,
    DynemicPortletComponent,
    SignAndForwardDetailsComponent,
    LabReportComponent,
    LabReportDetailsComponent,
    ChiefcomplaintComponent,
    SoapNoteListComponent,
    ReportOverviewComponent,
    BayManagementComponent,
    AddMediacationsComponent,
    VisitHistoryComponent,
    FollowUpComponent,
    PrescriptionDetailComponent,
    OrderTemplateComponent,
    PortlateDetailsComponent,
    MedicineOrderTemplateComponent,
    NursingWorkBenchComponent,
    NursingActivitiesComponent,
    NurseInfoComponent,
    AddAdviceComponent,
    RefractioncorrectionComponent,
    AddRefractionCorrectionComponent,
    LoadTemplateComponent,
    LoadPreviousvVsitDataComponent,
    PatientPreviousPrescriptionComponent,
    LabResultViewerComponent,
    LabResultViewerInvestigationComponent,
    WardManagementComponent,
    DrawingPadComponent,
    MaximizeDirective,
    WebCameraComponent,
    CameraCaptureComponent,
    DynemicPortletViewComponent,
    AppointmentSlotDetailComponent,
    DynemicTableComponent,
    DynemicTableDetailComponent,
    IpdPrintSettingComponent,
    PatientCpoeComponent,
    DynamicPortletViewModalComponent,
    VitalDetailDataComponent,
    VitalConfigurationDetailsComponent,
    VitalConfigurationComponent,
    VitalGraphDetailsComponent,
    FollowupPatientListComponent,
    CpoeMedicationorderComponent,
  ],
  imports: [
    CommonModule,
    CpoeServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    AngularEditorModule,
    NgSelectModule,
    AngularEditorModule,
    NgxDocViewerModule,
    TextMaskModule,
    PckApiModule.forChild(),
    CommonUsedAppModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    PatientServiceAppModule.forChild(),
    PckCalendarviewAppModule.forChild(),
    AccountingBillingServiceAppModule.forChild(),
    ipdServiceAppModule.forChild(),
    QueueManagementAppModule.forChild(),
    SlickCarouselModule,
    NgbModule,
    CommonServiceAppModule.forChild(),
    FontAwesomeModule,
    CanvasWhiteboardModule,
    WebcamModule,
    JwBootstrapSwitchNg2Module,
    NgxSpinnerModule,
    NgxChartsModule,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  exports: [
    AppointmentCalendarComponent,
    AppointmentListComponent,
    AppointmentOutPatientDetailComponent,
    BayManagementComponent,
    PatientOrderPrintComponent,
    SummaryReportComponent,
    MaximizeDirective,
    AppointmentdetailComponent,
    PatienteligibilitydetailComponent,
    ReferralDetailsComponent,
    OtherDetailsComponent,
    PreviousAppointmentsComponent,
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: "en-GB" },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
    { provide: DateAdapter, useClass: MomentUtcDateAdapter },
    DropfactormasterService,
    ReasonofexamdcpmasterService,
    FrequencymasterService,
    DirectionmasterService,
    BiopsytypemasterService,
    DurationmasterService,
    AnatomictypemasterService,
    PatientorderService,
    QuestionmasterService,
    QuestiontemplateformService,
    QuestiontemplateformService,
    QuestionmasterService,
    PatientregistrationService,
    QuestionmasterService,
    DoctorfavouriteService,
    //PatientregistrationService
    AppointmentDetailService,
    AppointmentSlotTypeService,
    AppointmentCategoryMasterService,
    ResourceCalendarService,
    ClinicService,
    AllegrycategoryServices,
    DiagnosisService,
    AllergenService,
    SharedService,
    VitalSignChartConfigurationService,
    VitalMasterService,
    VitalConfigurationService,
    VitalDailyDataService,
    DiagnosisStageService,
    VitalSignChartSectionService,
    SharedService,
    ReactionmasterService,
    SeverityService,
    ChiefComplaintsService,
    TemplatesectionService,
    SentenceBuilderService,
    DwbLandingScreenService,
    SoapnotestamplateService,
    NotesQuestionnaireService,
    PatientConsultationSoapNotesService,
    PatientVitalSignRecordingAndReviewingService,
    DiagnosisproblemrecordingService,
    PatientAllergyService,
    DiagnosisDetailService,
    ProblemDetailService,
    AnalysisPlanService,
    ReviewSystemService,
    SoapNotesHistroyService,
    SubjectiveObjectiveService,
    SoapnotechiefcomplaintsService,
    SignAndForwardDetailsService,
    LabReportService,
    BayManagementService,
    AddmediacationsServices,
    FollowUpService,
    MedicationtamplateService,
    RefractionCorrectionService,
    BedclassService,
    BedtransferService,
    PatientImagesService,
    ReportService,
    QueueTokenService,
  ],
})
export class CpoeServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: CpoeServiceAppModule) {
    if (parentModule) console.log("CPOEServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<CpoeServiceAppModule> {
    return {
      ngModule: CpoeServiceAppModule,
      providers: [
        DropfactormasterService,
        ReasonofexamdcpmasterService,
        FrequencymasterService,
        DirectionmasterService,
        BiopsytypemasterService,
        DurationmasterService,
        AnatomictypemasterService,
        PatientorderService,
        QuestiontemplateformService,
        QuestionmasterService,
        QuestiontemplateformService,
        PatientregistrationService,
        DoctorfavouriteService,
        //PatientregistrationService
        AppointmentCategoryMasterService,
        AppointmentSlotTypeService,
        ResourceCalendarService,
        AppointmentDetailService,
        AppointmentCategoryMasterService,
        AppointmentSlotTypeService,
        AppointmentDetailService,
        AllegrycategoryServices,
        DiagnosisService,
        AllergenService,
        SharedService,
        VitalSignChartConfigurationService,
        VitalMasterService,
        VitalConfigurationService,
        DiagnosisStageService,
        VitalSignChartSectionService,
        SharedService,
        ReactionmasterService,
        SeverityService,
        ChiefComplaintsService,
        TemplatesectionService,
        SentenceBuilderService,
        DwbLandingScreenService,
        SoapnotestamplateService,
        NotesQuestionnaireService,
        PatientConsultationSoapNotesService,
        PatientVitalSignRecordingAndReviewingService,
        DiagnosisproblemrecordingService,
        PatientAllergyService,
        DiagnosisDetailService,
        ProblemDetailService,
        AnalysisPlanService,
        ReviewSystemService,
        SoapNotesHistroyService,
        SubjectiveObjectiveService,
        SignAndForwardDetailsService,
        LabReportService,
        SoapnotechiefcomplaintsService,
        BayManagementService,
        AddmediacationsServices,
        FollowUpService,
        MedicationtamplateService,
        RefractionCorrectionService,
        BedclassService,
        BedtransferService,
        PatientImagesService,
      ],
    };
  }
  static forChild(): ModuleWithProviders<CpoeServiceAppModule> {
    return {
      ngModule: CpoeServiceAppModule,
      providers: [ResourceCalendarService],
    };
  }
}
