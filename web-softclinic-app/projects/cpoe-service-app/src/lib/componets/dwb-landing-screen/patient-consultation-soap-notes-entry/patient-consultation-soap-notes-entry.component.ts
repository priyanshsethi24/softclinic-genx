import { DatePipe, Location } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  Input,
  Renderer2,
  TemplateRef,
  AfterViewInit,
  SimpleChanges,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { JwtHelperService } from "@auth0/angular-jwt";
import {
  NgbModal,
  NgbModalOptions,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { InvoiceMaster } from "accounting-billing-service-app";
import jwt_decode from "jwt-decode";
import momentImported from "moment";
import { PerfectScrollbarComponent } from "ngx-perfect-scrollbar";
import {
  FileManagerComponent,
  PatientinfoSearchComponent,
} from "patient-service-app";
import { RejectedResponse } from "pck-api";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  InvoicePayment,
  MatSelectComponent,
  OrderdetailModel,
  OrdermasterModel,
  QrCodeViewerModel,
  ResourceTranslationService,
} from "pck-general-components";
import { ColumnComponent } from "pck-general-components/lib/components/mat-table/column.component";
import { AnalysisPlanModel } from "../../../models/analysis-plan-model";
import {
  ColumnComponentCpoeModel,
  CustomePortletName,
  PortletNameModel,
  SoapNotesCommonModel,
  SummaryReportModel,
  VisitHistoryModel,
} from "../../../models/column-component-cpoe-model";
import { DefaultTemplateModel } from "../../../models/Default-tamplate-model";
import { DiagnosisdetailModel } from "../../../models/diagnosisdetail-model";
import { FollowUpModel } from "../../../models/follow-up-model";
import { LabReportModel } from "../../../models/lab-report-model";
import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import { CommonDropdownWithCodeModel } from "../../../models/ordermaster-model";
import { PatientAllergyModel } from "../../../models/patient-allergy-model";
import {
  allergyReport,
  DynemicModel,
  LoadTemplateModel,
  PatientConsultationSoapNotesModel,
} from "../../../models/patient-consultation-soap-notes-model";
import {
  PatientVitalSignRecordingAndReviewingModel,
  VitalReportData,
  VitalSignRecordingModel,
} from "../../../models/patient-vital-sign-recording-and-reviewing-model";
import { ReviewSystemModel } from "../../../models/review-system-model";
import { SoapNotesHistroyModel } from "../../../models/soap-notes-histroy-model";
import { SubjectiveObjectiveModel } from "../../../models/subjective-objective-model";
import { TamplateSectionBlockDetailsModel } from "../../../models/tamplate-section-block-details-model";
import { VitalSignChartConfigurationGroupModel } from "../../../models/vital-sign-chart-configuration-model";
import { AllergenService } from "../../../services/allergen-service";
import { AnalysisPlanService } from "../../../services/analysis-plan-service";
import { AppointmentdetailModel } from "../../../models/appointmentdetail-model";
import { ChiefComplaintsService } from "../../../services/chief-complaints-service";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { FollowUpService } from "../../../services/follow-up-service";
import { LabReportService } from "../../../services/lab-report-service";
import { NotesQuestionnaireService } from "../../../services/notes-questionnaire-service";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";
import { PatientVitalSignRecordingAndReviewingService } from "../../../services/patient-vital-sign-recording-and-reviewing-service";
import { ReactionmasterService } from "../../../services/reactionmaster-service";
import { ReviewSystemService } from "../../../services/review-system-service";
import { SeverityService } from "../../../services/severity.service";
import { SharedService } from "../../../services/shared.service";
import { SoapNotesHistroyService } from "../../../services/soap-notes-histroy-service";
import { SoapnotestamplateService } from "../../../services/soapnotestamplate-service";
import { SubjectiveObjectiveService } from "../../../services/subjective-objective-service";
import { TemplatesectionService } from "../../../services/templatesection-service";
import { OrderItemDetailComponent } from "../../patientorder/order-item-detail/order-item-detail.component";
import { SummaryReportComponent } from "../../summary-report/summary-report.component";
import { AddAllergiesComponent } from "../portlets/allergies/add-allergies/add-allergies.component";
import { AssesmentPlanComponent } from "../portlets/assesment-plan/assesment-plan.component";
import { DWBHistoriesComponent } from "../portlets/dwb-histories/dwb-histories.component";
import { DynemicPortletComponent } from "../portlets/dynemic-portlet/dynemic-portlet.component";
import { FollowUpComponent } from "../portlets/follow-up/follow-up.component";
import { LabReportDetailsComponent } from "../portlets/lab-report/lab-report-details.component";
import { ObjectiveSearchComponent } from "../portlets/objective-physical-examinination/objective-search/objective-search.component";
import { PatientChiefComplaintsComponent } from "../portlets/patient-chief-complaints/patient-chief-complaints.component";
import { AddProblemComponent } from "../portlets/problem-list/add-problem/add-problem.component";
import { ReviewOfSystemSearchComponent } from "../portlets/review-of-systems/review-of-system-search/review-of-system-search.component";
import { VitalSignsComponent } from "../portlets/vital-recording/vital-signs/vital-signs.component";
import { ChiefcomplaintComponent } from "./../portlets/chiefcomplaint/chiefcomplaint.component";
import { SearchenginedataModel } from "../../../models/searchenginedata-model";
import {
  PatientregistrationModel,
  PatientcontactdetailsModel,
  PatregiModel,
} from "patient-service-app";
import { SoapNoteChiefComplaintsModel } from "../../../models/soapnotechiefcomplaints-model";
import { DomSanitizer, SafeHtml, SafeResourceUrl } from "@angular/platform-browser";
import { AddRefractionCorrectionComponent } from "../portlets/refractioncorrection/add-refraction-correction/add-refraction-correction.component";
import { RefractioncorrectionComponent } from "../portlets/refractioncorrection/refractioncorrection.component";
// import { DrawingPadComponent } from '../portlets/drawing-pad/drawing-pad.component';
import { SentenceBuilderService } from "../../../services/sentence-builder-service";
import { faFlask, faPrint } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DiagnosisDetailRecordingComponent } from "../../diagnosisproblemrecording/diagnosis-detail-recording/diagnosis-detail-recording.component";
import { BillingDetailComponent } from "accounting-billing-service-app";
import { WebCameraComponent } from "../portlets/web-camera/web-camera.component";
import { CaptureImages } from "../../../models/capture-model";
import { PatientImagesService } from "../../../services/patientImages-service";
import { SignAndForwardDetailsService } from "../../../services/sign-and-forward-details-service";
import { PatientorderService } from "../../../services/patientorder-service";
import { style } from '@angular/animations';

const moment = momentImported;

@Component({
  selector: "cpoe-patient-consultation-soap-notes-entry",
  templateUrl: "./patient-consultation-soap-notes-entry.component.html",
  styleUrls: ["./patient-consultation-soap-notes-entry.component.scss"],
})
export class PatientConsultationSoapNotesEntryComponent
  implements OnInit, AfterViewInit {
  faPrint = faPrint;
  faFlask = faFlask;

  /** Lab requisition print (report viewer) — same URL flow as lab requisitions / CPOE lab orders */
  labRequisitionPrintUrl: string | null = null;
  showLabRequisitionPrintModal = false;
  @ViewChild("dynemicPortletComponent", { static: false })
  public dynemicPortletComponent: DynemicPortletComponent;
  @ViewChild("diagnosisDetailRecordingComponent", { static: false })
  public diagnosisDetailRecordingComponent: DiagnosisDetailRecordingComponent;

  @ViewChild("billingComponent", { static: false })
  public billingDetailComponent: BillingDetailComponent;

  @Output() appointmentData = new EventEmitter();
  @Output() getNextAppointmentData = new EventEmitter();
  @Output() headerData = new EventEmitter();
  @Output() dataSet = new EventEmitter();
  @Output() bindDynamicPortletData = new EventEmitter();
  // @Output() patientImages = new EventEmitter();
  dynamicData: boolean = false;
  printFlag: boolean = false;
  // billingDetailComponent: BillingDetailComponent;
  resdata: any = [];
  soapNotesCommon: SoapNotesCommonModel = new SoapNotesCommonModel();
  templateData: DefaultTemplateModel;
  isTemplateData: boolean = false;
  summaryTemplData: any = [];
  isViewMode: boolean;
  isPopupOpen: boolean = true;
  userId: string = this.commonmethod.getTokenValue("UserId");
  datafacilityId: string;
  private vitalSignsComponent: VitalSignsComponent;
  mainreportviewerComponentPath: string;
  modulename: string;
  qrcodeviewer: QrCodeViewerModel;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  hostUrl: string;
  searchenginejesondata: string;
  dosageDisplay: any;
  data: any;
  clearPortlet: any;
  allerigiessortData: any;
  templateGroup: CommonDropdownModel[] = [];
  @Input() NursingDashboar;
  NursingDashboarnavigation: any;
  isSignDisableForNursing: any;
  isDisable: boolean = false;
  AllHistoryData: any;
  OutpatientConfigurations: any;
  ShowGenericName: boolean;
  templateBindName: any;
  ChiefComplaintsJsonData: any;
  problemJsonData: any;
  diagnosisJsonData: any;
  analysisJsonData: any;
  medicationdetailsJsonData: any;
  patientConsultationSoapNotesSeqId: any;
  otherOrderItemDetailsJsonData: any;
  folderGroup: CommonDropdownModel[] = [];
  SoapNoteTypeData: CommonDropdownModel[] = [];
  medicationorOrderDetails: any;
  otherPort: boolean = false;
  soapNoteAllData: any;
  allTemplateData: any;
  questionsData: any;
  private count: number = 0;
  private id: string = "";
  private countTwo: number = 0;
  private idTwo: string = "";
  private countThree: number = 0;
  private idThree: string = "";
  public validDataCount: number = 0;
  soapNoteOutTemplates: any;
  soapNoteInTemplates: any;
  roundNoteTemplates: any;
  isSerialValue: any;
  isbasetamplatevalue: any;
  soapNoteType: string;
  serialized: boolean = false;
  isSeqDisable: boolean = false;
  isNewHid: boolean = true;
  isRoundNoteRefresh: boolean = true;
  roundNote: any;
  countMethod = 0;
  roundNotesNo: any[] = [];


  @ViewChild("vitalSignsComponent") set vitalSignscontent(
    content: VitalSignsComponent,
  ) {
    if (content && !this.vitalSignsComponent) {
      this.vitalSignsComponent = content;
    }
  }

  private reviewOfSystemSearchComponent: ReviewOfSystemSearchComponent;
  @ViewChild("reviewOfSystemSearchComponent") set reviewOfSystemSearchcontent(
    content: ReviewOfSystemSearchComponent,
  ) {
    if (content && !this.reviewOfSystemSearchComponent) {
      this.reviewOfSystemSearchComponent = content;
    }
  }

  private objectiveSearchComponent: ObjectiveSearchComponent;
  @ViewChild("objectiveSearchComponent") set objectiveSearchcontent(
    content: ObjectiveSearchComponent,
  ) {
    if (content && !this.objectiveSearchComponent) {
      this.objectiveSearchComponent = content;
    }
  }

  private assesmentPlanComponent: AssesmentPlanComponent;
  @ViewChild("assesmentPlanComponent") set assesmentPlancontent(
    content: AssesmentPlanComponent,
  ) {
    if (content && !this.assesmentPlanComponent) {
      this.assesmentPlanComponent = content;
    }
  }

  private fileManagerComponent: FileManagerComponent;
  @ViewChild("fileManagerComponent") set fileManagercontent(
    content: FileManagerComponent,
  ) {
    if (content && !this.fileManagerComponent) {
      this.fileManagerComponent = content;
    }
  }

  private addAllergiesComponent: AddAllergiesComponent;
  @ViewChild("addAllergiesComponent") set addAllergiescontent(
    content: AddAllergiesComponent,
  ) {
    if (content && !this.addAllergiesComponent) {
      this.addAllergiesComponent = content;
    }
  }

  private addProblemComponent: AddProblemComponent;
  @ViewChild("addProblemComponent") set addProblemcontent(
    content: AddProblemComponent,
  ) {
    if (content && !this.addProblemComponent) {
      this.addProblemComponent = content;
    }
  }

  private patientChiefComplaintsComponent: PatientChiefComplaintsComponent;
  @ViewChild("patientChiefComplaintsComponent")
  set patientChiefComplaintscontent(content: PatientChiefComplaintsComponent) {
    if (content && !this.patientChiefComplaintsComponent) {
      this.patientChiefComplaintsComponent = content;
    }
  }

  private dWBHistoriesComponent: DWBHistoriesComponent;
  @ViewChild("dWBHistoriesComponent") set dWBHistoriescontent(
    content: DWBHistoriesComponent,
  ) {
    if (content && !this.dWBHistoriesComponent) {
      this.dWBHistoriesComponent = content;
    }
  }

  private orderItemDetailComponent: OrderItemDetailComponent;
  @ViewChild("orderItemDetailComponent") set orderItemDetailcontent(
    content: OrderItemDetailComponent,
  ) {
    if (content && !this.orderItemDetailComponent) {
      this.orderItemDetailComponent = content;
    }
  }

  private labReportDetailsComponent: LabReportDetailsComponent;
  @ViewChild("labReportDetailsComponent") set labReportDetailscontent(
    content: LabReportDetailsComponent,
  ) {
    if (content && !this.labReportDetailsComponent) {
      this.labReportDetailsComponent = content;
    }
  }

  private followUpComponent: FollowUpComponent;
  @ViewChild("followUpComponent") set followUpcontent(
    content: FollowUpComponent,
  ) {
    if (content && !this.followUpComponent) {
      this.followUpComponent = content;
    }
  }

  @ViewChild("roundNoteContent", { static: true }) roundNoteContent: ElementRef;
  @ViewChild("noteNoContent", { static: true }) noteNoContent: ElementRef;

  // private drawingPadComponent: DrawingPadComponent;
  // @ViewChild('drawingPadComponent') set drawingPadcontent(content: DrawingPadComponent) {
  //   if(content && !this.drawingPadComponent) {
  //     this.drawingPadComponent = content;
  //   }
  // }

  // @ViewChild(DrawingPadComponent, { static: true }) drawing: DrawingPadComponent;
  @ViewChild("notesTemplatelist")
  public notesTemplatelistComponent: MatSelectComponent;
  @ViewChild("roundNoteNolist")
  public roundNotelistComponent: MatSelectComponent;
  @ViewChild("SummaryReportComponent")
  public SummaryReportComponent: SummaryReportComponent;
  @ViewChild("chiefComplanDataComponent")
  public chiefComplanDataComponent: ChiefcomplaintComponent;
  @ViewChild("patientInfoComponent")
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild("ddlSelectColumns") ddlSelectColumns;
  @ViewChild("pageheader", { static: true }) pageheader: ElementRef;
  @ViewChild("pagefooter", { static: true }) pagefooter: ElementRef;
  @ViewChild("reportheader", { static: true }) reportheader: ElementRef;
  @ViewChild("reportfooter", { static: true }) reportfooter: ElementRef;
  @ViewChild("printelement", { static: true }) printelement: ElementRef;
  @ViewChild("perfectScroll", { static: false })
  perfectScroll: PerfectScrollbarComponent;
  @ViewChild("perfectScroll", { static: false })
  perfectScrolltwo: PerfectScrollbarComponent;
  @ViewChild("ddlSelectSummaryColumns", { static: false })
  ddlSelectSummaryColumns;
  @ViewChild("vitalsignsreviewandrecording", { static: false })
  vitalsignsreviewandrecording: ElementRef;
  @ViewChild("chiefcomplaints", { static: false }) chiefcomplaints: ElementRef;
  @ViewChild("allergy", { static: false }) allergy: ElementRef;
  @ViewChild("histories", { static: false }) histories: ElementRef;
  @ViewChild("problems", { static: false }) problems: ElementRef;
  @ViewChild("diagnosisandproblemlistreviewandrecording", { static: false })
  diagnosisandproblemlistreviewandrecording: ElementRef;
  @ViewChild("labreport", { static: false }) labreport: ElementRef;
  @ViewChild("medications", { static: false }) medications: ElementRef;
  @ViewChild("otherOrders", { static: false }) otherOrders: ElementRef;
  @ViewChild("objectivephysicalexamination", { static: false })
  objectivephysicalexamination: ElementRef;
  @ViewChild("reviewofsystems", { static: false }) reviewofsystems: ElementRef;
  @ViewChild("assessmentandplan", { static: false })
  assessmentandplan: ElementRef;
  @ViewChild("uploadeddocuments", { static: false })
  uploadeddocuments: ElementRef;
  @ViewChild("followup", { static: false }) followup: ElementRef;
  // @ViewChild("drawingpad", { static: true }) drawingpad: ElementRef;
  @ViewChild("billing", { static: false }) billing: ElementRef;
  @ViewChild("displayInSeq") displayInSeq: ElementRef;
  @ViewChild("ModelOpen", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("printModalContent", { static: true })
  printModalContent: TemplateRef<any>;
  @ViewChild("labFileManagerViewModal", { static: true })
  labFileManagerViewModal: TemplateRef<any>;
  @ViewChild("radiologyReportViewModal", { static: true })
  radiologyReportViewModal: TemplateRef<any>;

  /** Same viewer pipeline as {@link FileManagerComponent#openLarge} / {@link FileManagerComponent#getViewerType}. */
  labFileViewBase64 = "";
  labFileViewType = "";
  labFileViewKey: string | null = null;
  radiologyReportModalHtml: SafeHtml | string = "";
  radiologyReportModalKey: string | null = null;
  /** Requisition id for the report shown in {@link #radiologyReportViewModal} (used by Print → legacy print window). */
  radiologyReportModalRequisitionId: string | null = null;
  @ViewChild("refractioncorrectionComponent")
  public refractioncorrectionComponent: RefractioncorrectionComponent;
  @ViewChild("refractioncorrection", { static: false })
  refractioncorrection: ElementRef;
  @ViewChild("webCameraComponent")
  public webCameraComponent: WebCameraComponent;
  @ViewChild("webcameraportlet", { static: false })
  webcameraportlet: ElementRef;

  private addRefractionCorrectionComponent: AddRefractionCorrectionComponent;
  @ViewChild("addRefractionCorrectionComponent")
  set addRefractionCorrectionContent(
    content: AddRefractionCorrectionComponent,
  ) {
    if (content && !this.addRefractionCorrectionComponent) {
      this.addRefractionCorrectionComponent = content;
    }
  }
  refractionData: any = [];
  captureData: any = [];

  portletSequenceMap: any = {};
  vitalReportData: VitalReportData[] = [];
  allerigiesReportDataToShow = [];
  soapNotesHistroyData: any = [];
  problemData: any = [];
  diagnosisReportData: DiagnosisdetailModel[] = [];
  medicationdetails: MedicationdetailsModel[] = [];
  LabReportData: any = [];
  otherOrderItemDetails: any = [];
  subjectiveObjectiveData: any = [];
  reviewSystemData: any = [];
  analysisPlanData: any = [];
  followUpData: any = [];
  billingData: any = [];
  documentReportData: any = [];
  questionAnsCnt: any = [];
  multipleAns: any[] = [];
  RoundNoteNoData: any[] = [];
  roundNoteNo: any;
  allergiesDataList: CommonDropdownModel[] = [];
  ReactionsDataList: CommonDropdownModel[] = [];
  SeveritiesDataList: CommonDropdownModel[] = [];
  allerigiesReportData: allergyReport[] = [];
  ReactionsReportData: any = [];
  SeveritiesReportData: any = [];
  diagnosiData: any = [];
  vitalDetail: any = [];
  appointmentListDataByPatient: any = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  ChiefComplaintsData: any = [];
  vitalSignParameterNameData: any = [];
  vitalSignParameterNameUOM: CommonDropdownModel[] = [];
  soapNoteTemplateList: any[] = [];
  itemDetail: PatientVitalSignRecordingAndReviewingModel[] = [];
  vitalSignRecordingDetails: VitalSignRecordingModel[];
  vitalSignChartDetailList: VitalSignRecordingModel[] = [];
  optionArray: Array<ButtonDropdownModel> = [];
  optionArrayBtn: Array<ButtonDropdownModel> = [];
  public selectedColumnItems: any[] = [];
  selectedColumnIds: ColumnComponent[] = [];
  public ConsumableList: CommonDropdownModel[];
  public otherServicesList: any[];
  public laboratoryList: CommonDropdownModel[];
  public medicationList: CommonDropdownModel[];
  public strengthUomData: CommonDropdownModel[];
  questionList: CommonDropdownModel[] = [];
  public allerigiesReportDataGrouped;
  stageTypeData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  appoinmentlist: CommonDropdownModel[] = [];
  patientlist: CommonDropdownModel[] = [];
  investigationData: CommonDropdownModel[] = [];
  uomData: CommonDropdownModel[] = [];
  DiagnosisOrProblemStatusData: CommonDropdownModel[] = [];
  SelectedTemplatelist = new Array<TamplateSectionBlockDetailsModel>();
  portletIds: any = [];
  portletIdsList: any = [];
  roundNotePortletIds: any = [];
  portletIdssequence: any = [];
  freeTextSingleCnt: string[] = [];
  freeTextSmallCnt: string[] = [];
  freeTextMediumCnt: string[] = [];
  freeTextLargeCnt: string[] = [];
  displayedColumns: any[];
  columnData: ColumnComponentCpoeModel[] = [];
  defaultSelectedTemplate: any = [];
  public _columns: Array<ColumnComponentCpoeModel> = [];
  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);
  public _columnsSummary: Array<ColumnComponentCpoeModel> = [];
  columnSearch: string = '';
  summaryColumnSearch: string = '';
  selectedSummaryColumnIds: any = [];
  public SelectSummaryColumns: ColumnComponent[] = [];
  isSetDefault: boolean = false;
  patientData: any;
  ApplicableGenderData: any;
  appIds: any[] = [];
  summaryportletIds: any = [];
  value: string;
  tempateid: string;
  roundnoteid: string;
  ward: boolean = false;
  isSignBtn: boolean = false;
  isSignBtnApply: boolean = false;
  oldPort: any;
  RoundNoteTenantData: any;
  templates: any = [];
  patientPhotos: any = [];
  dynemicData: any[] = [];
  itemInvoice: InvoiceMaster;
  itemChange: PatientConsultationSoapNotesModel =
    new PatientConsultationSoapNotesModel();
  item: PatientConsultationSoapNotesModel =
    new PatientConsultationSoapNotesModel();
  vitalSignChartDetails: VitalSignRecordingModel =
    new VitalSignRecordingModel();
  vitalSignParameterEdit: PatientVitalSignRecordingAndReviewingModel =
    new PatientVitalSignRecordingAndReviewingModel();
  allergiesData: PatientAllergyModel = new PatientAllergyModel();
  analysisPlanDataEdit: AnalysisPlanModel = new AnalysisPlanModel();
  followUpDataEdit: FollowUpModel = new FollowUpModel();
  patientPhotosDetails: CaptureImages = new CaptureImages();
  // canvasData: any;
  billingDataEdit: any;
  visitNumber: any;
  isViewEnable: boolean = false;
  billResponse: any;
  reviewSystemDataEdit: ReviewSystemModel = new ReviewSystemModel();
  soapNotesHistroyDataEdit: SoapNotesHistroyModel = new SoapNotesHistroyModel();
  subjectiveObjectiveDataEdit: SubjectiveObjectiveModel =
    new SubjectiveObjectiveModel();
  medicationItem: OrdermasterModel = new OrdermasterModel();
  summaryTemplate: DefaultTemplateModel = new DefaultTemplateModel();
  searchenginedata: SearchenginedataModel = new SearchenginedataModel();
  isRefresh: boolean = false;
  Default: DefaultTemplateModel = new DefaultTemplateModel();
  noteTemp: string = "";

  formGroup = new FormGroup({
    NotesTemplate: new FormControl(null),
    Template: new FormControl(null),
    SoapNoteType: new FormControl(null),
    RoundNote: new FormControl(null),
  });
  medicationFormGroup = new FormGroup({
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
    DoctorId: new FormControl(null),
    OrderAmount: new FormControl(null),
    OrderDate: new FormControl(null),
    OrderTime: new FormControl(null),
    MotherCrNo: new FormControl(null),
    SearchFilter: new FormControl(null),
  });
  text: string = "Patient-Soap-Notes";
  disabledpatientinfo: boolean;
  documentData: any;
  templateId: any;
  vitalReportDate: any;
  medicationData: any;
  VisitNumbarChangeId: string = "";
  diagnosesOrProblemListData: any;
  showActionColumn: Boolean = false;
  showLinkColumn: boolean = true;
  submitted = false;
  hide: boolean = false;
  hideOtherOrders: boolean = true;
  hideLab: boolean = false;
  hideDocument: boolean = true;
  hideChiefComplaint: boolean = true;
  hideMedication: boolean = true;
  hideSubHOPI: boolean = false;
  hideAllergy: boolean = true;
  hideReviewOfSystem: boolean = true;
  hidePhysicalExamination: boolean = true;
  hideAssesmentPlan: boolean = true;
  hideFollowUp: boolean = true;
  // hideCanvas: boolean = true;
  hideBilling: boolean = true;
  hideVitalRecording: boolean = true;
  hideDiagnosis: boolean = true;
  hideProblem: boolean = true;
  hideHistory: boolean = true;
  previewDisabled: boolean = true;
  pdfWarmupPromise: Promise<any> = Promise.resolve();
  isFullScaleWidth: boolean = true;
  isVitalFullScreen: boolean = false;
  isRoundNoteNo: boolean = false;
  isSaveNextFullScaleWidth: boolean = false;
  templateResponse: any;
  public visitNumberId: string = "";
  public patientInfoDisabled: boolean = false;
  intervalId: any;

  patientInfoHide: boolean = false;
  filter = new Filter();
  clinicalNotesHeader: string;
  summaryHeader: string;
  header: string = "";
  document: string = "";
  clearCard: string = "";
  consultationSoapNotesId: string = "";
  patientId: string = "";
  doctorId: string = "";
  visitTypeId: string = "";
  appointmentId: string = "";
  /** OPD appointment status label (from appointment detail) for the DWB header */
  appointmentStatusHeader: string = "";
  facilityId: string = "";
  visitNumberIdForward: string = "";
  isSigned: boolean = false;
  isVisible: boolean = false;
  isMode: boolean = false;
  isSignDisable: boolean = false;
  selectedidslist: any;
  portletAlert: string = "";
  ngbModalOptions: NgbModalOptions = { size: "md" };
  problemsDisplayData: any;
  /*for dymenic hideshow*/
  hideVitalRecordingLeft: boolean = false;
  hideReviewOfSystemLeft: boolean = false;
  hidePhysicalExaminationLeft: boolean = false;
  hideAssesmentPlanLeft: boolean = false;
  hideFollowUpLeft: boolean = false;
  // hideCanvasLeft: boolean = false;
  hideBillingLeft: boolean = false;
  hideDocumentLeft: boolean = false;
  hideAllergyLeft: boolean = false;
  hideProblemLeft: boolean = false;
  hideChiefComplaintLeft: boolean = false;
  hideHistoryLeft: boolean = false;
  hideDiagnosisLeft: boolean = false;
  hideMedicationLeft: boolean = false;
  hideOtherOrdersLeft: boolean = false;
  isQuestionAns: boolean = false;
  dynemicHeader: string;
  hideDymeicPortlet: boolean = false;
  hideDynemicLeft: boolean = false;
  isRadioButton: boolean = false;
  hideLabReportLeft: boolean = false;
  hideLabReport: boolean = false;
  hideWebCameraLeft: boolean = false;
  hideWebCamera: boolean = false;
  questionName: any;
  soapNoteItem: any;
  portletValues: any;
  portletValueList: any;
  showTemplate: boolean = false;
  htmlFooterdata: any;
  selectedIndex: any;
  setCloseFocus: string;
  visitHistory: string = "";

  public totalCount: number = 0;
  selectedTempltedIds: any;
  showSrNoColumn: any;
  portletList: any;
  CodedDataList: any;
  isShowMsg: boolean = true;
  htmlHeaderData: any;
  footerData: any;
  disableAllComponent: boolean = false;
  templateList: CommonDropdownModel[] = [];
  templateoldid: any;
  visitNumberoldid: any;
  isSummaryColumn: boolean;
  contentdata: any;
  pdfSrc: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  notremoveArray: any;
  removeArray: any;
  isDisabled: boolean = false;
  isDoctorId: string;
  modalReference: NgbModalRef;
  tableQuestions: any;

  hideRefractionCorrection: boolean = true;
  hideRefractionCorrectionLeft: boolean = false;

  druggenericList: CommonDropdownWithCodeModel[] = [];

  vitalSignChartGroupData: VitalSignChartConfigurationGroupModel[] = [];
  vitalNameValue: any;
  invoicePayment: InvoicePayment = new InvoicePayment();

  //summary report var
  summaryReportData: SummaryReportModel = new SummaryReportModel();
  visitHistoriesData: VisitHistoryModel = new VisitHistoryModel();
  portletDetail: PortletNameModel = new PortletNameModel();
  customePortletName: CustomePortletName = new CustomePortletName();
  isSummaryClick: boolean = false;
  isSnapShot: boolean = false;
  isEditDataFound: boolean = false;

  visitType: string;
  footerImage: any;
  divDisplaYSeq: any = [];
  public addNgSelectFn: (name) => string;
  dynamicPortletData: any;
  pid: any;
  doctor: any;
  previousPrescription: string;
  portletDetails: any;
  soapNoteData: any;
  isSaveSignDisabled: boolean = false; // Controls the button's disabled state
  opdEditDisableTimes: number;
  ipdEditDisableTimes: number;
  saveSignTime: string;
  IsInPatient: boolean = false;
  isValue: boolean = false;
  soapNoteId: string;
  notesNo: any[] = [];
  roundNoteNos: any;
  modal: NgbModalRef;
  soapNotes: any;
  remainingTimeInMinutes: any;
  newRoundNote: boolean = true;
  medicationOrders: string;
  lastUrl: string = '';

  constructor(
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public jwtHelperService: JwtHelperService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public allergenService: AllergenService,
    public reactionmasterService: ReactionmasterService,
    public severityService: SeverityService,
    public reviewSystemService: ReviewSystemService,
    public analysisPlanService: AnalysisPlanService,
    public soapNotesHistroyService: SoapNotesHistroyService,
    public subjectiveObjectiveService: SubjectiveObjectiveService,
    private chiefcomplaintservice: ChiefComplaintsService,
    public diagnosisService: DiagnosisService,
    public soapnotestamplateService: SoapnotestamplateService,
    public templatesectionService: TemplatesectionService,
    public notesQuestionnaireService: NotesQuestionnaireService,
    private labReportService: LabReportService,
    public sanitizer: DomSanitizer,
    public followUpService: FollowUpService,
    public common: CommonMethod,
    private renderer: Renderer2,
    private location: Location,
    public sentenceBuilderService: SentenceBuilderService,
    private patientImageService: PatientImagesService,
    private signAndForwardDetailsService: SignAndForwardDetailsService,
    private patientorderService: PatientorderService,
  ) {
    this.hostUrl = window.location.origin;

    this.addNgSelectFn = (name) => this.addNgSelect(name, this);

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.lastUrl = event.urlAfterRedirects;
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  private refreshOpdAppointmentStatusBanner(): void {
    if (
      this.visitType !== "OUTPATIENT" ||
      !this.item.appointmentId ||
      this.item.appointmentId === "00000000-0000-0000-0000-000000000000"
    ) {
      this.appointmentStatusHeader = "";
      return;
    }
    this.sharedservice
      .getAppointment(this.item.appointmentId)
      .then((appt: AppointmentdetailModel) => {
        this.appointmentStatusHeader =
          appt.appointmentStatusDisplay || appt.appointmentStatus || "";
      })
      .catch(() => {
        this.appointmentStatusHeader = "";
      });
  }

  /**
   * After SOAP save, set appointment to CONSULTATIONINPROGRESS when still active.
   * Uses SharedService.getAppointment / updateAppointmentDetail — same appointment API as elsewhere in this screen.
   */
  private syncOpdAppointmentToConsultationInProgressIfNeeded(): Promise<void> {
    if (
      this.visitType !== "OUTPATIENT" ||
      !this.item.appointmentId ||
      this.item.appointmentId === "00000000-0000-0000-0000-000000000000"
    ) {
      return Promise.resolve();
    }
    const terminal = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
    return this.sharedservice
      .getAppointment(this.item.appointmentId)
      .then((appt: AppointmentdetailModel) => {
        if (terminal.includes(appt.appointmentStatus)) {
          this.appointmentStatusHeader =
            appt.appointmentStatusDisplay || appt.appointmentStatus || "";
          return;
        }
        if (appt.appointmentStatus === "CONSULTATIONINPROGRESS") {
          this.appointmentStatusHeader =
            appt.appointmentStatusDisplay || appt.appointmentStatus || "";
          return;
        }
        appt.appointmentStatus = "CONSULTATIONINPROGRESS";
        return this.sharedservice.updateAppointmentDetail(appt).then(() => {
          return this.sharedservice
            .getAppointment(this.item.appointmentId)
            .then((a2: AppointmentdetailModel) => {
              this.appointmentStatusHeader =
                a2.appointmentStatusDisplay || a2.appointmentStatus || "";
            });
        });
      });
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "soapNotesDate") {
      this.item.soapNotesDate = datevalue;
    }
  }

  async ngOnInit() {
    // Add message listener for investigation selection
    window.addEventListener('message', (event) => {
      if (event.data.type === 'INVESTIGATION_SELECTED') {
        this.handleInvestigationSelection(event.data.data);
      }
    });

    // Make handleInvestigationSelection available globally for direct calls
    (window as any).handleInvestigationSelection = this.handleInvestigationSelection.bind(this);

    this.activatedRoute.queryParams.subscribe((params) => {
      this.medicationOrders = params.medicationOrders;
    });

    this.intervalId = setInterval(() => {
      this.sharedservice.getUser(this.userId);
    }, 60000);

    // fetch data from defaultemplates and bind to template drowpdown (Only for DWB module)
    this.binddata();
    /* For use in pdf generated Css file read */
    fetch("/assets/images/pdfcss/pdfGeneration.scss")
      .then((response) => response.text())
      .then((data) => {
        var css = data.split(/\r\n/);
        this.soapNotesCommon.pageCss = css.join("");
      });

    this.isShowMsg = true;
    this.clinicalNotesHeader = this.translationService.translate(
      "DWB.clinicalNotesHeader",
    );
    this.summaryHeader = this.translationService.translate("DWB.summaryHeader");
    this.visitHistory = this.translationService.translate("DWB.VisitHistory");
    this.previousPrescription = this.translationService.translate(
      "TamplateSectionBlockDetail.PreviousPrescription",
    );
    var Save = this.translationService.translate("Common.Save");
    var SaveSoapNotes = "Save Soap Notes";
    var SaveForward = this.translationService.translate("Common.SaveForward");
    var PrintAndExport =
      this.translationService.translate("Common.PrintExport");
    this.optionArray.push({ text: SaveSoapNotes });
    this.optionArray.push({ text: SaveForward });
    this.optionArrayBtn.push({ text: PrintAndExport });
    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token"),
    );
    if (tokenValue) {
      var permission = tokenValue.Permission;
      this.doctor = tokenValue.employeeId;
      permission = JSON.parse(permission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "CPOE" || x.Name == "AP",
      );
      if (parseInt(getfilterPermistion.permission) > 31) {
        this.isSignDisable = false;
      } else {
        this.isSignDisable = true;
      }
    }

    this.patientConsultationSoapNotesService.isNewHid.subscribe(
      (value: boolean) => {
        this.isNewHid = value;
      },
    );

    this.patientConsultationSoapNotesService.isNewGenrateRounNote.subscribe(
      (value: boolean) => {
        this.item.isGenerateNewRoundNote = value;
        if (!this.item.isGenerateNewRoundNote) {
          this.isSeqDisable = false;
          this.newRoundNote = false;
        }
      },
    );

    this.filter.perPage = 50;
    this.item.soapNotesDate = moment();
    var _time = new Date();
    this.item.soapNotesTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());

    var soapNoteTypeId = "";
    this.activatedRoute.params.subscribe((params) => {
      this.pid = params["patientId"];
      this.patientId = params["patientId"];
      this.item.patientId = params["patientId"];
      //this.item.visitTypeId = "OUTPATIENT";
      if (this.pid) {
        var crNo = params["crNo"];
        var appId = params["appId"];
        var isSummury = params["isSummury"];
        this.visitNumberId = params["visitNumberId"];
        this.isDoctorId = params["doctorId"];
        var type = this.activatedRoute.snapshot.params["type"];
        this.visitType = type;
        this.value = params["value"];
        // this.tempateid = params["dischargeSummaryId"];
        this.roundnoteid = params["dischargeSummaryId"];
        soapNoteTypeId = params["dischargeSummaryId"];
        this.item.visitTypeId = this.visitType;
        this.isSignDisableForNursing = params.NursingWorkBench;
        if (this.value != undefined) {
          if (this.value === "PATIENT") {
            this.isSignBtn = false;
            this.isViewEnable = true;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          }
          if (
            this.value.toLowerCase() === "OTNotes".toLowerCase() ||
            this.value.toLowerCase() === "RoundNotes".toLowerCase() ||
            this.value.toLowerCase() === "General".toLowerCase()
          ) {
            this.isRoundNoteNo = true;
          } else {
            this.isRoundNoteNo = false;
          }
        }

        if (isSummury === "true") {
          this.selectedIndex = 1;
          this.isSummaryClick = true;
        } else {
          this.selectedIndex = 0;
        }
        this.item.patientId = this.pid;
        this.item.motherCrNo = crNo;
        this.item.appointmentId = appId;
        this.item.visitNumberId = this.visitNumberId;
        this.patientInfoDisabled = true;
        this.consultationSoapNotesId = this.item.id;
        this.visitTypeId = this.item.visitTypeId;
        this.appointmentId = this.item.appointmentId;
        this.patientId = this.item.patientId;
        this.isSigned = this.item.isSigned;
        this.doctorId = this.item.doctorId;
        this.syncOpdAppointmentToConsultationInProgressIfNeeded();
        this.patientConsultationSoapNotesService
          .fetchOdataSoapNotes(
            "patientId eq " +
            this.patientId +
            " and appointmentId eq " +
            this.appointmentId +
            "",
            "displayname,id,name,prepareById",
            true,
            "portletDetails",
          )
          .then((response: any) => {
            this.portletDetails = response.value;
            this.patientConsultationSoapNotesService.id = response.value[0]?.id;
            this.item.prepareById = response.value[0]?.prepareById;
            this.item.id = response.value[0]?.id;
            if (this.item.id != undefined) {
              this.isEditDataFound = true;
            }
            this.triggerPdfWarmup();
          });

        // this.onVisitNumberchangeData();
        if (this.patientInfoComponent) {
          this.patientInfoComponent
            .getDataBYCrNo(this.item.motherCrNo)
            .then(() => {
              this.patientInfoComponent.syncVisitTypeAndVisitNumberFromItem();
              this.patientInfoComponent.onVisitNumberchange(this.item);
            });
        }
      }
    });

    if (this.value) {
      if (
        this.value === "medications" ||
        this.value.toLowerCase() === "otherOrders".toLowerCase() ||
        this.value.toLowerCase() === "roundnotes".toLowerCase() ||
        this.value.toLowerCase() === "OTNotes".toLowerCase() ||
        this.value.toLowerCase() === "General".toLowerCase() ||
        this.value.toLowerCase() === "PATIENT".toLowerCase() ||
        this.value.toLowerCase() ===
        "vitalsignsreviewandrecording".toLowerCase() ||
        this.value.toLowerCase() === "dischargeSummary".toLowerCase()
      ) {
        this.isValue = true;
      }
    }

    if (this.item.facilityId == undefined || this.item.facilityId == null) {
      const visitdata = await this.sharedservice.fetchOdataVisitEntry(
        "refId eq " + this.item.appointmentId,
        "visitType,refId,patientId,facilityId",
      );
      this.item.facilityId = visitdata.value[0]?.facilityId;
      this.facilityId = this.item.facilityId;
    }

    var templateId = this.item.templateId;
    //this.getRoundNoteNoList();
    if (this.visitType === "INPATIENT" && this.isValue === true) {
      this.IsInPatient = false;
      this.getSoapNoteType();
    } else if (this.visitType === "INPATIENT" && this.isValue === false) {
      this.IsInPatient = true;
      this.getSoapNoteType();
      this.OpenModalPopup();
    }

    var datas = [];
    this.sharedservice
      .getNotesTemplateAllData(this.facilityId, this.doctor)
      .then((response: any) => {
        this.isSerialValue = response;
        this.soapNoteInTemplates = response.filter(
          (x) => x.visitType != null && x.visitType === "INPATIENT",
        );
        this.soapNoteOutTemplates = response.filter(
          (x) => x.visitType != null && x.visitType === "OUTPATIENT",
        );
        this.templatesectionService
          .fetchOdata(
            "",
            "id,name,displayname,sectionType,displaySequence,carryForwardPevious,enableDataView",
          )
          .then((templates: any) => {
            this.allTemplateData = templates.value;
          })
          .then(() => {
            const filteredTemplates = this.allTemplateData.filter(
              (element) => element.carryForwardPevious === true,
            );
            if (filteredTemplates.length > 0) {
              var viewData = true;
              this.patientConsultationSoapNotesService
                .getSoapNoteByPatient(this.pid)
                .then((soapNote) => {
                  this.soapNoteAllData = soapNote;
                  const ids = this.soapNoteAllData.find((x) => x.portletId);
                  if (ids != null) {
                    const firstRelevantData = this.soapNoteAllData.find(
                      (ele) => ele.dynemicPortletValue,
                    );
                    if (firstRelevantData) {
                      this.soapNoteAllData.forEach((element) => {
                        filteredTemplates.forEach((dyn) => {
                          if (element.portletId === dyn.id) {
                            this.dynamicPortletData = JSON.parse(
                              element.dynemicPortletValue,
                            );
                            datas.push(this.dynamicPortletData);
                          }
                        });
                      });
                      this.dynemicData = datas;
                      this.dynemicPortletComponent.bindData(
                        ids.portletId,
                        this.dynemicData,
                        templateId,
                        viewData,
                      );
                    }
                  }
                });
            }
          });

        this.notesTemplatelistComponent.setDataSource(response);

        this.templateList = response;

        console.log("templateList", this.templateList);
        if (
          this.isEditDataFound != undefined &&
          this.isEditDataFound == false
        ) {
          if (this.visitType === "OUTPATIENT") {
            this.IsInPatient = false;
            this.notesTemplatelistComponent.selected = response.find(
              (x) => x.baseTamplate === true && x.visitType === "OUTPATIENT",
            )
              ? response.find(
                (x) =>
                  x.baseTamplate === true && x.visitType === "OUTPATIENT",
              ).id
              : "";
            this.templateId = response.find(
              (x) => x.baseTamplate === true && x.visitType === "OUTPATIENT",
            ).id;
            this.item.templateId = this.notesTemplatelistComponent.selected;
            this.item.patientId = "00000000-0000-0000-0000-000000000000";
            this.item.appointmentId = "00000000-0000-0000-0000-000000000000";
            this.isNewHid = false;
          } else if (
            (this.value &&
              this.value.toLowerCase() === "otherOrders".toLowerCase()) ||
            this.value === "medications"
          ) {
            this.item.templateId = this.item.templateId;
            this.selectNotesTemplate(this.item.templateId);
          } else if (this.visitType === "INPATIENT") {
            let soapNoteTypeTemplateId =
              soapNoteTypeId != undefined &&
                soapNoteTypeId != null &&
                soapNoteTypeId != ""
                ? soapNoteTypeId
                : "365c1d99-9547-48d9-90ba-a6e21efd1b8b";
            this.notesTemplatelistComponent.selected = response.find(
              (x) =>
                x.baseTamplate === true &&
                x.visitType === "INPATIENT" &&
                x.soapNoteType === soapNoteTypeTemplateId,
            )
              ? response.find(
                (x) =>
                  x.baseTamplate === true &&
                  x.visitType === "INPATIENT" &&
                  x.soapNoteType === soapNoteTypeTemplateId,
              ).id
              : "";
            this.templateId = response.find(
              (x) =>
                x.baseTamplate === true &&
                x.visitType === "INPATIENT" &&
                x.soapNoteType === soapNoteTypeTemplateId,
            )?.id;
            this.item.templateId = this.notesTemplatelistComponent.selected;
            this.item.patientId = "00000000-0000-0000-0000-000000000000";
            this.item.appointmentId = "00000000-0000-0000-0000-000000000000";
            this.isNewHid = false;
            this.selectNotesTemplate(this.item.templateId);
          }
        } else {
          if (
            this.item?.templateId == undefined ||
            this.item?.templateId == ""
          ) {
            if (
              this.item?.soapNoteType != undefined &&
              this.item?.soapNoteType == "365c1d99-9547-48d9-90ba-a6e21efd1b8b"
            ) {
              this.item.templateId = this.soapNoteInTemplates.find(
                (x) =>
                  x.soapNoteType == "365c1d99-9547-48d9-90ba-a6e21efd1b8b" &&
                  x.baseTamplate === true &&
                  x.visitType === "INPATIENT",
              )?.id;
              this.selectNotesTemplate(this.item.templateId);
            }
          }
        }
        /* to do 
      this.item.patientId = "00000000-0000-0000-0000-000000000000";
       this.item.appointmentId = "00000000-0000-0000-0000-000000000000"; 
       */
      })
      .then(() => {
        if (
          soapNoteTypeId &&
          soapNoteTypeId != undefined &&
          soapNoteTypeId != ""
        ) {
          this.onSoapNoteTypeSelection(soapNoteTypeId);
        }
      });

    this.templatesectionService
      .fetchOdata(
        "",
        "id,name,displayname,sectionType,displaySequence,carryForwardPevious,enableDataView",
      )
      .then((response: any) => {
        response.value.sort(
          (a, b) => Number(a.displaySequence) - Number(b.displaySequence),
        );
        this.columnData = response.value;
        this.visitHistoriesData.columnData = response.value;
        this.portletList = response.value;
        this.columnData.forEach((element) => {
          element.isDefaultColumn = false;
          element.columnTitle = element.name;
          element.dataValue = element.name;
          element.visible = true;
          element.isDetailColumn = false;
        });
        this.visitHistoriesData.columnData.forEach((element) => {
          element.isDefaultColumn = false;
          element.columnTitle = element.name;
          element.dataValue = element.name;
          element.visible = true;
          element.isDetailColumn = false;
        });
        this.sharedservice
          .getTemplateByModulename(this.userId, this.soapNotesCommon.moduleName, this.doctor)
          .then((temres) => {
            this.templateData = temres;
            this.summaryTemplate = temres[0];

            if (this.isSetDefault === false) {
              this.isSetDefault = true;
              this._columnsSummary = this.columnData;

              // Check if saved template exists
              if (this.summaryTemplate && this.summaryTemplate.templateData) {
                const savedIds = JSON.parse(this.summaryTemplate.templateData);
                this.SelectSummaryColumns = this.columnData.filter((col) =>
                  savedIds.includes(col.id),
                );
                if (this.selectedColumnItems.length === 0) {
                  this.selectedColumnItems = this.columnData.filter((col) =>
                    savedIds.includes(col.id),
                  );
                }
              } else {
                // Select only default columns, not all visible
                this.SelectSummaryColumns = this._columnsSummary.filter(
                  (column) => column.isDefaultColumn === true,
                );

                // If no default, select first 5 visible
                if (this.SelectSummaryColumns.length === 0) {
                  this.SelectSummaryColumns = this._columnsSummary
                    .filter((column) => column.visible === true)
                    .slice(0, 5);
                }
              }

              this.onApplyColumn();
              this.onsummaryselectapply();
            }
            this.soapNotesCommon.isTemplateData = true;
            this.SelectSummaryColumns = this.SelectSummaryColumns.filter(
              (value, index) =>
                this.SelectSummaryColumns.indexOf(value) === index,
            );
            this.selectedSummaryColumnIds = this.SelectSummaryColumns;
            this.SelectSummaryColumns = [];
            this.selectedSummaryColumnIds.forEach((summaryelement) => {
              this.columnData.forEach((colelement) => {
                if (colelement.id === summaryelement) {
                  this.soapNotesCommon.summaryTemplData.push(colelement);
                }
              });
            });
          });
      });

    this.sharedservice.getDrugGenericList("", "").then((response: any) => {
      this.druggenericList = response.value;
    });

    if (this.isSignDisableForNursing) {
      this.isDisable = true;
    }
    //else {
    //   this.isSignDisable = true
    // }

    this.sharedservice.getUser(this.userId).then((res) => {
      if (res.isSign === true) {
        this.isSignBtn = true;
        this.isViewEnable = false;
        this.isSignBtnApply = true;
      } else {
        this.isSignBtn = false;
        this.isViewEnable = true;
        this.isSignBtnApply = false;
      }
      if (res.isSignHoursApplicableForOpd === true) {
        this.opdEditDisableTimes = res.opdEditDisableTime;
        // this.ipdEditDisableTimes = res.ipdEditDisableTime;
        if (this.visitType === "OUTPATIENT") {
          this.sharedservice
            .getAppointment(this.item.appointmentId)
            .then((appointment) => {
              if (
                appointment != null &&
                (appointment.appointmentStatus === "CONSULTATIONCOMPLETED" ||
                  appointment.appointmentStatus === "VISITCLOSED")
              ) {
                this.saveSignTime = appointment.lastModifiedAt;
                this.disableAllComponent = true;
                this.startTimer();
              }
            });
        }
      }
      if (res.isSignHoursApplicableForIpd === true) {
        this.ipdEditDisableTimes = res.ipdEditDisableTime;
        if (this.visitTypeId === "INPATIENT") {
          this.sharedservice
            .getDirectAdmissionById(this.item.appointmentId)
            .then((admission) => {
              if (
                admission != null &&
                (admission.admissionStatus === "DISCHARGED" ||
                  admission.admissionStatus === "PHYSICALDISCHARGE")
              ) {
                this.saveSignTime = admission.dischargeDate;
                this.disableAllComponent = true;
                this.startTimer();
              }
            });
        }
      }
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.value && this.value != undefined) {
        if (this.value == "medications") {
          this.IsInPatient = false;
          this.ward = true;
          this.OnSelectClick(true, this.value);
          this.formGroup.disable();
        } else if (this.value.toLowerCase() == "otherOrders".toLowerCase()) {
          this.IsInPatient = false;
          this.ward = true;
          this.OnSelectClick(true, this.value);
        } else if (
          this.value.toLowerCase() ==
          "vitalsignsreviewandrecording".toLowerCase()
        ) {
          this.IsInPatient = false;
          this.isVitalFullScreen = true;
          this.ward = true;
          this.OnSelectClick(true, this.value);
        } else if (
          this.value === "dischargeSummary" ||
          this.value === "dischargeSummaryDWB"
        ) {
          this.IsInPatient = false;
          var event = "c6b70be9-a024-46e5-b9f9-094ccb805041";
          this.selectNotesTemplate(event);
        }
      }

      if (this.visitType == "OUTPATIENT") {
        this.IsInPatient = false;
        this.notesTemplatelistComponent.setDataSource(
          this.soapNoteOutTemplates,
        );
      } else if (this.visitType == "INPATIENT") {
        this.IsInPatient = true;
        if (this.item.soapNoteType != undefined) {
          var roundNoteDefaultTemplate = this.soapNoteInTemplates.filter(
            (x) => x.soapNoteType === this.item.soapNoteType,
          );
          this.notesTemplatelistComponent.setDataSource(
            roundNoteDefaultTemplate,
          );
          // if (this.item?.templateId == undefined || this.item?.templateId == "") {
          //   if (this.item.soapNoteType == "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
          //     this.item.templateId = this.soapNoteInTemplates.find(x => x.soapNoteType == "365c1d99-9547-48d9-90ba-a6e21efd1b8b" && x.baseTamplate === true && x.visitType === "INPATIENT")?.id;
          //     this.selectNotesTemplate(this.item.templateId);
          //   }
          // }
        } else {
          this.notesTemplatelistComponent.setDataSource(
            this.soapNoteInTemplates,
          );
        }
      }
    }, 4000);
  }

  startTimer(): void {
    const lastModifiedDate = new Date(this.saveSignTime);
    const currentDate = new Date();

    const elapsedTimeInMinutes =
      (currentDate.getTime() - lastModifiedDate.getTime()) / (1000 * 60);
    const disableTime =
      this.visitTypeId === "INPATIENT"
        ? this.ipdEditDisableTimes
        : this.opdEditDisableTimes;
    this.remainingTimeInMinutes = disableTime - elapsedTimeInMinutes;

    if (this.remainingTimeInMinutes > 0) {
      this.isSaveSignDisabled = false;
      this.disableAllComponent = false;
      setTimeout(
        () => {
          this.isSaveSignDisabled = true;
          this.disableAllComponent = false;
        },
        this.remainingTimeInMinutes * 60 * 1000,
      );
    } else {
      this.isSaveSignDisabled = true;
      this.disableAllComponent = false;
    }
  }

  getUomType() {
    this.sharedservice
      .getDurationUOMList("uomTypeId eq 'VITALSIGNS'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.vitalSignParameterNameUOM = response.value;
      });
  }

  bindAnalysisPlan() {
    this.analysisPlanData = [];
    this.summaryReportData.analysisPlanData = undefined;
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      if (this.item.patientId && this.item.appointmentId) {
        this.analysisPlanService
          .getByPatientIdVisitNumberId(
            this.item.patientId,
            this.item.appointmentId,
          )
          .then((response) => {
            this.analysisPlanData = [];
            this.summaryReportData.analysisPlanData = undefined;
            if (response) this.analysisPlanDataEdit = response;
            if (response && this.analysisPlanDataEdit != null) {
              response.analysisPlanDetail = response.analysisPlanDetail
                .split("\n")
                .join("<br>");
              this.analysisPlanData.push(response);
              this.summaryReportData.analysisPlanData =
                response.analysisPlanDetail;
              if (this.summaryReportData.analysisPlanData) {
                this.alterSummaryVarible(
                  this.portletDetail.assesmentPlan,
                  "analysisSummary",
                );
              }
            } else {
              this.analysisPlanData = [];
              this.summaryReportData.analysisPlanData = undefined;
              this.analysisPlanDataEdit = new AnalysisPlanModel();
            }
          });
      }
    }
  }
  alterSummaryVarible(name: any, flag: any) {
    if (this.soapNotesCommon.summaryTemplData.length != 0) {
      if (
        this.soapNotesCommon.summaryTemplData.some(
          (e) => e.displayName.toLowerCase() === name.toLowerCase(),
        )
      ) {
        if (
          this.columnData.some(
            (e) => e.displayName.toLowerCase() === name.toLowerCase(),
          )
        ) {
          var colelement = this.columnData.find(
            (e) => e.displayName.toLowerCase() === name.toLowerCase(),
          );
          this.isSummaryColumn = true;
          this.selectedSummaryColumnIds.push(colelement);
          this.SelectSummaryColumns = this.selectedSummaryColumnIds;
          this.onsummaryselectapply();
        }
      } else {
        this.summaryReportData[flag] = false;
      }
    } else {
      if (
        this.columnData.some(
          (e) => e.displayName.toLowerCase() === name.toLowerCase(),
        )
      ) {
        var colelement = this.columnData.find(
          (e) => e.displayName.toLowerCase() === name.toLowerCase(),
        );
        this.isSummaryColumn = true;
        this.selectedSummaryColumnIds.push(colelement);
        this.SelectSummaryColumns = this.selectedSummaryColumnIds;
        this.onsummaryselectapply();
      }
    }
  }

  bindFollowUp() {
    this.followUpData = [];
    this.summaryReportData.followUpData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.followUpService
        .getByPatientIdVisitNumberId(
          this.item.patientId,
          this.item.appointmentId,
        )
        .then((response: any) => {
          if (response) {
            this.followUpDataEdit = response;
            this.followUpData = [];
            this.summaryReportData.followUpData = [];
            const date = new Date();
            if (response.duration == "985ebd9f-c1dd-4cd4-b94f-078bdc285378") {
              date.setDate(date.getDate() + response.followUpAfter);
            } else if (
              response.duration == "f3194509-6189-40c2-932b-ab633c7f3da4"
            ) {
              date.setDate(date.getDate() + response.followUpAfter * 7);
            } else if (
              response.duration == "df37d0ed-aff0-415b-adcd-0368ea0ae326"
            ) {
              date.setMonth(date.getMonth() + response.followUpAfter);
            } else if (
              response.duration == "039719b1-7653-40b1-b3fd-ead0421b87e5"
            ) {
              date.setFullYear(date.getFullYear() + response.followUpAfter);
            }
            response.followUpDate = date;
            response.followUpDateDisplay = this.datepipe.transform(
              new Date(response.followUpDate),
              this.commonmethod.datepipeFormat,
            );
            if (
              this.durationData &&
              this.durationData.length > 0 &&
              response.duration &&
              response.duration != "00000000-0000-0000-0000-000000000000"
            )
              response.durationName = this.durationData.find(
                (x) => x.id === response.duration,
              )
                ? this.durationData.find((x) => x.id === response.duration)
                  .displayName
                : "";
            this.followUpData.push(response);
            this.summaryReportData.followUpData.push(response);
            if (this.summaryReportData.followUpData.length > 0) {
              this.alterSummaryVarible(
                this.portletDetail.followUp,
                "followUpSummary",
              );
            }
          }
        });
    }
  }

  bindBillingData() {
    this.sharedservice
      .getSummaryDetail(this.item.appointmentId)
      .then((billingResponse) => {
        this.billingDataEdit = billingResponse;
        if (
          this.billingDataEdit.totalAmount == null &&
          this.billingDataEdit.collectedAmount == null &&
          this.billingDataEdit.dueAmount == null
        ) {
          this.billingDataEdit = null;
        }
      });
    this.sharedservice
      .invoicemastersfetchOdata(
        "appointmentId eq " + this.item.appointmentId,
        "Id,appointmentId,patientId,visitNumberId",
      )
      .then((billresponse: any) => {
        this.billResponse = billresponse;
      });
  }

  bindReviewSystem() {
    this.reviewSystemData = [];
    this.summaryReportData.reviewSystemData = undefined;
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.reviewSystemService
        .getByPatientIdVisitNumberId(
          this.item.patientId,
          this.item.appointmentId,
        )
        .then((response) => {
          this.reviewSystemData = [];
          this.summaryReportData.reviewSystemData = undefined;
          if (response) this.reviewSystemDataEdit = response;
          if (response && this.reviewSystemDataEdit != null) {
            this.reviewSystemData.push(response);
          } else {
            this.reviewSystemData = [];
            this.reviewSystemDataEdit = new ReviewSystemModel();
            this.summaryReportData.reviewSystemData = undefined;
          }
          if (response && response.reviewSystemDetail)
            this.summaryReportData.reviewSystemData =
              response.reviewSystemDetail;
          if (this.summaryReportData.reviewSystemData) {
            this.alterSummaryVarible(
              this.portletDetail.riviewOfSystem,
              "reviewSystemSummary",
            );
          }
        });
    }
  }

  /**
   * Lab Report: lab requisition (tests + results) and patient file manager PDF list in one window.
   */
  async openLabRequisitionPrintFromDwb(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    SwalLoaderUtility.showLoader();
    try {
      const patientId = this.item?.patientId;
      const canLoadFiles = !!patientId && patientId !== this.emptyGuid;

      const requisitionPromise = this.sharedservice
        .getRequisitionentryByPatientIdAndAppointmentId(
          this.item.patientId,
          this.item.appointmentId,
        )
        .catch((reason) => {
          console.error(
            "openLabRequisitionPrintFromDwb requisition",
            reason,
          );
          return undefined;
        });

      const filePromise = canLoadFiles
        ? this.sharedservice
          .getfilemanagers(new Filter(1, 500, "", "asc"), patientId)
          .catch((reason) => {
            console.error(
              "openLabRequisitionPrintFromDwb file manager",
              reason,
            );
            return undefined;
          })
        : Promise.resolve(undefined);

      const [requisitionEntryDetails, fileRes] = await Promise.all([
        requisitionPromise,
        filePromise,
      ]);

      const requisitionBody = requisitionEntryDetails?.body;
      let rawFiles: any[] = [];
      if (fileRes && Array.isArray(fileRes.body)) {
        rawFiles = fileRes.body;
      }

      const pdfFiles = rawFiles.filter(
        (f: any) =>
          f?.fileType === "PDF File" ||
          (typeof f?.name === "string" &&
            f.name.toLowerCase().endsWith(".pdf")),
      );

      if (!requisitionBody && pdfFiles.length === 0) {
        this.formValidationService.showFailerToast("Lab Service Data Not Found");
        return;
      }

      await this.openLabRequisitionModal(requisitionBody ?? null, pdfFiles);
    } catch (err) {
      console.error("openLabRequisitionPrintFromDwb", err);
      this.formValidationService.showFailerToast("Failed to load lab report");
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  /** PDF rows from file manager for {@link openLabFileManagerPdfPickerModal} (key = file id). */
  private _labFileManagerPdfMap = new Map<
    string,
    { name: string; filePath: string; investigationName: string }
  >();

  /**
   * Builds table rows and download wiring for patient file manager PDFs; returns null if none printable.
   * Optional lookup links file rows to requisition investigations when the API does not send per-file names.
   */
  private prepareLabFileManagerPdfRowsHtml(
    pdfFiles: any[],
    investigationLookup?: {
      byInvestigationId: Map<string, string>;
      /** When the requisition has exactly one distinct investigation, apply to PDFs missing a name. */
      fallbackName?: string;
    },
  ): string | null {
    this._labFileManagerPdfMap.clear();
    for (const f of pdfFiles) {
      const id = f?.id != null ? String(f.id) : "";
      if (!id || !f?.filePath) {
        continue;
      }
      const invIdRaw =
        f?.investigationId ??
        f?.referenceInvestigationId ??
        f?.investigation?.id;
      const invId = invIdRaw != null ? String(invIdRaw) : "";
      let investigationName = (
        f?.investigationName ??
        f?.investigation?.name ??
        f?.investigation?.displayName ??
        ""
      ).trim();
      if (!investigationName && invId && investigationLookup?.byInvestigationId) {
        investigationName =
          investigationLookup.byInvestigationId.get(invId) || "";
      }
      if (!investigationName && f?.description) {
        investigationName = String(f.description).trim();
      }
      if (!investigationName && investigationLookup?.fallbackName) {
        investigationName = investigationLookup.fallbackName;
      }
      this._labFileManagerPdfMap.set(id, {
        name: f.name || "Document",
        filePath: f.filePath,
        investigationName,
      });
    }

    if (this._labFileManagerPdfMap.size === 0) {
      return null;
    }

    (window as any).__dwbLabFilePdfDownload = (fileId: string) => {
      void this.downloadLabFileManagerPdf(fileId);
    };
    (window as any).__dwbLabFilePdfView = (fileId: string) => {
      void this.viewLabFileManagerPdf(fileId);
    };

    const viewLabel = this.escapeHtml(
      this.translationService.translate("Common.View"),
    );

    let pdfRows = "";
    let rowIndex = 0;
    this._labFileManagerPdfMap.forEach((meta, fileId) => {
      const rowClass = rowIndex % 2 === 0 ? "even-row" : "odd-row";
      const safeName = this.escapeHtml(meta.name);
      const safeInv = this.escapeHtml(meta.investigationName || "");
      pdfRows += `
          <tr class="${rowClass}">
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">${rowIndex + 1}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${safeInv}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">
              <div class="file-row-inner">
                <span class="file-name-text">${safeName}</span>
                <span class="file-row-actions no-print">
                  <button type="button" class="row-action-btn row-action-view" title="${viewLabel}"
                    onclick="if (window.opener && window.opener['__dwbLabFilePdfView']) { try { window.opener.focus(); } catch (e) {} window.opener['__dwbLabFilePdfView']('${fileId}'); try { window.close(); } catch (e) {} }">${viewLabel}</button>
                  <button type="button" class="row-action-btn row-action-dl" title="Download"
                    onclick="if (window.opener && window.opener['__dwbLabFilePdfDownload']) { window.opener['__dwbLabFilePdfDownload']('${fileId}'); }">Download</button>
                </span>
              </div>
            </td>
          </tr>
        `;
      rowIndex++;
    });
    return pdfRows;
  }

  /**
   * Picker window listing patient PDFs from file manager; row opens viewer + print (popup-safe).
   */
  openLabFileManagerPdfPickerModal(pdfFiles: any[]) {
    const pdfRows = this.prepareLabFileManagerPdfRowsHtml(pdfFiles);
    if (!pdfRows) {
      this.formValidationService.showFailerToast("No printable PDF files found");
      return;
    }

    const printWindow = window.open("", "_blank", "width=800,height=600");
    this.currentPrintWindow = printWindow;

    const currentDate = new Date();
    const formattedDate = this.datepipe.transform(currentDate, "dd/MM/yyyy");
    const formattedTime = this.datepipe.transform(currentDate, "hh:mm a");

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Report Print - ${this.item.firstName || ""} ${this.item.lastName || ""}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          .test-group-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            border: 1px solid #ddd;
          }
          .test-group-header {
            background-color: #4267B2;
            color: white;
            padding: 8px;
            text-align: left;
            font-weight: bold;
          }
          .even-row {
            background-color: #f9f9f9;
          }
          .odd-row {
            background-color: #ffffff;
          }
          .even-row:hover, .odd-row:hover {
            background-color: #f3f3f3;
          }
          .hint {
            color: #555;
            font-size: 13px;
            margin-bottom: 16px;
          }
          .file-row-inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
          }
          .file-name-text {
            flex: 1;
            min-width: 120px;
            word-break: break-word;
          }
          .file-row-actions {
            display: flex;
            gap: 6px;
            flex-shrink: 0;
          }
          .row-action-btn {
            font-size: 12px;
            padding: 4px 10px;
            border-radius: 4px;
            border: 1px solid #4267B2;
            background: #fff;
            color: #4267B2;
            cursor: pointer;
            font-family: Arial, sans-serif;
          }
          .row-action-btn:hover {
            background: #e3f2fd;
          }
          .row-action-dl {
            border-color: #5a6268;
            color: #444;
          }
          .row-action-dl:hover {
            background: #eee;
          }
          .row-action-view {
            border-color: #4267B2;
            color: #4267B2;
          }
          .row-action-view:hover {
            background: #e3f2fd;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Lab Report Print</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
          <p style="font-size:13px;color:#555;">Patient file manager — PDF documents</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.item.firstName || ""} ${this.item.middleName || ""} ${this.item.lastName || ""}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${this.item?.displayCode || "N/A"}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Consultant:</div>
            <div class="info-value">${this.item?.doctorName || "N/A"}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">PDF documents</div>
          <p class="hint no-print">Use <strong>View</strong> to open the PDF in a new tab, or <strong>Download</strong> to save it.</p>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header" style="width: 56px;">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
                <th class="test-group-header">File name</th>
              </tr>
            </thead>
            <tbody>
              ${pdfRows}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    printWindow?.document.write(printContent);
    printWindow?.document.close();
  }

  private escapeHtml(text: string | number | undefined | null): string {
    const s = text == null ? "" : String(text);
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** API / sanitizer sometimes wrap the real URL string. */
  private unwrapFileManagerFilePath(raw: any): string {
    if (raw == null) {
      return "";
    }
    if (typeof raw === "string") {
      return raw;
    }
    const inner = raw?.changingThisBreaksApplicationSecurity;
    if (typeof inner === "string") {
      return inner;
    }
    return String(raw);
  }

  private resolveFilePathToAbsoluteUrl(path: string): string {
    const p = path.trim();
    if (!p) {
      return "";
    }
    if (/^https?:\/\//i.test(p)) {
      return p;
    }
    if (p.startsWith("//")) {
      return `${window.location.protocol}${p}`;
    }
    if (p.startsWith("/")) {
      return `${window.location.origin}${p}`;
    }
    return p;
  }

  private async dataUrlToBlob(dataUrl: string): Promise<Blob> {
    const comma = dataUrl.indexOf(",");
    if (comma < 0) {
      throw new Error("Invalid data URL");
    }
    const header = dataUrl.slice(0, comma);
    const data = dataUrl.slice(comma + 1);
    const isBase64 = /;base64/i.test(header);
    const mimeMatch = header.match(/data:([^;,]+)/);
    const mime = mimeMatch ? mimeMatch[1] : "application/pdf";
    if (isBase64) {
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    }
    return new Blob([decodeURIComponent(data)], { type: mime });
  }

  /**
   * HTTP file URLs often return Content-Disposition: attachment — iframe then triggers download.
   * Load as blob and use a blob: URL so the browser PDF viewer opens inline (same idea as psa-file-viewer).
   */
  private async getPdfDisplayObjectUrl(filePath: any): Promise<string | null> {
    const raw = this.unwrapFileManagerFilePath(filePath);
    if (!raw) {
      return null;
    }
    try {
      if (raw.startsWith("data:")) {
        const blob = await this.dataUrlToBlob(raw);
        return URL.createObjectURL(blob);
      }
      const url = this.resolveFilePathToAbsoluteUrl(raw);
      const res = await fetch(url, { credentials: "include", mode: "cors" });
      if (!res.ok) {
        return null;
      }
      const blob = await res.blob();
      const type = blob.type || "";
      const pdfBlob =
        type.includes("pdf") || type === "application/octet-stream"
          ? new Blob([await blob.arrayBuffer()], { type: "application/pdf" })
          : blob;
      return URL.createObjectURL(pdfBlob);
    } catch (e) {
      console.error("getPdfDisplayObjectUrl", e);
      return null;
    }
  }

  async downloadLabFileManagerPdf(fileId: string): Promise<void> {
    const meta = this._labFileManagerPdfMap.get(String(fileId));
    if (!meta?.filePath) {
      this.formValidationService.showFailerToast("File not found");
      return;
    }
    const raw = this.unwrapFileManagerFilePath(meta.filePath);
    const baseName = meta.name || "document.pdf";
    const safeDownloadName = /\.pdf$/i.test(baseName)
      ? baseName
      : `${baseName}.pdf`;

    SwalLoaderUtility.showLoader();
    let objectUrl: string | null = null;
    try {
      if (raw.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = raw;
        link.download = safeDownloadName;
        link.click();
        return;
      }
      objectUrl = await this.getPdfDisplayObjectUrl(meta.filePath);
      if (!objectUrl) {
        this.formValidationService.showFailerToast("Could not download file");
        return;
      }
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = safeDownloadName;
      link.click();
      setTimeout(() => {
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
        }
      }, 1500);
    } catch (e) {
      console.error("downloadLabFileManagerPdf", e);
      this.formValidationService.showFailerToast("Download failed");
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  /** Align with {@link FileManagerComponent#getViewerType}. */
  private getLabFileViewerType(source: string): string {
    if (!source) {
      return "google";
    }
    if (source.startsWith("data:image/.pdf")) {
      return "pdf";
    }
    if (source.startsWith("data:application/pdf")) {
      return "pdf";
    }
    if (source.startsWith("data:text/plain")) {
      return "text";
    }
    if (
      source.startsWith(
        "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      )
    ) {
      return "docx";
    }
    if (source.startsWith("data:application/msword")) {
      return "doc";
    }
    if (source.startsWith("data:image/")) {
      return "image";
    }
    return "google";
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = () => reject(new Error("read"));
      r.readAsDataURL(blob);
    });
  }

  /**
   * Build data URL + viewer type for psa-file-viewer (same inputs as file manager modal).
   */
  private async resolveLabFilePathForViewer(
    filePath: any,
  ): Promise<{ payload: string; viewer: string } | null> {
    const raw = this.unwrapFileManagerFilePath(filePath);
    if (raw == null || raw === "") {
      return null;
    }
    const rawStr = typeof raw === "string" ? raw : String(raw);
    if (rawStr.startsWith("data:")) {
      return {
        payload: rawStr,
        viewer: this.getLabFileViewerType(rawStr),
      };
    }
    try {
      const url = this.resolveFilePathToAbsoluteUrl(rawStr.trim());
      if (!url) {
        return null;
      }
      const res = await fetch(url, { credentials: "include", mode: "cors" });
      if (!res.ok) {
        return null;
      }
      const blob = await res.blob();
      const dataUrl = await this.blobToDataUrl(blob);
      return {
        payload: dataUrl,
        viewer: this.getLabFileViewerType(dataUrl),
      };
    } catch (e) {
      console.error("resolveLabFilePathForViewer", e);
      return null;
    }
  }

  /**
   * View file-manager row in modal using FileManagerComponent openLarge pattern
   * (psa-file-viewer + ng-bootstrap fullscreen).
   */
  async viewLabFileManagerPdf(fileId: string): Promise<void> {
    const meta = this._labFileManagerPdfMap.get(String(fileId));
    if (!meta?.filePath) {
      this.formValidationService.showFailerToast("File not found");
      return;
    }

    SwalLoaderUtility.showLoader();
    try {
      const resolved = await this.resolveLabFilePathForViewer(meta.filePath);
      if (!resolved) {
        this.formValidationService.showFailerToast("Could not open file");
        return;
      }
      if (
        resolved.viewer === "google" &&
        /\.pdf$/i.test((meta.name || "").trim())
      ) {
        resolved.viewer = "pdf";
      }
      if (resolved.viewer === "google") {
        await this.downloadLabFileManagerPdf(fileId);
        return;
      }
      this.labFileViewKey = null;
      this.labFileViewBase64 = resolved.payload;
      this.labFileViewType = resolved.viewer;
      this.modalService.open(this.labFileManagerViewModal, {
        size: "lg",
        windowClass: "fullscreen",
      });
      // Ensure opener window comes to front when launched from print popup.
      window.focus();
      setTimeout(() => {
        this.labFileViewKey = `${fileId}-${Date.now()}`;
      }, 0);
    } catch (e) {
      console.error("viewLabFileManagerPdf", e);
      this.formValidationService.showFailerToast("Could not open file");
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  /** Maps API investigation rows to the table shape used by lab print HTML and the legacy print window. */
  private mapInvestigationResultsToLabPrintRows(
    results: any[],
    selectedInvestigationName: string,
  ): any[] {
    return (results || []).map((item) => {
      const hasParameterId =
        !!item.parameterId && item.parameterId !== this.emptyGuid;
      const mappedInvestigationName =
        this.investigationDisplayNameMap.get(item.investigationId) || "";
      const childInvestigationName =
        mappedInvestigationName ||
        item.investigationName ||
        item.investigation?.displayName ||
        item.investigation?.name ||
        "";
      const profileName =
        item.profileName ||
        item.profile?.displayName ||
        item.profile?.name ||
        selectedInvestigationName;
      const investigationName =
        childInvestigationName || selectedInvestigationName;
      const parameterName = hasParameterId
        ? item.investigation?.displayName || item.investigation?.name || ""
        : "";

      return {
        profileName,
        investigationName,
        parameterName,
        sampleNo: item.sampleNo || item.sampleNumber || "",
        resultValue: this.getResultValue(item),
        uomName: this.getResultUnit(item),
      };
    });
  }

  async openRadiologyRequisitionPrintFromDwb(event: Event) {
    if (event) {
      event.stopPropagation();
    }
    const patientId = this.item?.patientId;
    const appointmentId = this.item?.appointmentId;
    if (
      !patientId ||
      patientId === this.emptyGuid ||
      !appointmentId ||
      appointmentId === this.emptyGuid
    ) {
      this.formValidationService.showFailerToast(
        "Patient or visit information is missing",
      );
      return;
    }

    try {
      let invoiceId: string | undefined;
      if (this.billResponse?.value?.length > 0) {
        const inv = this.billResponse.value[0];
        invoiceId = inv.id ?? inv.Id;
      }
      if (!invoiceId) {
        const invRes =
          await this.sharedservice.getInviceByPatientIdAndAppointmentId(
            patientId,
            appointmentId,
          );
        const body = invRes?.body as any;
        if (Array.isArray(body) && body.length > 0) {
          invoiceId = body[0].id ?? body[0].Id;
        } else if (body && typeof body === "object") {
          invoiceId = body.id ?? body.Id;
        }
      }

      if (!invoiceId) {
        this.formValidationService.showFailerToast(
          "Billing data not found for this visit",
        );
        return;
      }

      const radiologyRes =
        await this.sharedservice.getRadiologyDetailsByInvoiceIdAndPatientId(
          patientId,
          invoiceId,
        );
      let list = this.normalizeRadiologyApiList(radiologyRes);

      // Invoice API returns 204 when no rows match CrNo + InvoiceId; radiology rows often
      // have a different or empty InvoiceId — fall back to list by patient (CrNo) only.
      if (list.length === 0) {
        const byPatientRes =
          await this.sharedservice.getRadiologyRequisitionsByPatientId(patientId);
        list = this.normalizeRadiologyApiList(byPatientRes);
        if (list.length > 0 && invoiceId) {
          const forInvoice = list.filter((row) =>
            this.sameGuid(row?.invoiceId ?? row?.InvoiceId, invoiceId),
          );
          if (forInvoice.length > 0) {
            list = forInvoice;
          }
        }
      }

      if (list.length === 0) {
        this.formValidationService.showFailerToast(
          "Radiology Service Data Not Found",
        );
        return;
      }

      const requisitionIds = list
        .map((x) => x?.id ?? x?.Id)
        .filter((id) => !!id)
        .map((id) => String(id));
      if (requisitionIds.length === 0) {
        this.formValidationService.showFailerToast(
          "Radiology Service Data Not Found",
        );
        return;
      }

      this.openRadiologyRequisitionModal(list);
    } catch (err) {
      console.error("openRadiologyRequisitionPrintFromDwb", err);
      this.formValidationService.showFailerToast(
        "Radiology Service Data Not Found",
      );
    }
  }

  private normalizeRadiologyApiList(
    res: { status?: number; body?: any } | null | undefined,
  ): any[] {
    if (!res || res.status === 204 || res.body == null) {
      return [];
    }
    const raw = res.body as any;
    if (Array.isArray(raw)) {
      return raw;
    }
    if (raw?.value && Array.isArray(raw.value)) {
      return raw.value;
    }
    if (raw && typeof raw === "object") {
      return [raw];
    }
    return [];
  }

  private sameGuid(a: unknown, b: string | undefined): boolean {
    if (a == null || b == null) {
      return false;
    }
    return String(a).toLowerCase() === String(b).toLowerCase();
  }

  private async bindRadiologyPrintMasterData(): Promise<void> {
    const [citiesRes, specRes, facilitiesRes] = await Promise.all([
      this.sharedservice.getStatetViseCityList("", ""),
      this.sharedservice.fetctOdataspecialityData("", ""),
      this.sharedservice.fetchFacilityListWithAddressExpand(),
    ]);
    this.radiologyPrintCityList = citiesRes?.value ?? [];
    const spec: any = specRes;
    this.radiologyPrintSpecialityData = spec?.value ?? (Array.isArray(spec) ? spec : []);
    this.radiologyPrintFacilityData = facilitiesRes?.value ?? [];
  }

  private cleanHtmlRadiology(html: string): string {
    let cleaned = html || "";
    cleaned = cleaned.replace(/class="MsoNormal"/g, "");
    cleaned = cleaned.replace(/<o:p>.*?<\/o:p>/g, "");
    cleaned = cleaned.replace(/mso-[^:;">]+:[^;"]+;?/g, "");
    cleaned = cleaned.replace(/<p[^>]*><br><\/p>/g, "");
    cleaned = cleaned.replace(/<div><br><\/div>/g, "");
    cleaned = cleaned.replace(/margin-left:[^;"]+;/g, "margin-left:0;");
    cleaned = cleaned.replace(/text-indent:[^;"]+;/g, "");
    cleaned = cleaned.replace(/font-family:[^;"]+;/g, "font-family: Arial;");
    cleaned = cleaned.replace(/font-size:[^;"]+;/g, "font-size: 12pt;");
    return cleaned;
  }

  /**
   * @param targetWindow If provided (opened synchronously on user click), avoids popup blockers.
   */
  private openRadiologyLabStylePrintFromHtml(
    printHtml: string,
    targetWindow?: Window | null,
  ): void {
    const printWindow = targetWindow ?? window.open("", "_blank");
    if (!printWindow || printWindow.closed) {
      this.formValidationService.showFailerToast(
        "Unable to open print window. Allow pop-ups for this site and try again.",
      );
      return;
    }
    printWindow.document.open();
    printWindow.document.write(printHtml);
    printWindow.document.close();
    const triggerPrint = () => {
      setTimeout(() => {
        try {
          printWindow.focus();
          printWindow.print();
          printWindow.close();
        } catch {
          /* ignore */
        }
      }, 500);
    };
    if (printWindow.document.readyState === "complete") {
      triggerPrint();
    } else {
      printWindow.onload = triggerPrint;
    }
  }

  /** Inner HTML for one study (lab layout) — reused for multi-page merged print. */
  private buildRadiologyLabPrintBodyInnerHtml(row: any): string {
    const safeHtml = this.cleanHtmlRadiology(this.radiologyPrintHtmlString || "");
    const facilityLogoSrc =
      this.radiologyPrintFacilityRecord?.base64LogoString || "";
    const letterHeadSrc =
      this.radiologyPrintFacilityRecord?.base64LetterHead || "";
    const footerHeadSrc =
      this.radiologyPrintFacilityRecord?.base64FooterHead || "";
    const signatureSrc = this.radiologyPrintSignatureDoctorUrl || "";

    const headerHtml = letterHeadSrc
      ? `<img src="${letterHeadSrc}" style="width:100%;height:90px;" />`
      : facilityLogoSrc
        ? `<div style="display:flex;align-items:flex-start;margin-bottom:5px;">
             <img src="${facilityLogoSrc}" style="width:150px;height:100px;margin-right:20px;" />
             <div style="text-align:right;flex:1;">
               <h3 style="margin:0;font-size:16pt;font-weight:bold;">${row.facility2 || ""}</h3>
               <p style="margin:2px 0;font-size:12pt;">${row.address1 || ""}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.address2 || ""}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.city2 || ""}</p>
             </div>
           </div>`
        : "";

    const p = this.radiologyPrintPatientPatregi;
    const patientName = `${p?.firstName || ""} ${p?.middleName || ""} ${p?.lastName || ""}`.trim();

    return `
  <div class="print-header">${headerHtml}</div>
  <div class="patient-info">
    <table class="patient-details-table">
      <tr>
        <td class="label"><strong>Patient Name</strong></td><td class="colon">:</td>
        <td class="value">${patientName}</td>
        <td class="label"><strong>Registration on</strong></td><td class="colon">:</td>
        <td class="value">${row.registrationOn || ""}</td>
      </tr>
      <tr>
        <td class="label"><strong>Age/Gender</strong></td><td class="colon">:</td>
        <td class="value">${row.age || ""}</td>
        <td class="label"><strong>Approved on</strong></td><td class="colon">:</td>
        <td class="value">${row.approvedOn || ""}</td>
      </tr>
      <tr>
        <td class="label"><strong>Requisition ID</strong></td><td class="colon">:</td>
        <td class="value">${row.visitNumberId || ""}</td>
        <td class="label"><strong>Printed on</strong></td><td class="colon">:</td>
        <td class="value">${row.curDate || ""}</td>
      </tr>
      <tr>
        <td class="label"><strong>Referred By</strong></td><td class="colon">:</td>
        <td class="value">${row.doctorName || ""}</td>
        <td colspan="3"></td>
      </tr>
    </table>
  </div>
  <div class="service-title"><h4>${row.service || ""}</h4></div>
  <div class="report-content">${safeHtml}</div>
  <div class="report-end"><p>---------- End Of Report ----------</p></div>
  ${row.doctorName ? `<div class="signature-section">
    ${signatureSrc ? `<div><img src="${signatureSrc}" class="signature-img" /></div>` : ""}
    <div class="doctor-info">
      <strong>${row.doctorName || ""}</strong><br>
      ${row.doctorDegree ? `<span>${row.doctorDegree}</span><br>` : ""}
      ${row.specialityName ? `<span>(${row.specialityName})</span>` : ""}
      ${row.registration ? `<span>(${row.registration})</span>` : ""}
    </div>
  </div>` : ""}
  <div class="printpage-footer">
    ${footerHeadSrc ? `<img src="${footerHeadSrc}" class="footer-img" />` : ""}
  </div>`;
  }

  private getRadiologyLabPrintMergedDocumentCss(): string {
    return `
  @page { size: A4; margin: 10mm 10mm 30mm 10mm; }
  body { font-family: 'Open Sans', Arial, sans-serif; font-size: 12pt; line-height: 1.4; margin: 0; padding: 15px; color: #333; }
  .radiology-report-sheet { page-break-after: always; break-after: page; }
  .radiology-report-sheet:last-of-type { page-break-after: auto; break-after: auto; }
  .print-header { margin-bottom: 10px; }
  .patient-info { margin-bottom: 15px; border: 1px solid #ddd; padding: 5px 7px; }
  .patient-details-table { width: 100%; font-size: 12px; border-collapse: collapse; }
  .patient-details-table td { padding: 4px 6px; vertical-align: top; }
  .patient-details-table .label { font-weight: bold; width: 12%; white-space: nowrap; }
  .patient-details-table .colon { width: 2%; text-align: center; }
  .patient-details-table .value { width: 30%; padding-left: 10px; }
  .service-title { text-align: center; margin: 8px 0; font-weight: bold; }
  .report-content { width: 100%; margin-top: 10px; }
  .report-end { text-align: center; margin: 20px 0; font-weight: bold; }
  .signature-section { margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
  .signature-img { width: 150px; height: 50px; }
  .doctor-info { text-align: right; font-size: 11pt; }
  .printpage-footer { text-align: center; font-size: 10pt; padding-top: 4px; border-top: 1px solid #ddd; margin-top: 20px; }
  .footer-img { width: 100%; height: 60px; margin-top: 4px; }
  p, h1, h2, h3, h4, h5, h6, table, pre { page-break-inside: avoid; break-inside: avoid; }`;
  }

  /** One or more full reports in a single document (multiple studies → multiple pages). */
  private wrapRadiologyLabPrintDocuments(bodyInnerFragments: string[]): string {
    const sheets = bodyInnerFragments
      .map((inner) => `<div class="radiology-report-sheet">${inner}</div>`)
      .join("");
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Radiology Reports</title>
<style>${this.getRadiologyLabPrintMergedDocumentCss()}
</style>
</head><body>${sheets}</body></html>`;
  }

  /**
   * Same output as lab `RadiologyRequistionsComponent.printRadiologyReport` (letterhead, patient box, result HTML, signature, footer).
   */
  private printRadiologyReportLabStyle(
    row: any,
    targetWindow?: Window | null,
  ): void {
    const html = this.wrapRadiologyLabPrintDocuments([
      this.buildRadiologyLabPrintBodyInnerHtml(row),
    ]);
    this.openRadiologyLabStylePrintFromHtml(html, targetWindow);
  }

  private async populateRadiologyLabPrintStateForRequisitionId(
    requisitionId: string,
    decoded: any,
  ): Promise<any> {
    const responseRadiology =
      await this.sharedservice.getRadiologyRequisitionById(requisitionId);
    const row: any = { ...responseRadiology };

    if (decoded.employeeId && decoded.employeeId !== this.emptyGuid) {
      const referredByResponse =
        await this.sharedservice.getEmployeeWithPrefixListForRadiologyPrint();
      const printedByData = (referredByResponse || []).filter(
        (x: any) => x.id == decoded.employeeId,
      );
      row.printBy = printedByData[0]
        ? printedByData[0].displayName
        : decoded.idp;
      row.currentdate = this.datepipe.transform(
        new Date(),
        this.common.dateTimepipeFormat,
      );
      row.radiologyStatus = "PRINT";
    }

    const res: any = await this.sharedservice.getPatientregistration(row.crNo);
    this.radiologyPrintPatientPatregi = res.patregi;
    row.age = this.common.CalculateAgeGender(
      this.radiologyPrintPatientPatregi.dob,
      this.radiologyPrintPatientPatregi.gender,
    );

    this.radiologyPrintHtmlString = responseRadiology.resultData;
    row.service = responseRadiology.name;
    row.approvedOn = this.datepipe.transform(
      new Date(responseRadiology.certifyDateTime),
      this.common.dateTimepipeFormat,
    );
    row.registrationOn = this.datepipe.transform(
      new Date(responseRadiology.entryDateTime),
      this.common.dateTimepipeFormat,
    );
    row.curDate = this.datepipe.transform(
      new Date(),
      this.common.dateTimepipeFormat,
    );
    row.visitNumberId = responseRadiology.code;

    if (responseRadiology.doctorId) {
      const doctor = await this.sharedservice.getEmployee(
        responseRadiology.doctorId,
      );
      row.doctorName = doctor?.name || "";
      row.registration = doctor?.code || "";
    } else {
      row.doctorName = "";
      row.registration = "";
    }

    const employeeResponse =
      decoded.employeeId && decoded.employeeId !== this.emptyGuid
        ? await this.sharedservice.getEmployee(decoded.employeeId)
        : null;

    if (employeeResponse?.employeeProfessionalDetail != null) {
      const epd = employeeResponse.employeeProfessionalDetail;
      if (
        epd.designation === this.emptyGuid ||
        epd.designation === undefined
      ) {
        row.designationName = "";
      } else {
        row.designationName = epd.designation;
      }
      if (employeeResponse.employeeEducationDetail?.length > 0) {
        row.doctorDegree = "";
        employeeResponse.employeeEducationDetail.forEach((element: any) => {
          row.doctorDegree += element.degree + ", ";
        });
      }
    }

    if (employeeResponse?.employeeProfessionalDetail != null) {
      const epd = employeeResponse.employeeProfessionalDetail;
      if (
        epd.specialityId === this.emptyGuid ||
        epd.specialityId === undefined
      ) {
        row.specialityName = "";
      } else if (this.radiologyPrintSpecialityData?.length) {
        const sp = this.radiologyPrintSpecialityData.find(
          (x) => x.id === epd.specialityId,
        );
        row.specialityName = sp?.displayName || "";
      }
    }

    this.radiologyPrintSignatureDoctorUrl = "";
    if (employeeResponse?.employeeBiometrics != null) {
      const Signature = employeeResponse.employeeBiometrics.find(
        (x: any) => x.biometricsType == "SIGNATURE",
      );
      if (Signature?.filePath) {
        try {
          const SignaturePath = JSON.parse(Signature.filePath);
          if (SignaturePath?.ImagePath) {
            row.isSign = true;
            this.radiologyPrintSignatureDoctorUrl = SignaturePath.ImagePath;
            row.SignatureImageSing = this.sanitizer.bypassSecurityTrustUrl(
              this.radiologyPrintSignatureDoctorUrl,
            );
          } else {
            row.isSign = false;
          }
        } catch {
          row.isSign = false;
        }
      } else {
        row.SignatureImageSing = null;
        row.isSign = false;
      }
    }

    const fac = this.radiologyPrintFacilityData.find(
      (x: any) => x.id === row.facilityId,
    );
    if (fac?.facilityAddress) {
      row.facility2 = fac.displayName;
      row.address1 = fac.facilityAddress.addressLine1;
      row.address2 = fac.facilityAddress.addressLine2;
      const cities = this.radiologyPrintCityList.find(
        (x) => x.id === fac.facilityAddress.city,
      );
      row.city2 = cities
        ? `${cities.displayName},${fac.facilityAddress.zipcode || ""},${fac.facilityAddress.emailId || ""}`
        : "";
      row.email2 = fac.facilityAddress.emailId;
    }

    const facilityResponse = await this.sharedservice.getFacility(row.facilityId);
    this.radiologyPrintFacilityRecord = facilityResponse;
    if (facilityResponse.base64LogoString != null) {
      this.radiologyPrintFacilityRecord.facilityLogo =
        this.sanitizer.bypassSecurityTrustUrl(
          facilityResponse.base64LogoString,
        );
    }
    if (facilityResponse.base64LetterHead) {
      row.facilityImage = this.sanitizer.bypassSecurityTrustUrl(
        facilityResponse.base64LetterHead,
      );
    } else {
      row.facilityImage = "";
    }
    if (facilityResponse.base64FooterHead) {
      row.footerImage = this.sanitizer.bypassSecurityTrustUrl(
        facilityResponse.base64FooterHead,
      );
    } else {
      row.footerImage = "";
    }

    row.currentdate = this.datepipe.transform(
      new Date(),
      this.common.dateTimepipeFormat,
    );
    row.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(
      this.radiologyPrintFacilityRecord.facilityLogo,
    );

    return row;
  }

  /** Merge all studies into one print preview (one dialog, multiple pages). */
  async printRadiologyReportsDwBByRequisitionIds(
    requisitionIds: string[],
    preOpenedWindow?: Window | null,
  ): Promise<void> {
    if (!requisitionIds?.length) {
      return;
    }
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const token = localStorage.getItem("access_token");
      let decoded: any = {};
      try {
        decoded = jwt_decode(token || "") as any;
      } catch {
        /* ignore */
      }

      const fragments: string[] = [];
      for (const rid of requisitionIds) {
        try {
          const row = await this.populateRadiologyLabPrintStateForRequisitionId(
            rid,
            decoded,
          );
          if (row) {
            fragments.push(this.buildRadiologyLabPrintBodyInnerHtml(row));
          }
        } catch (e) {
          console.error("printRadiologyReportsDwBByRequisitionIds", rid, e);
        }
      }

      if (fragments.length === 0) {
        if (preOpenedWindow && !preOpenedWindow.closed) {
          preOpenedWindow.close();
        }
        this.formValidationService.showFailerToast(
          "Radiology Service Data Not Found",
        );
        return;
      }

      const html = this.wrapRadiologyLabPrintDocuments(fragments);
      this.openRadiologyLabStylePrintFromHtml(html, preOpenedWindow);
    } catch (e) {
      if (preOpenedWindow && !preOpenedWindow.closed) {
        preOpenedWindow.close();
      }
      console.error("printRadiologyReportsDwBByRequisitionIds", e);
      this.formValidationService.showFailerToast(
        "Radiology Service Data Not Found",
      );
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  async printRadiologyReportDwBByRequisitionId(
    requisitionId: string,
    preOpenedWindow?: Window | null,
  ): Promise<void> {
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const token = localStorage.getItem("access_token");
      let decoded: any = {};
      try {
        decoded = jwt_decode(token || "") as any;
      } catch {
        /* ignore */
      }

      const row = await this.populateRadiologyLabPrintStateForRequisitionId(
        requisitionId,
        decoded,
      );
      this.printRadiologyReportLabStyle(row, preOpenedWindow);
    } catch (e) {
      if (preOpenedWindow && !preOpenedWindow.closed) {
        preOpenedWindow.close();
      }
      console.error("printRadiologyReportDwBByRequisitionId", e);
      this.formValidationService.showFailerToast(
        "Radiology Service Data Not Found",
      );
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  /**
   * Opens radiology HTML report in the main app modal (same UX as Lab PDF View).
   * For printing, open a blank window synchronously on the user click, then pass it to
   * {@link printRadiologyReportDwBByRequisitionId} — otherwise the browser blocks pop-ups.
   */
  async openRadiologyReportInModalByRequisitionId(requisitionId: string): Promise<void> {
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const token = localStorage.getItem("access_token");
      let decoded: any = {};
      try {
        decoded = jwt_decode(token || "") as any;
      } catch {
        /* ignore */
      }
      const row = await this.populateRadiologyLabPrintStateForRequisitionId(
        requisitionId,
        decoded,
      );
      const html = this.wrapRadiologyLabPrintDocuments([
        this.buildRadiologyLabPrintBodyInnerHtml(row),
      ]);
      this.radiologyReportModalRequisitionId = requisitionId;
      this.radiologyReportModalKey = null;
      this.radiologyReportModalHtml =
        this.sanitizer.bypassSecurityTrustHtml(html);
      this.modalService.open(this.radiologyReportViewModal, {
        size: "lg",
        windowClass: "radiology-report-modal",
      });
      window.focus();
      setTimeout(() => {
        this.radiologyReportModalKey = `${requisitionId}-${Date.now()}`;
      }, 0);
    } catch (e) {
      console.error("openRadiologyReportInModalByRequisitionId", e);
      this.formValidationService.showFailerToast(
        "Radiology Service Data Not Found",
      );
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  printRadiologyModalContent(): void {
    const id = this.radiologyReportModalRequisitionId;
    if (!id) {
      return;
    }
    const pw = window.open("", "_blank");
    if (!pw || pw.closed) {
      this.formValidationService.showFailerToast(
        "Unable to open print window. Allow pop-ups for this site and try again.",
      );
      return;
    }
    try {
      pw.document.open();
      pw.document.write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Loading</title></head><body style="font-family:Arial,sans-serif;padding:20px;">Preparing report…</body></html>',
      );
      pw.document.close();
    } catch {
      /* ignore */
    }
    void this.printRadiologyReportDwBByRequisitionId(id, pw);
  }

  async openLabRequisitionModal(
    requisitionData: any | null,
    pdfFiles?: any[],
  ) {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    this.currentPrintWindow = printWindow; // Store reference

    const currentDate = new Date();
    const formattedDate = this.datepipe.transform(currentDate, 'dd/MM/yyyy');
    const formattedTime = this.datepipe.transform(currentDate, 'hh:mm a');

    // Add message listener for investigation selection
    window.addEventListener('message', (event) => {
      if (event.data.type === 'INVESTIGATION_SELECTED') {
        this.handleInvestigationSelection(event.data.data);
      }
    });

    // Process test group data (map reused for PDF rows — investigation name column)
    const investigationMap = new Map<string, string>();
    let testGroupRows = '';
    if (requisitionData && requisitionData.requisitionorderEntryDtl) {
      // Collect all investigation IDs
      const investigationIds = requisitionData.requisitionorderEntryDtl
        .filter(test => test.investigationId)
        .map(test => test.investigationId);

      // Fetch all investigations in one call if there are IDs
      if (investigationIds.length > 0) {
        try {
          const investigationData = await this.sharedservice.fetchOdatainvestigationtenants(
            `id in (${investigationIds.join(',')})`,
            'id,name',
            true,
            []
          );
          if (investigationData && investigationData.value && investigationData.value.length > 0) {
            investigationData.value.forEach(inv => {
              investigationMap.set(inv.id, inv.name);
            });
          }
        } catch (error) {
          console.error('Error fetching investigation names:', error);
        }
      }

      for (let index = 0; index < requisitionData.requisitionorderEntryDtl.length; index++) {
        const test = requisitionData.requisitionorderEntryDtl[index];
        const rowClass = index % 2 === 0 ? 'even-row' : 'odd-row';
        const investigationName = investigationMap.get(test.investigationId) || 'N/A';

        const safeInvestigationName = (investigationName || '').replace(/'/g, "\\'");
        testGroupRows += `
          <tr class="${rowClass}" style="cursor: pointer;" onclick="selectTestRow('${requisitionData.id}', '${test.investigationId}', '${safeInvestigationName}', this)">
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">${index + 1}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${investigationName}</td>
          </tr>
        `;
      }
    } else {
      testGroupRows = '<tr><td colspan="2" style="padding: 8px; text-align: center;">No test groups available</td></tr>';
    }

    let pdfSectionHtml = "";
    if (pdfFiles && pdfFiles.length > 0) {
      let pdfInvLookup:
        | {
          byInvestigationId: Map<string, string>;
          fallbackName?: string;
        }
        | undefined;
      if (requisitionData?.requisitionorderEntryDtl?.length && investigationMap.size > 0) {
        const names = requisitionData.requisitionorderEntryDtl
          .map((t) => investigationMap.get(t.investigationId))
          .filter((n): n is string => !!n && n !== "N/A");
        const uniq: string[] = Array.from(new Set(names));
        pdfInvLookup = {
          byInvestigationId: investigationMap,
          fallbackName: uniq.length === 1 ? uniq[0] : undefined,
        };
      } else if (investigationMap.size > 0) {
        pdfInvLookup = { byInvestigationId: investigationMap };
      }
      const pdfRows = this.prepareLabFileManagerPdfRowsHtml(pdfFiles, pdfInvLookup);
      if (pdfRows) {
        pdfSectionHtml = `
        <div class="section" style="margin-top: 20px;">
          <div class="section-title">PDF documents</div>
          <p class="hint no-print">Patient file manager — PDF documents. Use <strong>View</strong> to open in a new tab, or <strong>Download</strong> to save.</p>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header" style="width: 56px;">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
                <th class="test-group-header">File name</th>
              </tr>
            </thead>
            <tbody>
              ${pdfRows}
            </tbody>
          </table>
        </div>`;
      }
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Report - ${this.item.firstName || ''} ${this.item.lastName || ''}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
            display:none;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          .test-group-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            border: 1px solid #ddd;
          }
          .test-group-header {
            background-color: #4267B2;
            color: white;
            padding: 8px;
            text-align: left;
            font-weight: bold;
          }
          .even-row {
            background-color: #f9f9f9;
          }
          .odd-row {
            background-color: #ffffff;
          }
          .even-row:hover, .odd-row:hover {
            background-color: #e3f2fd;
          }
          .selected-row {
            background-color: #938b8d !important;
            color: white;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
          .hint {
            color: #555;
            font-size: 13px;
            margin-bottom: 16px;
          }
          .file-row-inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
          }
          .file-name-text {
            flex: 1;
            min-width: 120px;
            word-break: break-word;
          }
          .file-row-actions {
            display: flex;
            gap: 6px;
            flex-shrink: 0;
          }
          .row-action-btn {
            font-size: 12px;
            padding: 4px 10px;
            border-radius: 4px;
            border: 1px solid #4267B2;
            background: #fff;
            color: #4267B2;
            cursor: pointer;
            font-family: Arial, sans-serif;
          }
          .row-action-btn:hover {
            background: #e3f2fd;
          }
          .row-action-dl {
            border-color: #5a6268;
            color: #444;
          }
          .row-action-dl:hover {
            background: #eee;
          }
          .row-action-view {
            border-color: #4267B2;
            color: #4267B2;
          }
          .row-action-view:hover {
            background: #e3f2fd;
          }
        </style>
        <script>
          function selectTestRow(requisitionId, investigationId, investigationName, rowElement) {
            // Remove previous selection
            const previousSelected = document.querySelector('.selected-row');
            if (previousSelected) {
              previousSelected.classList.remove('selected-row');
            }
            
            // Add selection to current row
            rowElement.classList.add('selected-row');
            
            // Call API with requisitionId and investigationId
            callInvestigationResultAPI(requisitionId, investigationId, investigationName);
          }
          
          function callInvestigationResultAPI(requisitionId, investigationId, investigationName) {
            // You can implement the API call here or send message to parent window
            console.log('Selected:', { requisitionId, investigationId, investigationName });
            
            // Show loading in results table
            const resultsTableBody = document.getElementById('resultsTableBody');
            if (resultsTableBody) {
              resultsTableBody.innerHTML = '<tr class="even-row"><td colspan="7" style="padding: 20px; text-align: center; color: #666; font-style: italic;">Loading results...</td></tr>';
            }
            
            // Send message to parent window
            if (window.opener && window.opener.handleInvestigationSelection) {
              window.opener.handleInvestigationSelection({ requisitionId, investigationId, investigationName });
            } else if (window.opener) {
              window.opener.postMessage({
                type: 'INVESTIGATION_SELECTED',
                data: { requisitionId, investigationId, investigationName }
              }, '*');
            }
          }
          
          // Function to populate results table (called from parent window)
          function populateResultsTable(results, investigationName) {
            const resultsTableBody = document.getElementById('resultsTableBody');
            const sectionTitle = document.querySelector('#dwbInvestigationResultsSection .section-title');
            
            if (sectionTitle) {
              sectionTitle.textContent = investigationName || 'Investigation Results';
            }
            
            if (!resultsTableBody) return;
            
            if (!results || results.length === 0) {
              resultsTableBody.innerHTML = '<tr class="even-row"><td colspan="7" style="padding: 20px; text-align: center; color: #666; font-style: italic;">No result records</td></tr>';
              return;
            }
            
            let tableRows = '';

            results.forEach((item, index) => {
              const rowClass = index % 2 === 0 ? 'even-row' : 'odd-row';
              tableRows += \`
                <tr class="\${rowClass}">
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">\${index + 1}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">\${item.profileName || ''}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">\${item.investigationName || ''}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">\${item.parameterName || ''}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">\${item.sampleNo || ''}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">\${item.resultValue || ''}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">\${item.uomName || ''}</td>
                </tr>
              \`;
            });
            
            resultsTableBody.innerHTML = tableRows;
          }
        </script>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>
        
        <div class="header">
          <h1>Investigation Report</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
          <p>Request No: ${requisitionData?.code || 'N/A'}</p>
        </div>

        <div class="section" style="display:none">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.item.firstName || ''} ${this.item.middleName || ''} ${this.item.lastName || ''}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${this.item?.displayCode || 'N/A'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Consultant:</div>
            <div class="info-value">${this.item?.doctorName || 'N/A'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Status:</div>
            <div class="info-value">${requisitionData?.invoiceStatus || ''}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Test Group Name</div>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
              </tr>
            </thead>
            <tbody>
              ${testGroupRows}
            </tbody>
          </table>
        </div>

        <div class="section" id="dwbInvestigationResultsSection" style="margin-top: 20px;">
          <div class="section-title">Investigation Results</div>
          <table class="test-group-table" id="resultsTable">
            <thead>
              <tr>
                <th class="test-group-header">Sr.No</th>
                <th class="test-group-header">Profile</th>
                <th class="test-group-header">Investigation</th>
                <th class="test-group-header">Parameter</th>
                <th class="test-group-header">SampleNo</th>
                <th class="test-group-header">Result</th>
                <th class="test-group-header">Uom</th>
              </tr>
            </thead>
            <tbody id="resultsTableBody">
              <tr class="even-row">
                <td colspan="7" style="padding: 20px; text-align: center; color: #666; font-style: italic;">No result records</td>
              </tr>
            </tbody>
          </table>
        </div>

        ${pdfSectionHtml}

        <div class="footer" style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd;">
          <!-- Footer content if needed -->
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  }

  async openRadiologyRequisitionModal(radiologyRequisitionData: any) {
    const allIds: string[] = (radiologyRequisitionData || [])
      .map((x: any) => x?.id ?? x?.Id)
      .filter((id: any) => !!id)
      .map((id: any) => String(id));

    (window as any).__dwbRadiologyLabPrint = (
      reqId: string,
      preOpened?: Window | null,
    ) => {
      void this.printRadiologyReportDwBByRequisitionId(reqId, preOpened);
    };
    (window as any).__dwbRadiologyPrintAll = (preOpened?: Window | null) => {
      if (allIds.length > 0) {
        void this.printRadiologyReportsDwBByRequisitionIds(
          allIds,
          preOpened,
        );
      }
    };
    (window as any).__dwbRadiologyLabViewModal = (reqId: string) => {
      void this.openRadiologyReportInModalByRequisitionId(reqId);
    };

    const printWindow = window.open("", "_blank", "width=800,height=600");
    this.currentPrintWindow = printWindow;

    const currentDate = new Date();
    const formattedDate = this.datepipe.transform(currentDate, "dd/MM/yyyy");
    const formattedTime = this.datepipe.transform(currentDate, "hh:mm a");

    let investigationRows = "";
    if (radiologyRequisitionData && radiologyRequisitionData.length > 0) {
      const investigationIds = radiologyRequisitionData
        .filter((item: any) => item.investigationId)
        .map((item: any) => item.investigationId);

      const investigationMap = new Map<string, string>();

      if (investigationIds.length > 0) {
        try {
          const investigationData =
            await this.sharedservice.fetchOdatainvestigationtenants(
              `id in (${investigationIds.join(",")})`,
              "id,name",
              true,
              [],
            );
          if (
            investigationData &&
            investigationData.value &&
            investigationData.value.length > 0
          ) {
            investigationData.value.forEach((inv: any) => {
              investigationMap.set(inv.id, inv.name);
            });
          }
        } catch (error) {
          console.error("Error fetching investigation names:", error);
        }
      }

      for (let index = 0; index < radiologyRequisitionData.length; index++) {
        const item = radiologyRequisitionData[index];
        const rowClass = index % 2 === 0 ? "even-row" : "odd-row";
        const investigationName =
          investigationMap.get(item.investigationId) || item.name || "N/A";
        const reqId = item.id ?? item.Id;
        if (!reqId) {
          continue;
        }
        investigationRows += `
          <tr class="${rowClass}" style="cursor: pointer;"
            onclick="openRadiologyStudyViewInApp('${reqId}', this)">
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">${index + 1}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${investigationName}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; white-space: nowrap;" class="no-print">
              <button type="button" class="row-action-btn row-action-view"
                onclick="event.stopPropagation(); openRadiologyStudyViewInApp('${reqId}', this.closest('tr'));">View</button>
              <button type="button" class="row-action-btn row-action-print"
                onclick="event.stopPropagation(); openRadiologyStudyPrintInApp('${reqId}', this.closest('tr'));">Print</button>
            </td>
          </tr>
        `;
      }
    } else {
      investigationRows =
        '<tr><td colspan="3" style="padding: 8px; text-align: center;">No investigations available</td></tr>';
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Radiology Report - ${this.item.firstName || ""} ${this.item.lastName || ""}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          .test-group-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            border: 1px solid #ddd;
          }
          .test-group-header {
            background-color: #4267B2;
            color: white;
            padding: 8px;
            text-align: left;
            font-weight: bold;
          }
          .even-row {
            background-color: #f9f9f9;
          }
          .odd-row {
            background-color: #ffffff;
          }
          .even-row:hover, .odd-row:hover {
            background-color: #e3f2fd;
          }
          .selected-row {
            background-color: #938b8d !important;
            color: white;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 12px;
            margin-right: 8px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
          .print-btn-secondary {
            background-color: #5a6268;
          }
          .print-btn-secondary:hover {
            background-color: #6c757d;
          }
          .hint {
            color: #555;
            font-size: 13px;
            margin-bottom: 16px;
          }
          .row-action-btn {
            font-size: 12px;
            padding: 4px 10px;
            border-radius: 4px;
            border: 1px solid #4267B2;
            background: #fff;
            color: #4267B2;
            cursor: pointer;
            font-family: Arial, sans-serif;
            margin-right: 6px;
          }
          .row-action-btn:hover {
            background: #e3f2fd;
          }
          .row-action-print {
            border-color: #5a6268;
            color: #444;
          }
          .row-action-print:hover {
            background: #eee;
          }
        </style>
        <script>
          function markRadiologyRowSelected(rowElement) {
            var prev = document.querySelector('.selected-row');
            if (prev) prev.classList.remove('selected-row');
            if (rowElement) rowElement.classList.add('selected-row');
          }
          function openRadiologyStudyViewInApp(requisitionId, rowElement) {
            markRadiologyRowSelected(rowElement);
            if (window.opener && window.opener['__dwbRadiologyLabViewModal']) {
              window.opener['__dwbRadiologyLabViewModal'](requisitionId);
              try { window.close(); } catch (e) {}
            }
          }
          function openRadiologyStudyPrintInApp(requisitionId, rowElement) {
            markRadiologyRowSelected(rowElement);
            var pw = window.open('', '_blank');
            if (!pw) {
              alert('Please allow pop-ups in your browser to print the radiology report.');
              return;
            }
            try {
              pw.document.open();
              pw.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Loading</title></head><body style="font-family:Arial,sans-serif;padding:20px;">Preparing report…</body></html>');
              pw.document.close();
            } catch (e) {}
            if (window.opener && window.opener['__dwbRadiologyLabPrint']) {
              window.opener['__dwbRadiologyLabPrint'](requisitionId, pw);
              try { window.close(); } catch (e) {}
            } else {
              try { pw.close(); } catch (e2) {}
            }
          }
        </script>
      </head>
      <body>
        <button type="button" class="print-btn no-print" onclick="window.print()">Print</button>
        <button type="button" class="print-btn print-btn-secondary no-print" onclick="(function(){ var pw=window.open('','_blank'); if(!pw){ alert('Please allow pop-ups in your browser.'); return; } try { pw.document.open(); pw.document.write('<!DOCTYPE html><html><head><meta charset=\\'utf-8\\'><title>Loading</title></head><body style=\\'font-family:Arial,sans-serif;padding:20px;\\'>Preparing all studies…</body></html>'); pw.document.close(); } catch(e) {} if(window.opener && window.opener['__dwbRadiologyPrintAll']){ window.opener['__dwbRadiologyPrintAll'](pw); } else { pw.close(); } })();">Print all studies</button>

        <div class="header">
          <h1>Radiology Report</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.item.firstName || ""} ${this.item.middleName || ""} ${this.item.lastName || ""}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${this.item?.displayCode || "N/A"}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Consultant:</div>
            <div class="info-value">${this.item?.doctorName || "N/A"}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Radiology studies (select one)</div>
          <p class="hint no-print">Click a row or <strong>View</strong> to open the report in the main window (same as Lab Report PDF view). Use <strong>Print</strong> for a quick print, or &quot;Print all studies&quot; to merge every study into one print.</p>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header" style="width: 56px;">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
                <th class="test-group-header" style="width: 190px;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${investigationRows}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    printWindow?.document.write(printContent);
    printWindow?.document.close();
  }

  handleRadiologyInvestigationSelection(data: any) {
    try {
      console.log('Selected radiology investigation:', data);
      // You can add additional handling here if needed
    } catch (error) {
      console.error('Error handling radiology investigation selection:', error);
      this.formValidationService.showFailerToast("Error processing radiology investigation selection");
    }
  }

  handleInvestigationSelection(data: { requisitionId: string, investigationId: string, investigationName?: string }) {
    try {
      // Call the lab-service API
      this.callInvestigationResultAPI(data.requisitionId, data.investigationId, data.investigationName);
    } catch (error) {
      console.error('Error handling investigation selection:', error);
      this.formValidationService.showFailerToast("Error processing investigation selection");
    }
  }

  private lastApiCall: { requisitionId: string, investigationId: string, timestamp: number } | null = null;
  private readonly API_DEBOUNCE_TIME = 500; // 500ms debounce
  investigationResults: any[] = [];
  selectedInvestigationName: string = '';
  private readonly emptyGuid = '00000000-0000-0000-0000-000000000000';
  private investigationDisplayNameMap = new Map<string, string>();
  currentPrintWindow: Window | null = null;

  /** Lab radiology print (same layout as lab-service radiology-requisitions print). */
  private radiologyPrintCityList: CommonDropdownModel[] = [];
  private radiologyPrintSpecialityData: CommonDropdownModel[] = [];
  private radiologyPrintFacilityData: any[] = [];
  private radiologyPrintPatientPatregi: any;
  private radiologyPrintHtmlString = "";
  private radiologyPrintFacilityRecord: any;
  private radiologyPrintSignatureDoctorUrl = "";

  async callInvestigationResultAPI(requisitionId: string, investigationId: string, investigationName?: string) {
    const now = Date.now();

    // Prevent duplicate calls within debounce time
    if (this.lastApiCall &&
      this.lastApiCall.requisitionId === requisitionId &&
      this.lastApiCall.investigationId === investigationId &&
      (now - this.lastApiCall.timestamp) < this.API_DEBOUNCE_TIME) {
      return;
    }

    this.lastApiCall = { requisitionId, investigationId, timestamp: now };

    try {
      if (investigationName) {
        this.selectedInvestigationName = investigationName;
      }
      const result = await this.sharedservice.getInvestigationResultList([investigationId], requisitionId);
      console.log('Investigation result:', result);

      if (result && result.length > 0) {
        this.investigationResults = result;
        await this.bindInvestigationNamesById(result);
        this.selectedInvestigationName =
          this.selectedInvestigationName ||
          result[0].profileName ||
          result[0].investigation?.displayName ||
          result[0].investigation?.name ||
          'Investigation Results';
        this.updatePrintContentWithResults();
      } else {
        this.formValidationService.showFailerToast("No Investigation Results Found");
      }
    } catch (error) {
      console.error('Error calling investigation result API:', error);
      this.formValidationService.showFailerToast("Failed to load Investigation Results. Please try again.");
    }
  }

  updatePrintContentWithResults() {
    if (!this.investigationResults.length) {
      // Clear results table if no data
      if (this.currentPrintWindow && !this.currentPrintWindow.closed) {
        try {
          const populateFunction = this.currentPrintWindow['populateResultsTable'];
          if (populateFunction) {
            populateFunction([], 'Investigation Results');
          }
        } catch (error) {
          console.error('Error clearing results table:', error);
        }
      }
      return;
    }

    const resultsData = this.mapInvestigationResultsToLabPrintRows(
      this.investigationResults,
      this.selectedInvestigationName || "",
    );

    // Update the static table in print window
    if (this.currentPrintWindow && !this.currentPrintWindow.closed) {
      try {
        const populateFunction = this.currentPrintWindow['populateResultsTable'];
        if (populateFunction) {
          populateFunction(resultsData, this.selectedInvestigationName);
        }
      } catch (error) {
        console.error('Error populating results table:', error);
      }
    }
  }

  private async bindInvestigationNamesById(results: any[]) {
    try {
      const uniqueInvestigationIds = Array.from(
        new Set(
          (results || [])
            .map((x) => x?.investigationId)
            .filter((id) => !!id && id !== this.emptyGuid)
        )
      );

      this.investigationDisplayNameMap.clear();
      if (!uniqueInvestigationIds.length) {
        return;
      }

      // Use investigation master first; in some payloads investigationtenants
      // returns parameter-level names for these ids.
      const filterByIds = `id in (${uniqueInvestigationIds.join(',')})`;
      const investigationMasterData = await this.sharedservice.getInvestigationList(
        filterByIds,
        'id,name,displayName',
        true
      );

      if (investigationMasterData?.value?.length) {
        investigationMasterData.value.forEach((inv) => {
          this.investigationDisplayNameMap.set(
            inv.id,
            inv.displayName || inv.name || ''
          );
        });
      }

      // Backfill missing ids from investigation tenants as fallback.
      const missingIds = uniqueInvestigationIds.filter(
        (id) => !this.investigationDisplayNameMap.get(id)
      );
      if (missingIds.length) {
        const investigationTenantData = await this.sharedservice.fetchOdatainvestigationtenants(
          `id in (${missingIds.join(',')})`,
          'id,name,displayName',
          true,
          []
        );

        if (investigationTenantData?.value?.length) {
          investigationTenantData.value.forEach((inv) => {
            this.investigationDisplayNameMap.set(
              inv.id,
              inv.displayName || inv.name || ''
            );
          });
        }
      }
    } catch (error) {
      console.error('Error binding investigation name map:', error);
      this.formValidationService.showFailerToast("Error loading investigation names");
    }
  }

  getTestParameterName(item: any): string {
    // First check if there's a direct parameter name in the item
    if (item.parameterName) {
      return item.parameterName;
    }

    // Check if this is a parameter-level result with investigation details
    if (item.investigation?.displayName && item.parameterId && item.parameterId !== '00000000-0000-0000-0000-000000000000') {
      return item.investigation.displayName;
    }

    // Check if there are sub-parameters in the investigation
    if (item.investigation?.resultEntryConfigurationDetail?.resultEntryParameter?.length > 0) {
      const param = item.investigation.resultEntryConfigurationDetail.resultEntryParameter[0];
      return param.investigation?.displayName || param.investigation?.name || param.parameterName || param.name || 'Parameter';
    }

    // Fallback to investigation name or generic parameter
    return item.investigation?.displayName || item.investigation?.name || 'Lab Parameter';
  }

  getResultValue(item: any): string {
    if (item.resultType === 'CODEDELEMENT') {
      // Find the coded element value
      const codedElements = item.investigation?.resultEntryConfigurationDetail?.resultEntryCodedElement;
      if (codedElements && item.result) {
        const selectedElement = codedElements.find(el => el.codedElement === item.result);
        if (selectedElement) {
          // Prefer human-readable value for print when available.
          const selectedDisplayName = selectedElement.displayName || selectedElement.name;
          if (selectedDisplayName) {
            return selectedDisplayName;
          }
        }

        // Fallback: lookup coded value text from master coded data list by id/guid.
        if (this.CodedDataList?.length) {
          const code = this.CodedDataList.find(
            (x) => x?.id === item.result || x?.codedElement === item.result
          );
          if (code) {
            return code.displayName || code.name || item.result;
          }
        }
        return item.result;
      }
    }
    return item.result || 'N/A';
  }

  getResultUnit(item: any): string {
    if (item.uom && item.uom !== '00000000-0000-0000-0000-000000000000') {
      const found = this.uomData.find((x) => x.id === item.uom);
      if (found) {
        return found.displayName;
      }
    }
    // return item.investigation?.resultEntryConfigurationDetail?.uom || '';
  }

  // getResultRange(item: any): string {
  //   const referenceRanges = item.investigation?.resultEntryConfigurationDetail?.resultEntryReferenceRange;
  //   if (referenceRanges && referenceRanges.length > 0) {
  //     const range = referenceRanges[0];
  //     return `${range.minValue || ''} - ${range.maxValue || ''}`;
  //   }
  //   return '';
  // }

  bindSoapnoteHistory() {
    this.soapNotesHistroyData = [];
    this.summaryReportData.historySummaryData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.sharedservice
        .getAllHistoryRecords(
          this.filter,
          this.item.patientId,
          this.item.appointmentId,
          "",
        )
        .then((response: any) => {
          // this.AllHistoryData = response.body[0];

          this.AllHistoryData = response.body.sort(
            (a, b) =>
              new Date(b.soapNotesTime).getTime() -
              new Date(a.soapNotesTime).getTime(),
          );

          this.AllHistoryData = this.AllHistoryData[0];
          // this.soapNotesHistroyService
          //   .getByPatientIdVisitNumberId(this.item.patientId, this.item.appointmentId)
          //   .then((response) => {
          this.soapNotesHistroyData = [];
          this.summaryReportData.historySummaryData = [];
          if (this.AllHistoryData)
            this.soapNotesHistroyDataEdit = this.AllHistoryData;
          if (this.AllHistoryData && this.soapNotesHistroyDataEdit != null) {
            this.soapNotesHistroyData.push(this.AllHistoryData);
          } else {
            this.soapNotesHistroyData = [];
            this.soapNotesHistroyDataEdit = new SoapNotesHistroyModel();
            this.summaryReportData.historySummaryData = [];
          }
          this.summaryReportData.historySummaryData = this.soapNotesHistroyData;
          if (this.summaryReportData.historySummaryData.length > 0) {
            this.alterSummaryVarible(
              this.portletDetail.histories,
              "historySummary",
            );
          }
        });
    }
  }

  bindPatientImages(): Promise<any> {
    this.captureData = [];
    return new Promise((resolve) => {
      if (
        this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
        this.item.patientId != undefined &&
        this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
        this.item.appointmentId != undefined
      ) {
        this.patientImageService
          .getPatientImageData(this.item.patientId, this.item.appointmentId)
          .then((response) => {
            if (response) {
              this.captureData = response;
            }
            // this.patientImages.emit(this.captureData);
          });
      }
    });
  }

  bindSubjective(): Promise<any> {
    this.subjectiveObjectiveData = [];
    this.summaryReportData.subData = undefined;
    this.summaryReportData.objData = undefined;
    return new Promise((resolve) => {
      if (
        this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
        this.item.patientId != undefined &&
        this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
        this.item.appointmentId != undefined
      ) {
        this.subjectiveObjectiveService
          .getByPatientIdVisitNumberId(
            this.item.patientId,
            this.item.appointmentId,
          )
          .then((response) => {
            this.subjectiveObjectiveData = [];
            this.summaryReportData.subData = undefined;
            this.summaryReportData.objData = undefined;
            if (response) {
              this.subjectiveObjectiveDataEdit = response;
              if (this.subjectiveObjectiveDataEdit != null) {
                this.subjectiveObjectiveData.push(response);
              } else {
                this.subjectiveObjectiveData = [];
                this.subjectiveObjectiveDataEdit =
                  new SubjectiveObjectiveModel();
              }
              if (response.subjectiveDetail == null)
                response.subjectiveDetail = "";
              if (response.objectiveDetail == null)
                response.objectiveDetail = "";
              this.summaryReportData.subData = response.subjectiveDetail;
              this.summaryReportData.objData = response.objectiveDetail;
              if (
                this.summaryReportData.subData ||
                this.summaryReportData.objData
              ) {
                this.alterSummaryVarible(
                  this.portletDetail.subjectiveObjective,
                  "subObjSummary",
                );
              }
              resolve(this.subjectiveObjectiveDataEdit);
            } else {
              this.subjectiveObjectiveData = [];
              this.summaryReportData.subData = undefined;
              this.summaryReportData.objData = undefined;
              this.subjectiveObjectiveDataEdit = new SubjectiveObjectiveModel();
              resolve(null);
            }
          })
          .catch((reason) => {
            resolve(null);
          });
      } else {
        // No patient/appointment context yet; treat as "no subjective/objective" (prevents Promise from hanging).
        resolve([]);
      }
    });
  }

  async getOrderDetailsRecord(rountNoteNo?) {
    if (this.visitType == "INPATIENT" && rountNoteNo != undefined) {
      await this.getRoundNoteNoList(rountNoteNo);
    }
    this.medicationdetails = [];
    this.otherOrderItemDetails = [];
    this.soapNotesCommon.consumableData = [];
    this.summaryReportData.consumableData = [];
    this.summaryReportData.medicationdetails = [];
    this.summaryReportData.otherOrderItemDetails = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.item.portletDetails = [];
      let patConsSeqId =
        this.roundNote?.id ?? "00000000-0000-0000-0000-000000000000";
      if (
        this.visitType == "INPATIENT" &&
        this.item?.serialized &&
        patConsSeqId == "00000000-0000-0000-0000-000000000000"
      ) {
        this.medicationdetails = [];
        this.otherOrderItemDetails = [];
        this.soapNotesCommon.consumableData = [];
        this.summaryReportData.consumableData = [];
        this.summaryReportData.medicationdetails = [];
        this.summaryReportData.otherOrderItemDetails = [];
        return;
      } else {
        this.sharedservice
          .getOrderByPatientIdVisitNumberMultiOrder(
            this.item.patientId,
            this.item.appointmentId,
            patConsSeqId,
          )
          .then((response: any) => {
            this.medicationdetails = [];
            this.otherOrderItemDetails = [];
            this.soapNotesCommon.consumableData = [];
            this.summaryReportData.consumableData = [];
            this.summaryReportData.medicationdetails = [];
            this.summaryReportData.otherOrderItemDetails = [];
            response.forEach((rootelement) => {
              this.medicationData = rootelement;

              if (
                this.medicationData &&
                this.medicationData.orderdetails.length > 0
              ) {
                let medicationRecord = this.medicationData.orderdetails.filter(
                  (x) => x.moduleName == "Drugs" || x.moduleName == "IV Fluids",
                );
                if (medicationRecord.length > 0) {
                  var moduleIds = medicationRecord
                    ? medicationRecord.map((k) => k.moduleId)
                    : undefined;
                  // this.medicationdetails = [];
                  // this.otherOrderItemDetails = [];
                  // this.soapNotesCommon.consumableData = [];
                  // this.summaryReportData.consumableData = [];
                  // this.summaryReportData.medicationdetails = [];
                  // this.summaryReportData.otherOrderItemDetails = [];
                  medicationRecord = this.sortList(medicationRecord);
                  this.bindMedicationData(moduleIds).then(() => {
                    medicationRecord.forEach((element: OrderdetailModel) => {
                      var medData = JSON.parse(element.otherDetail);
                      var genericparam = "";
                      this.sharedservice
                        .getDrug(element.moduleId)
                        .then((response) => {
                          if (response != null) {
                            if (response["drugDetails"].length > 0) {
                              var strengthparam = "";
                              var uomIds = response["drugDetails"]
                                ? response["drugDetails"].map(
                                  (k) => k.strengthUom,
                                )
                                : undefined;
                              this.bindUomData(uomIds).then(() => {
                                response["drugDetails"].forEach(
                                  (element: any) => {
                                    let stengthtemp = strengthparam
                                      ? strengthparam + " / "
                                      : " ";
                                    strengthparam =
                                      stengthtemp + element.strength;

                                    let value = "";
                                    let strengthUomName;
                                    const genericName =
                                      this.druggenericList.find(
                                        (x) => x.id === element.genericCode,
                                      );
                                    if (genericName) {
                                      value = genericName.displayName;
                                    }
                                    const strengthUom =
                                      this.strengthUomData.find(
                                        (x) => x.id === element.strengthUom,
                                      );
                                    if (strengthUom) {
                                      strengthUomName = strengthUom.displayName;
                                    }
                                    let generictemp = genericparam
                                      ? genericparam + " , "
                                      : "";
                                    genericparam =
                                      generictemp +
                                      (value +
                                        " " +
                                        element.strength +
                                        strengthUomName);
                                  },
                                );
                                medData.drugName = "(" + genericparam + ")";
                              });
                            }
                          }
                        });

                      if (this.medicationList) {
                        var data = this.medicationList.find(
                          (x) => x.id == element.moduleId,
                        );
                        if (data) {
                          medData.orderItemName = data.displayName;
                          medData.MedicationName = medData.orderItemName;
                          ///medData.drugGenDipsplay = "(" + medData.displayMedication.split("(")[1];
                        }
                        medData.frequencyadddata =
                          this.soapNotesCommon.frequencymastersData.find(
                            (x) => x.id === medData.frequency,
                          )?.displayName;
                        medData.directionadddata =
                          this.soapNotesCommon.directionmastersData.find(
                            (x) => x.id === medData.directions,
                          )
                            ? this.soapNotesCommon.directionmastersData.find(
                              (x) => x.id === medData.directions,
                            ).name
                            : "";
                        medData.durationadddata =
                          this.soapNotesCommon.durationmastersData.find(
                            (x) => x.id === medData.duration,
                          )?.name;

                        medData.directions = medData.directionadddata;
                        medData.duration = medData.durationadddata;

                        var frequency =
                          this.soapNotesCommon.frequencymastersData.find(
                            (x) => x.id == medData.frequency,
                          );
                        if (frequency) {
                          medData.frequency = frequency.name;
                        }
                        var DrugFormaadData =
                          this.soapNotesCommon.DrugFormData.find(
                            (x) => x.id == medData.drugForm,
                          );
                        if (DrugFormaadData) {
                          medData.DrugFormdisplaydata =
                            DrugFormaadData.displayName;
                          medData.drugForm = DrugFormaadData.name;
                        }

                        var routeData =
                          this.soapNotesCommon.routeOfAdministrationData.find(
                            (x) => x.id == medData.routeOfAdministration,
                          );
                        if (routeData) {
                          medData.routeOfAdministrationData =
                            routeData.name.toUpperCase();
                          medData.routeOfAdministration =
                            medData.routeOfAdministrationData;
                        }

                        if (medData.dosage) {
                          this.dosageDisplay = medData.dosage;
                        } else {
                          this.dosageDisplay = "";
                        }

                        medData.freeTextSigDisplay =
                          +medData.intakeUnit +
                          " " +
                          this.dosageDisplay +
                          " " +
                          medData.DrugFormdisplaydata +
                          "  " +
                          medData.frequencyadddata;

                        var orderdate = this.datepipe.transform(
                          new Date(this.medicationData.orderDate),
                          this.commonmethod.datepipeFormat,
                        );
                        var startDate = this.datepipe.transform(
                          new Date(medData.startDateAndTime),
                          this.commonmethod.datepipeFormat,
                        );
                        if (
                          orderdate == "01/01/0001" ||
                          orderdate == "01-01-0001"
                        ) {
                          medData.startDateAndTime = "";
                        } else {
                          if (
                            orderdate == startDate ||
                            new Date(medData.startDateAndTime) <
                            new Date(this.medicationData.orderDate)
                          ) {
                            medData.startDateAndTime = "";
                          } else {
                            medData.startDateAndTime = "(" + startDate + ")";
                          }
                        }

                        medData.status = rootelement.orderStatus;
                        var totalQua = Number(medData.totalQuantity);
                        medData.totalQuantity = Number(totalQua.toFixed(2));

                        this.sharedservice
                          .OutpatientConfigurationsfetchOdata("", "*")
                          .then((response: any) => {
                            this.OutpatientConfigurations = response["value"];
                            if (this.OutpatientConfigurations.length > 0) {
                              this.ShowGenericName =
                                this.OutpatientConfigurations[0].showGenericName;
                              if (this.ShowGenericName == true) {
                                var medicationDispayName =
                                  medData.displayMedication.split("(")[1];
                                if (
                                  medicationDispayName == null ||
                                  medicationDispayName == undefined ||
                                  medicationDispayName == ""
                                ) {
                                  medData.drugGenDipsplay = "";
                                } else {
                                  medData.drugGenDipsplay =
                                    "(" + medicationDispayName;
                                }
                              }
                            }
                          });

                        if (
                          this.medicationdetails &&
                          this.medicationdetails.length > 0
                        ) {
                          if (medData.freeTextSig) {
                            const found = this.medicationdetails.find(
                              (x) => x.freeTextSig == medData.freeTextSig,
                            );
                            if (!found) {
                              this.medicationdetails.push(medData);
                            }
                          }
                        } else {
                          this.medicationdetails.push(medData);
                        }
                        // this.medicationdetails.push(medData);
                        this.summaryReportData.medicationdetails =
                          this.medicationdetails;
                        if (
                          this.summaryReportData.medicationdetails.length > 0
                        ) {
                          this.alterSummaryVarible(
                            this.portletDetail.medications,
                            "medicationSummary",
                          );
                        }
                      }
                    });
                  });
                }
                let laborderRecord = this.medicationData.orderdetails.filter(
                  (x) => x.moduleName == "laboratory",
                );
                if (laborderRecord.length > 0) {
                  laborderRecord = this.sortList(laborderRecord);
                  laborderRecord.forEach((element: any) => {
                    var labdata = JSON.parse(element.otherDetail);
                    var invIds = laborderRecord.map((k) => k.moduleId);
                    if (invIds.length === 0) {
                      invIds = "00000000-0000-0000-0000-000000000000";
                    }
                    this.BindLabOrderData(invIds).then(() => {
                      if (this.laboratoryList) {
                        labdata.orderItemName = this.laboratoryList.find(
                          (x) => x.id == element.moduleId,
                        )
                          ? this.laboratoryList.find(
                            (x) => x.id == element.moduleId,
                          ).displayName
                          : "";
                      }
                    });

                    var orderdate = this.datepipe.transform(
                      new Date(this.medicationData.orderDate),
                      this.commonmethod.datepipeFormat,
                    );
                    if (labdata.startDateAndTime != null) {
                      var startDateAndTime = this.datepipe.transform(
                        new Date(labdata.startDateAndTime),
                        this.commonmethod.datepipeFormat,
                      );
                    }

                    if (startDateAndTime) {
                      if (
                        orderdate == startDateAndTime ||
                        new Date(labdata.startDateAndTime) <
                        new Date(this.medicationData.orderDate)
                      ) {
                        labdata.startDateAndTime = "";
                      } else {
                        if (
                          orderdate == "01/01/0001" ||
                          orderdate == "01-01-0001"
                        ) {
                          labdata.startDateAndTime = "";
                        } else {
                          if (orderdate == startDateAndTime) {
                            labdata.startDateAndTime = "";
                          } else {
                            labdata.startDateAndTime =
                              "(" + startDateAndTime + ")";
                          }
                        }
                      }
                    } else {
                      labdata.startDateAndTime = "";
                    }

                    labdata.serviceGroup =
                      this.soapNotesCommon.serviceGroupList.find(
                        (x) => x.id == labdata.serviceGroupId,
                      )
                        ? this.soapNotesCommon.serviceGroupList.find(
                          (x) => x.id == labdata.serviceGroupId,
                        ).displayName
                        : "";
                    labdata.status = this.medicationData.orderStatus;
                    if (
                      this.otherOrderItemDetails &&
                      this.otherOrderItemDetails.length > 0
                    ) {
                      if (labdata.serviceName) {
                        const found = this.otherOrderItemDetails.find(
                          (x) => x.serviceName == labdata.serviceName,
                        );
                        if (!found) {
                          this.otherOrderItemDetails.push(labdata);
                        }
                      }
                    } else {
                      this.otherOrderItemDetails.push(labdata);
                    }
                    // this.otherOrderItemDetails.push(labdata);
                  });
                  this.summaryReportData.otherOrderItemDetails =
                    this.groupByService(this.otherOrderItemDetails);
                  if (this.summaryReportData.otherOrderItemDetails.length > 0) {
                    this.alterSummaryVarible(
                      this.portletDetail.otherOrder,
                      "otherOrderSummary",
                    );
                  }
                }

                let consumableRecord = this.medicationData.orderdetails.filter(
                  (x) => x.moduleName == "Consumable",
                );
                if (consumableRecord.length > 0) {
                  var moduleIds = consumableRecord
                    ? consumableRecord.map((k) => k.moduleId)
                    : undefined;
                  this.bindConsumableOrderData(moduleIds).then(() => {
                    consumableRecord.forEach((element: any) => {
                      var consumabledata = JSON.parse(element.otherDetail);
                      if (this.ConsumableList)
                        consumabledata.orderItemName = this.ConsumableList.find(
                          (x) => x.id == element.moduleId,
                        )
                          ? this.ConsumableList.find(
                            (x) => x.id == element.moduleId,
                          ).displayName
                          : "";
                      consumabledata.status = this.medicationData.orderStatus;
                      if (
                        this.soapNotesCommon.consumableData &&
                        this.soapNotesCommon.consumableData.length > 0
                      ) {
                        if (consumabledata.serviceName) {
                          const found =
                            this.soapNotesCommon.consumableData.find(
                              (x) =>
                                x.serviceName == consumabledata.serviceName,
                            );
                          if (!found) {
                            this.soapNotesCommon.consumableData.push(
                              consumabledata,
                            );
                          }
                        }
                      } else {
                        this.soapNotesCommon.consumableData.push(
                          consumabledata,
                        );
                      }
                      // this.soapNotesCommon.consumableData.push(consumabledata);
                      this.summaryReportData.consumableData =
                        this.soapNotesCommon.consumableData;
                      if (this.summaryReportData.consumableData.length > 0) {
                        this.alterSummaryVarible(
                          this.portletDetail.otherOrder,
                          "otherOrderSummary",
                        );
                      }
                    });
                  });
                }

                let otherServicesRecord =
                  this.medicationData.orderdetails.filter(
                    (x) => x.moduleName == "otherServices",
                  );
                if (otherServicesRecord.length > 0) {
                  var moduleIds = otherServicesRecord
                    ? otherServicesRecord.map((k) => k.moduleId)
                    : undefined;
                  this.bindOtherOrderData(moduleIds).then(() => {
                    otherServicesRecord.forEach((element: any) => {
                      var otherServicesData: any = [];

                      if (element.otherDetail)
                        otherServicesData = JSON.parse(element.otherDetail);

                      if (this.otherServicesList) {
                        otherServicesData["orderItemName"] =
                          this.otherServicesList.find(
                            (x) => x.id == element.moduleId,
                          )
                            ? this.otherServicesList.find(
                              (x) => x.id == element.moduleId,
                            ).displayName
                            : "";
                        otherServicesData["serviceGroup"] =
                          this.otherServicesList.find(
                            (x) => x.id == element.moduleId,
                          ).serviceGroupId;
                        otherServicesData.serviceGroup =
                          this.soapNotesCommon.serviceGroupList.find(
                            (x) => x.id == otherServicesData.serviceGroup,
                          )
                            ? this.soapNotesCommon.serviceGroupList.find(
                              (x) => x.id == otherServicesData.serviceGroup,
                            ).displayName
                            : "";
                      }

                      var orderdate = this.datepipe.transform(
                        new Date(this.medicationData.orderDate),
                        this.commonmethod.datepipeFormat,
                      );
                      if (otherServicesData.startDateAndTime) {
                        var startDate = this.datepipe.transform(
                          new Date(otherServicesData.startDateAndTime),
                          this.commonmethod.datepipeFormat,
                        );

                        if (
                          orderdate == "01/01/0001" ||
                          orderdate == "01-01-0001"
                        ) {
                          otherServicesData.startDateAndTime = "";
                        } else {
                          if (
                            orderdate == startDate ||
                            new Date(otherServicesData.startDateAndTime) <
                            new Date(this.medicationData.orderDate)
                          ) {
                            otherServicesData.startDateAndTime = "";
                          } else {
                            otherServicesData.startDateAndTime =
                              "(" + startDate + ")";
                          }
                        }
                      } else {
                        otherServicesData.startDateAndTime = "";
                      }

                      otherServicesData.status =
                        this.medicationData.orderStatus;
                      if (
                        this.otherOrderItemDetails &&
                        this.otherOrderItemDetails.length > 0
                      ) {
                        if (otherServicesData.serviceName) {
                          const found = this.otherOrderItemDetails.find(
                            (x) =>
                              x.serviceName == otherServicesData.serviceName,
                          );
                          if (!found) {
                            this.otherOrderItemDetails.push(otherServicesData);
                          }
                        }
                      } else {
                        this.otherOrderItemDetails.push(otherServicesData);
                      }
                      // this.otherOrderItemDetails.push(otherServicesData);
                    });
                    this.summaryReportData.otherOrderItemDetails =
                      this.groupByService(this.otherOrderItemDetails);
                    if (
                      this.summaryReportData.otherOrderItemDetails.length > 0
                    ) {
                      this.alterSummaryVarible(
                        this.portletDetail.otherOrder,
                        "otherOrderSummary",
                      );
                    }
                  });
                }
              }
            });
          });
      }
    }
  }

  bindProblemData() {
    this.problemData = [];
    this.summaryReportData.problemData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.sharedservice
        .getProblemPatientIdVisitNumber(
          this.filter,
          this.item.patientId,
          this.item.appointmentId,
          "",
        )
        .then((response: any) => {
          if (response.body.length > 0) {
            var diagnosisIds = response.body
              ? response.body.map((x) => x.diagnosisId)
              : [];
            this.BindMasterData(diagnosisIds).then(() => {
              this.problemData = [];
              this.summaryReportData.problemData = [];
              response.body.forEach((element) => {
                if (element.onsetDate)
                  var date = this.datepipe.transform(
                    new Date(element.onsetDate),
                    this.commonmethod.datepipeFormat,
                  );

                if (
                  this.durationData &&
                  this.durationData.length > 0 &&
                  element.onsetDuration &&
                  element.onsetDuration !=
                  "00000000-0000-0000-0000-000000000000"
                )
                  element.durationName = this.durationData.find(
                    (x) => x.id === element.onsetDuration,
                  )
                    ? this.durationData.find(
                      (x) => x.id === element.onsetDuration,
                    ).displayName
                    : "";

                element.onsetNumber =
                  element.onsetNumber || element.onsetNumber > 0
                    ? element.onsetNumber + " " + element.durationName
                    : "";

                if (element.onsetNumber)
                  element.onsetDate = element.onsetNumber;

                if ((date && element.onsetNumber) || date)
                  element.onsetDate = date;

                if (
                  this.statusData &&
                  this.statusData.length > 0 &&
                  element.problemStatus
                ) {
                  element.problemStatus = this.statusData.find(
                    (x) => x.id === element.problemStatus,
                  )
                    ? this.statusData.find(
                      (x) => x.id === element.problemStatus,
                    ).displayName
                    : "";
                }
                if (element.problemStatus == "Resolved") {
                  if (element.resolvedDate)
                    element.resolvedDate = this.datepipe.transform(
                      new Date(element.resolvedDate),
                      this.commonmethod.datepipeFormat,
                    );

                  if (
                    this.durationData &&
                    this.durationData.length > 0 &&
                    element.resolvedDuration &&
                    element.resolvedDuration !=
                    "00000000-0000-0000-0000-000000000000"
                  )
                    element.resolvedDuration = this.durationData.find(
                      (x) => x.id === element.resolvedDuration,
                    )
                      ? this.durationData.find(
                        (x) => x.id === element.resolvedDuration,
                      ).displayName
                      : "";

                  element.resolvedNumber =
                    element.resolvedNumber || element.resolvedNumber >= 0
                      ? element.resolvedNumber + " " + element.resolvedDuration
                      : "";
                }
                var diaName = this.problemsDisplayData.find(
                  (x) => x.id == element.diagnosisId,
                );
                if (diaName) {
                  element.problemName = diaName.description;
                }
                element.recordedDate = this.datepipe.transform(
                  new Date(element.recordedDate),
                  this.commonmethod.datepipeFormat,
                );
                this.problemData.push(element);

                this.summaryReportData.problemData = this.problemData;
                if (this.summaryReportData.problemData.length > 0) {
                  this.alterSummaryVarible(
                    this.portletDetail.problems,
                    "problemSummary",
                  );
                }
              });
            });
          }
        });
    }
  }

  bindDaignosisData() {
    this.diagnosisReportData = [];
    this.summaryReportData.diagnosisReportData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.sharedservice
        .getdiagnosiPatientIdVisitNumber(
          this.filter,
          this.item.patientId,
          this.item.appointmentId,
          "",
        )
        .then((response: any) => {
          if (response.body.length > 0) {
            this.diagnosisReportData = [];
            this.summaryReportData.diagnosisReportData = [];
            response.body.forEach((element) => {
              element.createDate = this.datepipe.transform(
                new Date(element.createDate),
                this.commonmethod.datepipeFormat,
              );
              var diaName = element.displayAs;
              if (
                this.statusData &&
                this.statusData.length > 0 &&
                element.problemStatus
              ) {
                var dayCalculate;
                if (element.onsetDate) {
                  dayCalculate = this.commonmethod.CalculateAgeGender(
                    element.onsetDate,
                    "",
                    false,
                  );
                  element.onsetDate = this.datepipe.transform(
                    new Date(element.onsetDate),
                    this.commonmethod.datepipeFormat,
                  );
                }
                element.problemStatus = this.statusData.find(
                  (x) => x.id === element.problemStatus,
                )
                  ? this.statusData.find((x) => x.id === element.problemStatus)
                    .displayName
                  : "";
                if (dayCalculate) {
                  element.displayAs += " (" + dayCalculate + ",";
                } else {
                  element.displayAs;
                }
                if (
                  this.durationData &&
                  this.durationData.length > 0 &&
                  element.onsetDuration &&
                  element.onsetDuration !=
                  "00000000-0000-0000-0000-000000000000"
                )
                  element.durationName = this.durationData.find(
                    (x) => x.id === element.onsetDuration,
                  )
                    ? this.durationData.find(
                      (x) => x.id === element.onsetDuration,
                    ).displayName
                    : "";
              }
              this.diagnosisReportData.push(element);
              var diagName = diaName;
              if (element.onsetDate)
                diagName = diaName + " since " + element.onsetDate;
              else if (element.onsetNumber)
                diagName =
                  diaName +
                  " since " +
                  element.onsetNumber +
                  " " +
                  element.durationName;
              else diagName = diaName;

              this.summaryReportData.diagnosisReportData.push(diagName);
              if (this.summaryReportData.diagnosisReportData.length > 0) {
                this.alterSummaryVarible(
                  this.portletDetail.diagnosis,
                  "diagnosisSummary",
                );
              }
            });
          }
        });
    }
  }

  BindPortletallergy() {
    this.allerigiesReportData = [];
    this.summaryReportData.allergyData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.sharedservice
        .getcheckoldAllergiesPatientIdVisitNumber(
          this.filter,
          this.item.patientId,
          this.item.appointmentId,
          "",
        )
        .then((response: any) => {
          this.allergiesData = response.body;

          if (response.body.length > 0) {
            this.allerigiesReportData = [];
            this.summaryReportData.allergyData = [];

            response.body.forEach((element) => {
              var status = element.diagnosisStatus;
              status = this.DiagnosisOrProblemStatusData.find(
                (x) => x.id === element.diagnosisStatus,
              )
                ? this.DiagnosisOrProblemStatusData.find(
                  (x) => x.id === element.diagnosisStatus,
                ).displayName
                : "";

              if (
                element.allergen === "00000000-0000-0000-0000-000000000000" &&
                response.body.length == 1
              ) {
                var allergy = "";
                var allergyPortlet =
                  this.translationService.translate("DWB.NoKnownAllergy");
                status = "";
                if (element.name != null) {
                  allergy = element.name;
                }
              } else if (
                element.allergen != "00000000-0000-0000-0000-000000000000"
              ) {
                var allergy = this.allergiesDataList.find(
                  (x) => x.id == element.allergen,
                ).name;
              } else {
                if (element.name != null) {
                  allergy = element.name;
                }
              }
              if (
                element.reactions === "00000000-0000-0000-0000-000000000000"
              ) {
                var reaction = "";
              } else {
                var reaction = this.ReactionsDataList.find(
                  (x) => x.id == element.reactions,
                ).name;
              }
              if (element.severity === "00000000-0000-0000-0000-000000000000") {
                var severity = "";
              } else {
                var severity = this.SeveritiesDataList.find(
                  (x) => x.id == element.severity,
                ).name;
              }
              var onsetdate;
              if (element.onsetdate) {
                element.onsetdate = this.datepipe.transform(
                  new Date(element.onsetdate),
                  this.commonmethod.datepipeFormat,
                );
                onsetdate = element.onsetdate;
              } else if (element.onSet) {
                var duration = this.durationData.find(
                  (x) => x.id == element.duration,
                ).name;
                onsetdate = element.onSet + " " + duration;
              } else {
                onsetdate = "";
              }
              var recordedDate = element.recorededByDateTime;
              recordedDate = recordedDate.slice(0, 10);
              var year = recordedDate.slice(0, 4);
              var month = recordedDate.slice(5, 7);
              var day = recordedDate.slice(8, 10);
              recordedDate = day + "/" + month + "/" + year;
              if (allergy || allergyPortlet) {
                this.allerigiesReportData.push({
                  allergy: allergy || allergyPortlet,
                  reaction: reaction,
                  severity: severity,
                  status: status,
                  recordedDate: recordedDate,
                  onsetdate: onsetdate,
                });
              }
              if (allergy != "") {
                this.summaryReportData.allergyData.push({
                  allergy: allergy,
                  reaction: reaction,
                  severity: severity,
                  onsetdate: onsetdate,
                });
              }
            });
            //// this.allerigiesReportData = this.allerigiesReportData.sort((a, b) => (a.recordedDate > b.recordedDate ? 1 : -1))
            this.allerigiesReportData = this.sortDataAllergies;
            var groupByDate = [];
            var allergyDates = [];
            this.allerigiesReportData.forEach(function (a) {
              groupByDate[a.recordedDate] = groupByDate[a.recordedDate] || [];
              groupByDate[a.recordedDate].push({
                allergy: a.allergy,
                reaction: a.reaction,
                severity: a.severity,
                status: a.status,
                recordedDate: a.recordedDate,
                onsetdate: a.onsetdate,
              });
            });

            Object.keys(groupByDate).map(function (personNamedIndex) {
              allergyDates.push(groupByDate[personNamedIndex]);
            });

            this.allerigiesReportDataToShow = allergyDates;

            var NoKnownAllergy = this.allerigiesReportData.find(
              (x) => x.allergy == "No Known Allergy",
            );

            if (!NoKnownAllergy) {
              this.allerigiesReportData = this.allerigiesReportData.reduce(
                (r, { recordedDate }) => {
                  if (!r.some((o) => o.recordedDate == recordedDate)) {
                    r.push({
                      recordedDate,
                      groupItem: this.allerigiesReportData.filter(
                        (v) => v.recordedDate == recordedDate,
                      ),
                    });
                  }
                  return r;
                },
                [],
              );
              ////  this.allerigiesReportData.sort((a, b) => (a.recordedDate < b.recordedDate) ? 1 : -1);
              ////  this.allerigiessortData = this.allerigiesReportData.sort((a, b) => (a.recordedDate > b.recordedDate ? 1 : -1))
              this.summaryReportData.allergyData = this.sortDataAllergies;

              ///// this.summaryReportData.allergyData = this.sortDataAllergies

              if (this.summaryReportData.allergyData.length > 0) {
                this.alterSummaryVarible(
                  this.portletDetail.allergy,
                  "allergySummary",
                );
              }
            }

            this.patientVitalSignRecordingAndReviewingService.isDisabled = false;
            this.patientVitalSignRecordingAndReviewingService.showContent = false;
            var data = response.body.filter((x) => x.noKnowAllergies == true);
            var data1 = response.body.filter((x) => x.noKnowAllergies == false);
            if (data1.length > 0) {
              this.patientVitalSignRecordingAndReviewingService.isDisabled = true;
              this.patientVitalSignRecordingAndReviewingService.showContent = true;
              this.patientVitalSignRecordingAndReviewingService.noKnowAllergies = false;
            } else if (data === 1) {
              this.patientVitalSignRecordingAndReviewingService.isDisabled = true;
              this.patientVitalSignRecordingAndReviewingService.showContent = true;
              this.patientVitalSignRecordingAndReviewingService.noKnowAllergies = true;
            }
          } else {
            this.allerigiesReportData = [];
            this.allerigiesReportDataToShow = [];
            this.summaryReportData.allergyData = [];
          }
        });
    }
  }

  bindDocumentData(arg) {
    this.documentReportData = [];
    if (
      this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
      this.item.patientId != undefined &&
      this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId != undefined
    ) {
      this.item = arg;
      const filter = new Filter(1, 50);
      this.sharedservice
        .getfilemanagers(filter, this.item.patientId)
        .then((response) => {
          this.documentData = response.body;
          if (response.body.length > 0) {
            this.documentReportData = [];
            response.body.forEach((element) => {
              if (element.fileType == "Image File") {
                element.imageicon = "image.png";
              } else if (element.fileType == "PDF File") {
                element.imageicon = "img_pdf.png";
              } else if (element.fileType == "Doc File") {
                element.imageicon = "img_word.png";
              } else if (element.fileType == "Excel File") {
                element.imageicon = "img_excel.png";
              } else if (element.fileType == "Text File") {
                element.imageicon = "img_text.png";
              } else if (element.fileType == "Video File") {
                element.imageicon = "img_video.png";
              } else {
                element.imageicon = "img_other.png";
              }

              this.documentReportData.push(element);
            });
          }
        });
    }
  }

  public onDownloadfile(base64String, fileName) {
    const source = base64String;
    const link = document.createElement("a");
    link.href = source;
    link.download = fileName;
    link.click();
  }

  onRoundNoteNumberchangeData(event) {
    if (this.templateId === undefined || this.templateId === null) {
      this.item.templateId = this.notesTemplatelistComponent.selected;
      this.templateId = this.notesTemplatelistComponent.selected;
    }
    this.isRoundNoteRefresh = false;
    this.roundNoteNo = event;
    this.item.roundNo = event;
    if (
      this.item.visitNumberId != undefined &&
      event != undefined &&
      this.item.templateId != undefined
    ) {
      this.bindPageMasterData().then(() => {
        this.isViewEnable = false;
        this.isShowMsg = false;
        this.clinicalNotesHeader = this.translationService.translate(
          "DWB.clinicalNotesHeader",
        );
        this.summaryHeader =
          this.translationService.translate("DWB.summaryHeader");
        this.visitHistory =
          this.translationService.translate("DWB.VisitHistory");
        this.previousPrescription = this.translationService.translate(
          "TamplateSectionBlockDetail.PreviousPrescription",
        );
        this.portletIds = [];
        this.patientVitalSignRecordingAndReviewingService.appointmentId =
          this.item.appointmentId;
        this.showTemplate = false;
        this.notremoveArray = [];
        this.removeArray = [];
        this.SelectSummaryColumns = [];
        if (
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined &&
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined
        ) {
          this.patientConsultationSoapNotesService
            .getroundnotebycode(
              event,
              this.item.visitNumberId,
              this.item.templateId,
            )
            .then((response) => {
              if (response) {
                var roundnoteData =
                  response.body.patientConsultationSoapNotesSeq;
                this.datafacilityId = this.item.facilityId;
                this.soapNoteItem = roundnoteData;
                this.item.isSigned = roundnoteData.isSigned;
                if (
                  response.body.templateId !=
                  "00000000-0000-0000-0000-000000000000"
                ) {
                  this.item.templateId = roundnoteData.templateId;
                }
                this.selectNotesTemplate(
                  this.item.templateId,
                  undefined,
                  event,
                );
                this.setEnableDisabled();
                if (roundnoteData.portletsIds) {
                  this.portletIds = JSON.parse(roundnoteData.portletsIds);
                  if (typeof this.portletIds[0] !== "string") {
                    this.portletIds = this.portletIds.map((x) => x.id);
                  }

                  this.visitHistoriesData.portletIds = JSON.parse(
                    roundnoteData.portletsIds,
                  );
                  this.bindDynamicPortletData.emit();
                } else {
                  this.portletList
                    .filter(
                      (x) =>
                        x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                    )
                    .forEach((element) => {
                      this.portletIds.push(element.id);
                      this.visitHistoriesData.portletIds?.push(element.id);
                    });
                }
                this.dynemicPortletComponent.item.id = roundnoteData.id;
                this.item.id = roundnoteData.id;
                this.consultationSoapNotesId = this.item.id;
                this.isMode = true;
                this.isSigned = roundnoteData.isSigned;
                this.item.signedBy = roundnoteData.signedBy;
              } else {
                this.consultationSoapNotesId = undefined;
                this.item.id = undefined;
                this.patientConsultationSoapNotesService.id = this.item.id;
                this.isMode = false;
                this.isSigned = false;
                this.dynemicPortletComponent.item.id = undefined;
                this.portletList
                  .filter(
                    (x) => x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                  )
                  .forEach((element) => {
                    this.portletIds.push(element.id);
                    this.visitHistoriesData.portletIds?.push(element.id);
                  });
                this.selectNotesTemplate(this.item.templateId);
              }
            });
        }
        if (!this.item.visitNumberId) {
          this.clearSelection(null);
        }
        if (this.value != "PATIENT" && this.isViewEnable === false) {
          if (
            this.visitNumber != null &&
            this.visitNumber != this.item.visitNumberId
          ) {
            this.isViewEnable = true;
            this.isSignBtn = false;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          } else {
            this.isSignBtn = true;
            this.isViewEnable = false;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          }

          if (this.visitNumber === null || this.visitNumber === undefined) {
            this.visitNumber = this.item.visitNumberId;
          }
        } else {
          this.isViewEnable = true;
        }
        this.medicationItem.patientId = this.item.patientId;
        this.medicationItem.visitNumberId = this.item.visitNumberId;
        this.medicationItem.visitTypeId = this.item.visitTypeId;
        this.medicationItem.facilityId = this.item.facilityId;
        this.medicationItem.doctorId = this.item.doctorId;
        this.medicationItem.appointmentId = this.item.appointmentId;
        this.VisitNumbarChangeId = this.item.visitTypeId;
        this.visitNumberId = this.item.visitNumberId;
        this.visitTypeId = this.item.visitTypeId;
        this.appointmentId = this.item.appointmentId;
        this.patientId = this.item.patientId;
        this.isSigned = this.item.isSigned;
        this.doctorId = this.item.doctorId;
        if (this.summaryReportData) {
          this.summaryReportData.patientid = this.item.patientId;
          this.summaryReportData.appointmentId = this.item.appointmentId;
          this.summaryReportData.visitNumberId = this.item.visitNumberId;
          this.summaryReportData.doctorId = this.item.doctorId;
          this.summaryReportData.facility = this.item.facilityId;
          this.summaryReportData.showData = false;
          if (this.SummaryReportComponent) {
            this.SummaryReportComponent.appointmentData();
            this.SummaryReportComponent.getNextAppointmentData();
          }

          if (this.summaryReportData.questionAnsCnt) {
            if (this.summaryReportData.questionAnsCnt.length > 0) {
              this.summaryReportData.questionAnsCnt.forEach(
                (questionAnsCntelement) => {
                  if (questionAnsCntelement.portletDetailsIp != null) {
                    if (
                      questionAnsCntelement.portletDetailsIp.dynemicPortletValue
                        .length > 0
                    ) {
                      var dynamicPortletName = this.columnData.find(
                        (e) =>
                          e.displayName.toLowerCase() ===
                          questionAnsCntelement.name.toLowerCase(),
                      );
                      this.selectedSummaryColumnIds.push(dynamicPortletName);
                      this.SelectSummaryColumns = this.selectedSummaryColumnIds;
                    }
                  }
                },
              );
            }
          }
        }

        this.medicationItem.appointmentId = this.item.appointmentId;
        this.patientConsultationSoapNotesService.patientId =
          this.item.patientId;
        this.patientConsultationSoapNotesService.id = this.item.id;
        this.patientConsultationSoapNotesService.visitNumberId =
          this.item.visitNumberId;
        this.patientConsultationSoapNotesService.visitTypeId =
          this.item.visitTypeId;
        this.patientConsultationSoapNotesService.appointmentId =
          this.item.appointmentId;
        this.patientConsultationSoapNotesService.doctorId = this.item.doctorId;
        this.patientConsultationSoapNotesService.facilityId =
          this.item.facilityId;

        this.getOrderDetailsRecord(event);
        if (
          this.documentReportData.length == 0 &&
          this.item.appointmentId &&
          this.item.visitNumberId
        )
          if (this.hideDocument == false) {
            this.bindDocumentData(this.item);
          }
      });

      if (this.visitHistoriesData) {
        this.visitHistoriesData.patientId = this.item.patientId;
        this.visitHistoriesData.appointmentId = this.item.appointmentId;
        this.visitHistoriesData.visitNumber = this.item.visitNumberId;
        this.visitHistoriesData.vBindDate =
          this.visitHistoriesData.vBindDate + 1;
      }
    }
    this.modal.close();
    this.modalReference.close();
  }

  onSoapNoteTypeSelection(id) {
    this.noteTemp = "";
    this.item.soapNoteType = id;
    // Keep reactive control in sync for default/programmatic selection.
    this.formGroup?.get("SoapNoteType")?.patchValue(id ?? null, {
      emitEvent: false,
    });
    this.isRoundNoteRefresh = true;
    this.RoundNoteNoData = null;
    this.isNewHid = false;
    var soapNoteTypewiseData;
    SwalLoaderUtility.showLoader();
    if (id !== undefined) {
      this.roundNoteTemplates = this.soapNoteInTemplates.filter(
        (x) => x.soapNoteType.toString() === id.toString(),
      );
      this.notesTemplatelistComponent.setDataSource(this.roundNoteTemplates);
    } else {
      this.notesTemplatelistComponent.setDataSource(this.soapNoteInTemplates);
    }

    if (id !== "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
      this.clearPortlets();

      if (this.item.visitNumberId !== undefined && id !== undefined) {
        this.bindPageMasterData()
          .then(() => {
            this.isViewEnable = false;
            this.isShowMsg = false;
            this.clinicalNotesHeader = this.translationService.translate(
              "DWB.clinicalNotesHeader",
            );
            this.summaryHeader =
              this.translationService.translate("DWB.summaryHeader");
            this.visitHistory =
              this.translationService.translate("DWB.VisitHistory");
            this.previousPrescription = this.translationService.translate(
              "TamplateSectionBlockDetail.PreviousPrescription",
            );
            this.portletIds = [];
            this.patientVitalSignRecordingAndReviewingService.appointmentId =
              this.item.appointmentId;
            this.showTemplate = false;
            this.notremoveArray = [];
            this.removeArray = [];
            this.SelectSummaryColumns = [];
            if (
              this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
              this.item.patientId != undefined &&
              this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
              this.item.appointmentId != undefined
            ) {
              var isSerialTemplate = false;
              this.patientConsultationSoapNotesService
                .getlastmodifiedroundnotebysoapnotetype(
                  this.item.visitNumberId,
                  id,
                )
                .then((response) => {
                  //soapNoteTypewiseData = response.body;
                  if (response.body) {
                    var roundnoteData = response.body;
                    isSerialTemplate = this.isSerialValue.find(
                      (x) => x.id === roundnoteData?.templateId,
                    ).serialized;
                    // if (isSerialTemplate === true) {

                    this.datafacilityId = this.item.facilityId;
                    this.soapNoteItem = roundnoteData;
                    this.item.isSigned = roundnoteData.isSigned;
                    if (
                      response.body.templateId !=
                      "00000000-0000-0000-0000-000000000000"
                    ) {
                      this.item.templateId = roundnoteData.templateId;
                      this.roundNoteNo = roundnoteData.code;
                    }
                    this.selectNotesTemplate(this.item.templateId);
                    this.setEnableDisabled();
                    if (roundnoteData.portletsIds) {
                      this.portletIds = JSON.parse(roundnoteData.portletsIds);
                      if (typeof this.portletIds[0] !== "string") {
                        this.portletIds = this.portletIds.map((x) => x.id);
                      }

                      this.visitHistoriesData.portletIds = JSON.parse(
                        roundnoteData.portletsIds,
                      );
                      this.bindDynamicPortletData.emit();
                    } else {
                      this.portletList
                        .filter(
                          (x) =>
                            x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                        )
                        .forEach((element) => {
                          this.portletIds.push(element.id);
                          this.visitHistoriesData.portletIds?.push(element.id);
                        });
                    }
                    this.dynemicPortletComponent.item.id = roundnoteData.id;
                    this.item.id = roundnoteData.id;
                    this.consultationSoapNotesId = this.item.id;
                    this.isMode = true;
                    this.isSigned = roundnoteData.isSigned;
                    this.item.signedBy = roundnoteData.signedBy;
                  }
                });
            }
            if (!this.item.visitNumberId) {
              this.clearSelection(null);
            }
            if (this.value != "PATIENT" && this.isViewEnable === false) {
              if (
                this.visitNumber != null &&
                this.visitNumber != this.item.visitNumberId
              ) {
                this.isViewEnable = true;
                this.isSignBtn = false;
                this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
                  this.isViewEnable,
                );
              } else {
                this.isSignBtn = true;
                this.isViewEnable = false;
                this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
                  this.isViewEnable,
                );
              }

              if (this.visitNumber === null || this.visitNumber === undefined) {
                this.visitNumber = this.item.visitNumberId;
              }
            } else {
              this.isViewEnable = true;
            }
            this.medicationItem.patientId = this.item.patientId;
            this.medicationItem.visitNumberId = this.item.visitNumberId;
            this.medicationItem.visitTypeId = this.item.visitTypeId;
            this.medicationItem.facilityId = this.item.facilityId;
            this.medicationItem.doctorId = this.item.doctorId;
            this.medicationItem.appointmentId = this.item.appointmentId;
            this.VisitNumbarChangeId = this.item.visitTypeId;
            this.visitNumberId = this.item.visitNumberId;
            this.visitTypeId = this.item.visitTypeId;
            this.appointmentId = this.item.appointmentId;
            this.patientId = this.item.patientId;
            this.isSigned = this.item.isSigned;
            this.doctorId = this.item.doctorId;
            if (this.summaryReportData) {
              this.summaryReportData.patientid = this.item.patientId;
              this.summaryReportData.appointmentId = this.item.appointmentId;
              this.summaryReportData.visitNumberId = this.item.visitNumberId;
              this.summaryReportData.doctorId = this.item.doctorId;
              this.summaryReportData.facility = this.item.facilityId;
              this.summaryReportData.showData = false;
              if (this.SummaryReportComponent) {
                this.SummaryReportComponent.appointmentData();
                this.SummaryReportComponent.getNextAppointmentData();
              }

              if (this.summaryReportData.questionAnsCnt) {
                if (this.summaryReportData.questionAnsCnt.length > 0) {
                  this.summaryReportData.questionAnsCnt.forEach(
                    (questionAnsCntelement) => {
                      if (questionAnsCntelement.portletDetailsIp != null) {
                        if (
                          questionAnsCntelement.portletDetailsIp
                            .dynemicPortletValue.length > 0
                        ) {
                          var dynamicPortletName = this.columnData.find(
                            (e) =>
                              e.displayName.toLowerCase() ===
                              questionAnsCntelement.name.toLowerCase(),
                          );
                          this.selectedSummaryColumnIds.push(dynamicPortletName);
                          this.SelectSummaryColumns =
                            this.selectedSummaryColumnIds;
                        }
                      }
                    },
                  );
                }
              }
            }

            this.medicationItem.appointmentId = this.item.appointmentId;
            this.patientConsultationSoapNotesService.patientId =
              this.item.patientId;
            //this.patientConsultationSoapNotesService.id = this.item.id;
            this.patientConsultationSoapNotesService.visitNumberId =
              this.item.visitNumberId;
            this.patientConsultationSoapNotesService.visitTypeId =
              this.item.visitTypeId;
            this.patientConsultationSoapNotesService.appointmentId =
              this.item.appointmentId;
            this.patientConsultationSoapNotesService.doctorId =
              this.item.doctorId;

            this.getOrderDetailsRecord();
            if (
              this.documentReportData.length == 0 &&
              this.item.appointmentId &&
              this.item.visitNumberId
            )
              if (this.hideDocument == false) {
                this.bindDocumentData(this.item);
              }
          });

        if (this.visitHistoriesData) {
          this.visitHistoriesData.patientId = this.item.patientId;
          this.visitHistoriesData.appointmentId = this.item.appointmentId;
          this.visitHistoriesData.visitNumber = this.item.visitNumberId;
          this.visitHistoriesData.vBindDate =
            this.visitHistoriesData.vBindDate + 1;
        }
      }
    } else {
      if (id === "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
        var baseTamplate = this.roundNoteTemplates.find(
          (x) => x.baseTamplate === true,
        );
        SwalLoaderUtility.hideLoader();
        this.item.templateId = baseTamplate.id;
        this.selectNotesTemplate(this.item.templateId);
        this.getOrderDetailsRecord();
      }
    }
  }
  public getPatientConsultation() {
    this.patientConsultationSoapNotesService
      .getpcsn(this.item.patientId, this.item.appointmentId)
      .then((response) => {
        if (response) {
          this.datafacilityId = this.item.facilityId;
          this.soapNoteItem = response;
          this.item.isSigned = response.isSigned;
          if (response.templateId != "00000000-0000-0000-0000-000000000000") {
            this.item.templateId = response.templateId;
            this.notesTemplatelistComponent.selected = this.item.templateId;
          }
          this.selectNotesTemplate(this.item.templateId);
          this.setEnableDisabled();
          if (response.portletsIds) {
            this.portletIds = JSON.parse(response.portletsIds);
            if (typeof this.portletIds[0] !== "string") {
              this.portletIds = this.portletIds.map((x) => x.id);
            }

            this.visitHistoriesData.portletIds = JSON.parse(
              response.portletsIds,
            );
            this.bindDynamicPortletData.emit();
          } else {
            this.portletList
              .filter(
                (x) => x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
              )
              .forEach((element) => {
                this.portletIds.push(element.id);
                this.visitHistoriesData.portletIds?.push(element.id);
              });
          }
          this.dynemicPortletComponent.item.id = response.id;
          this.item.id = response.id;
          this.consultationSoapNotesId = this.item.id;
          this.isMode = true;
          this.isSigned = response.isSigned;
          this.item.signedBy = response.signedBy;
        } else {
          this.consultationSoapNotesId = undefined;
          this.item.id = undefined;
          this.patientConsultationSoapNotesService.id = this.item.id;
          this.isMode = false;
          this.isSigned = false;
          this.dynemicPortletComponent.item.id = undefined;
          this.portletList
            .filter((x) => x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET")
            .forEach((element) => {
              this.portletIds.push(element.id);
              this.visitHistoriesData.portletIds?.push(element.id);
            });
          this.selectNotesTemplate(this.item.templateId);
        }
      });
  }

  public onVisitNumberchangeData() {
    var soapNoteTypewiseData;
    this.isRoundNoteRefresh = true;
    if (this.visitType === "INPATIENT") {
      this.bindPageMasterData().then(() => {
        this.isViewEnable = false;
        this.isShowMsg = false;
        this.clinicalNotesHeader = this.translationService.translate(
          "DWB.clinicalNotesHeader",
        );
        this.summaryHeader =
          this.translationService.translate("DWB.summaryHeader");
        this.visitHistory =
          this.translationService.translate("DWB.VisitHistory");
        this.previousPrescription = this.translationService.translate(
          "TamplateSectionBlockDetail.PreviousPrescription",
        );
        this.portletIds = [];
        this.patientVitalSignRecordingAndReviewingService.appointmentId =
          this.item.appointmentId;
        this.showTemplate = false;
        this.notremoveArray = [];
        this.removeArray = [];
        this.SelectSummaryColumns = [];
        if (
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined &&
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined
        ) {
          var isSerialTemplate = false;

          this.patientConsultationSoapNotesService
            .getlastmodifiedroundnotebysoapnotetype(this.item.visitNumberId)
            .then((response) => {
              soapNoteTypewiseData = response.body;
              if (
                response.body &&
                (this.roundnoteid == undefined ||
                  this.roundnoteid == null ||
                  this.roundnoteid == "")
              ) {
                var roundnoteData = response.body;
                isSerialTemplate = this.isSerialValue.find(
                  (x) => x.id === roundnoteData?.templateId,
                ).serialized;

                this.datafacilityId = this.item.facilityId;
                this.soapNoteItem = roundnoteData;
                this.item.isSigned = roundnoteData.isSigned;
                if (
                  response.body.templateId !=
                  "00000000-0000-0000-0000-000000000000"
                ) {
                  this.item.templateId = roundnoteData.templateId;
                  this.roundNoteNo = roundnoteData.code;
                  this.notesTemplatelistComponent.selected =
                    roundnoteData.templateId;
                  // this.roundNotelistComponent.selected = roundnoteData.code;
                }
                this.selectNotesTemplate(this.item.templateId);
                this.setEnableDisabled();
                if (roundnoteData.portletsIds) {
                  this.portletIds = JSON.parse(roundnoteData.portletsIds);
                  if (typeof this.portletIds[0] !== "string") {
                    this.portletIds = this.portletIds.map((x) => x.id);
                  }

                  this.visitHistoriesData.portletIds = JSON.parse(
                    roundnoteData.portletsIds,
                  );
                  this.bindDynamicPortletData.emit();
                } else {
                  this.portletList
                    .filter(
                      (x) =>
                        x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                    )
                    .forEach((element) => {
                      this.portletIds.push(element.id);
                      this.visitHistoriesData.portletIds?.push(element.id);
                    });
                }
                this.dynemicPortletComponent.item.id = roundnoteData.id;
                this.item.id = roundnoteData.id;
                this.consultationSoapNotesId = this.item.id;
                this.isMode = true;
                this.isSigned = roundnoteData.isSigned;
                this.item.signedBy = roundnoteData.signedBy;
              } else {
                this.consultationSoapNotesId = undefined;
                // this.item.id = undefined;
                this.patientConsultationSoapNotesService.id = this.item.id;
                this.isMode = false;
                this.isSigned = false;
                // this.dynemicPortletComponent.item.id = undefined;
                this.portletList
                  .filter(
                    (x) => x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                  )
                  .forEach((element) => {
                    this.portletIds.push(element.id);
                    this.visitHistoriesData.portletIds?.push(element.id);
                  });
                this.selectNotesTemplate(this.item.templateId);
              }
            });
        }
        if (!this.item.visitNumberId) {
          this.clearSelection(null);
        }
        if (this.value != "PATIENT" && this.isViewEnable === false) {
          if (
            this.visitNumber != null &&
            this.visitNumber != this.item.visitNumberId
          ) {
            this.isViewEnable = true;
            this.isSignBtn = false;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          } else {
            this.isSignBtn = true;
            this.isViewEnable = false;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          }

          if (this.visitNumber === null || this.visitNumber === undefined) {
            this.visitNumber = this.item.visitNumberId;
          }
        } else {
          this.isViewEnable = true;
        }
        this.medicationItem.patientId = this.item.patientId;
        this.medicationItem.visitNumberId = this.item.visitNumberId;
        this.medicationItem.visitTypeId = this.item.visitTypeId;
        this.medicationItem.facilityId = this.item.facilityId;
        this.medicationItem.doctorId = this.item.doctorId;
        this.medicationItem.appointmentId = this.item.appointmentId;
        this.VisitNumbarChangeId = this.item.visitTypeId;
        this.visitNumberId = this.item.visitNumberId;
        this.visitTypeId = this.item.visitTypeId;
        this.appointmentId = this.item.appointmentId;
        this.patientId = this.item.patientId;
        this.isSigned = this.item.isSigned;
        this.doctorId = this.item.doctorId;
        if (this.summaryReportData) {
          this.summaryReportData.patientid = this.item.patientId;
          this.summaryReportData.appointmentId = this.item.appointmentId;
          this.summaryReportData.visitNumberId = this.item.visitNumberId;
          this.summaryReportData.doctorId = this.item.doctorId;
          this.summaryReportData.facility = this.item.facilityId;
          this.summaryReportData.showData = false;
          if (this.SummaryReportComponent) {
            this.SummaryReportComponent.appointmentData();
            this.SummaryReportComponent.getNextAppointmentData();
          }

          if (this.summaryReportData.questionAnsCnt) {
            if (this.summaryReportData.questionAnsCnt.length > 0) {
              this.summaryReportData.questionAnsCnt.forEach(
                (questionAnsCntelement) => {
                  if (questionAnsCntelement.portletDetailsIp != null) {
                    if (
                      questionAnsCntelement.portletDetailsIp.dynemicPortletValue
                        .length > 0
                    ) {
                      var dynamicPortletName = this.columnData.find(
                        (e) =>
                          e.displayName.toLowerCase() ===
                          questionAnsCntelement.name.toLowerCase(),
                      );
                      this.selectedSummaryColumnIds.push(dynamicPortletName);
                      this.SelectSummaryColumns = this.selectedSummaryColumnIds;
                    }
                  }
                },
              );
            }
          }
        }

        this.medicationItem.appointmentId = this.item.appointmentId;
        this.patientConsultationSoapNotesService.patientId =
          this.item.patientId;
        this.patientConsultationSoapNotesService.id = this.item.id;
        this.patientConsultationSoapNotesService.visitNumberId =
          this.item.visitNumberId;
        this.patientConsultationSoapNotesService.visitTypeId =
          this.item.visitTypeId;
        this.patientConsultationSoapNotesService.appointmentId =
          this.item.appointmentId;
        this.patientConsultationSoapNotesService.doctorId = this.item.doctorId;
        this.patientConsultationSoapNotesService.facilityId =
          this.item.facilityId;

        this.getOrderDetailsRecord();
        if (
          this.documentReportData.length == 0 &&
          this.item.appointmentId &&
          this.item.visitNumberId
        )
          if (this.hideDocument == false) {
            this.bindDocumentData(this.item);
          }
      });
    } else {
      this.bindPageMasterData().then(() => {
        this.isViewEnable = false;
        this.isShowMsg = false;
        this.clinicalNotesHeader = this.translationService.translate(
          "DWB.clinicalNotesHeader",
        );
        this.summaryHeader =
          this.translationService.translate("DWB.summaryHeader");
        this.visitHistory =
          this.translationService.translate("DWB.VisitHistory");
        this.previousPrescription = this.translationService.translate(
          "TamplateSectionBlockDetail.PreviousPrescription",
        );
        this.portletIds = [];
        this.patientVitalSignRecordingAndReviewingService.appointmentId =
          this.item.appointmentId;
        this.showTemplate = false;
        this.notremoveArray = [];
        this.removeArray = [];
        this.SelectSummaryColumns = [];
        if (
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined &&
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined
        ) {
          this.patientConsultationSoapNotesService
            .getpcsn(this.item.patientId, this.item.appointmentId)
            .then((response: any) => {
              this.soapNoteData = response;
              if (response) {
                this.datafacilityId = this.item.facilityId;
                this.soapNoteItem = response;
                this.item.isSigned = response.isSigned;
                if (
                  response.templateId != "00000000-0000-0000-0000-000000000000"
                ) {
                  this.item.templateId = response.templateId;
                  this.notesTemplatelistComponent.selected =
                    this.item.templateId;
                }
                this.selectNotesTemplate(this.item.templateId);
                this.setEnableDisabled();
                if (response.portletsIds) {
                  this.portletIds = JSON.parse(response.portletsIds);
                  if (typeof this.portletIds[0] !== "string") {
                    this.portletIds = this.portletIds.map((x) => x.id);
                  }

                  this.visitHistoriesData.portletIds = JSON.parse(
                    response.portletsIds,
                  );
                  this.bindDynamicPortletData.emit();
                } else {
                  this.portletList
                    .filter(
                      (x) =>
                        x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                    )
                    .forEach((element) => {
                      this.portletIds.push(element.id);
                      this.visitHistoriesData.portletIds?.push(element.id);
                    });
                }
                this.dynemicPortletComponent.item.id = response.id;
                this.item.id = response.id;
                this.consultationSoapNotesId = this.item.id;
                this.isMode = true;
                this.isSigned = response.isSigned;
                this.item.signedBy = response.signedBy;
              } else {
                this.consultationSoapNotesId = undefined;
                this.item.id = undefined;
                this.patientConsultationSoapNotesService.id = this.item.id;
                this.isMode = false;
                this.isSigned = false;
                this.dynemicPortletComponent.item.id = undefined;
                this.portletList
                  .filter(
                    (x) => x.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET",
                  )
                  .forEach((element) => {
                    this.portletIds.push(element.id);
                    this.visitHistoriesData.portletIds?.push(element.id);
                  });
                this.selectNotesTemplate(this.item.templateId);
              }
            });
        }
        if (!this.item.visitNumberId) {
          this.clearSelection(null);
        }
        if (this.value != "PATIENT" && this.isViewEnable === false) {
          if (
            this.visitNumber != null &&
            this.visitNumber != this.item.visitNumberId
          ) {
            this.isViewEnable = true;
            this.isSignBtn = false;
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          } else {
            if (
              this.visitNumber === this.item.visitNumberId &&
              this.isSignBtnApply === true
            ) {
              this.isSignBtn = true;
              this.isViewEnable = false;
            } else if (
              this.visitNumber === this.item.visitNumberId &&
              this.isSignBtnApply === false
            ) {
              this.isViewEnable = false;
              this.isSignBtn = false;
            }
            this.patientConsultationSoapNotesService.isViewEnableForVisit.next(
              this.isViewEnable,
            );
          }

          if (this.visitNumber === null || this.visitNumber === undefined) {
            this.visitNumber = this.item.visitNumberId;
          }
        } else {
          this.isViewEnable = true;
        }
        this.medicationItem.patientId = this.item.patientId;
        this.medicationItem.visitNumberId = this.item.visitNumberId;
        this.medicationItem.visitTypeId = this.item.visitTypeId;
        this.medicationItem.facilityId = this.item.facilityId;
        this.medicationItem.doctorId = this.item.doctorId;
        this.medicationItem.appointmentId = this.item.appointmentId;
        this.VisitNumbarChangeId = this.item.visitTypeId;
        this.visitNumberId = this.item.visitNumberId;
        this.visitTypeId = this.item.visitTypeId;
        this.appointmentId = this.item.appointmentId;
        this.patientId = this.item.patientId;
        this.isSigned = this.item.isSigned;
        this.doctorId = this.item.doctorId;
        if (this.summaryReportData) {
          this.summaryReportData.patientid = this.item.patientId;
          this.summaryReportData.appointmentId = this.item.appointmentId;
          this.summaryReportData.visitNumberId = this.item.visitNumberId;
          this.summaryReportData.doctorId = this.item.doctorId;
          this.summaryReportData.facility = this.item.facilityId;
          this.summaryReportData.showData = false;
          if (this.SummaryReportComponent) {
            this.SummaryReportComponent.appointmentData();
            this.SummaryReportComponent.getNextAppointmentData();
          }

          if (this.summaryReportData.questionAnsCnt) {
            if (this.summaryReportData.questionAnsCnt.length > 0) {
              this.summaryReportData.questionAnsCnt.forEach(
                (questionAnsCntelement) => {
                  if (questionAnsCntelement.portletDetails != null) {
                    if (
                      questionAnsCntelement.portletDetails.dynemicPortletValue
                        .length > 0
                    ) {
                      var dynamicPortletName = this.columnData.find(
                        (e) =>
                          e.displayName.toLowerCase() ===
                          questionAnsCntelement.name.toLowerCase(),
                      );
                      this.selectedSummaryColumnIds.push(dynamicPortletName);
                      this.SelectSummaryColumns = this.selectedSummaryColumnIds;
                    }
                  }
                },
              );
            }
          }
        }

        this.medicationItem.appointmentId = this.item.appointmentId;
        this.patientConsultationSoapNotesService.patientId =
          this.item.patientId;
        this.patientConsultationSoapNotesService.id = this.item.id;
        this.patientConsultationSoapNotesService.visitNumberId =
          this.item.visitNumberId;
        this.patientConsultationSoapNotesService.visitTypeId =
          this.item.visitTypeId;
        this.patientConsultationSoapNotesService.appointmentId =
          this.item.appointmentId;
        this.patientConsultationSoapNotesService.doctorId = this.item.doctorId;
        this.patientConsultationSoapNotesService.facilityId =
          this.item.facilityId;

        this.getOrderDetailsRecord();
        if (
          this.documentReportData.length == 0 &&
          this.item.appointmentId &&
          this.item.visitNumberId
        )
          if (this.hideDocument == false) {
            this.bindDocumentData(this.item);
          }
      });
    }

    if (this.visitHistoriesData) {
      this.visitHistoriesData.patientId = this.item.patientId;
      this.visitHistoriesData.appointmentId = this.item.appointmentId;
      this.visitHistoriesData.visitNumber = this.item.visitNumberId;
      this.visitHistoriesData.vBindDate = this.visitHistoriesData.vBindDate + 1;
    }
  }

  bindPageMasterData(invIds?: any): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if (!invIds) {
        invIds = "00000000-0000-0000-0000-000000000000";
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetch_Enum_From_CPOEService("StageType"),
        this.sharedservice.fetch_Enum_From_CPOEService("ProblemStatus"),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        this.sharedservice.getDurationUOMList("uomTypeId eq 'VITALSIGNS'", ""),
        this.allergenService.fetchOdata("", ""),
        this.reactionmasterService.fetchOdata("", ""),
        this.severityService.fetchOdata("", ""),
        this.sharedservice.getConsumableFilterList(
          "(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
          "",
        ),
        this.sharedservice.getInvestigationList(
          "id in( " + invIds + ")",
          "id,name,displayName,servicecode",
        ),
        // this.sharedservice.getDrugFilterList("", ""),
        this.notesQuestionnaireService.fetchOdata("", ""),
        this.sharedservice.fetch_Enum_From_CPOEService(
          "DiagnosisOrProblemStatus",
        ),
        this.sharedservice.fetchOdataDirectionmasters("", ""),
        this.sharedservice.fetchOdatafrequencymasters("", ""),
        this.sharedservice.getDrugFormList("", ""),
        this.sharedservice.fetchOdataDurationMasters("", ""),
        this.sharedservice.getRouteOfAdministratorList("", ""),
        this.sharedservice.getServicesList("type eq 'servicegroup'", ""),
        this.sharedservice.fetchOdataParameterName(
          "",
          "id,name,displayName,unitofMeasurement",
        ),
        //this.sharedservice.fetch_Enum_From_CPOEService("Uom")
        //  this.patientorderService.fetch_Enum("Uom")
      ]).then(function (response: any) {
        current.stageTypeData = response[0];
        current.statusData = response[1];
        current.durationData = response[2].value;
        if (current.durationData) {
          current.durationData.forEach((element) => {
            element.displayName = element.name;
          });
        }
        current.vitalSignParameterNameUOM = response[3].value;
        if (current.vitalSignParameterNameUOM) {
          current.vitalSignParameterNameUOM.forEach((element) => {
            element.displayName = element.name;
          });
        }

        current.allergiesDataList = response[4].value;
        if (current.allergiesDataList) {
          current.allergiesDataList.forEach((element) => {
            element.displayName = element.name;
          });
        }

        current.ReactionsDataList = response[5].value;
        if (current.ReactionsDataList) {
          current.ReactionsDataList.forEach((element) => {
            element.displayName = element.name;
          });
        }

        current.SeveritiesDataList = response[6].value;
        if (current.SeveritiesDataList) {
          current.SeveritiesDataList.forEach((element) => {
            element.displayName = element.name;
          });
        }

        current.laboratoryList = response[8].value;
        // current.medicationList = response[9].value;
        current.questionList = response[9].value;
        current.DiagnosisOrProblemStatusData = response[10];
        current.soapNotesCommon.directionmastersData = response[11].value;
        current.soapNotesCommon.frequencymastersData = response[12].value;
        current.soapNotesCommon.DrugFormData = response[13].value;
        current.soapNotesCommon.durationmastersData = response[14].value;
        current.soapNotesCommon.routeOfAdministrationData = response[15].value;
        current.soapNotesCommon.serviceGroupList = response[16].value;
        current.vitalSignParameterNameData = response[17].value;
        current.visitHistoriesData.vitalSignParameterNameData =
          current.vitalSignParameterNameData;
        resolve();
      });
    });
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleIds + ")",
          "id,name,displayName",
        ),
        this.sharedservice.getServicelist(
          "id in(" + moduleIds + ")",
          "id,Code,name,displayName",
          false,
        ),
      ]).then(function (response: any) {
        current.medicationList = response[0].value;
        current.otherServicesList = response[1].value;
        resolve();
      });
    });
  }

  bindOtherOrderData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getServicelist(
          "id in(" + moduleIds + ")",
          "id,Code,name,displayName,serviceGroupId",
          false,
        ),
      ]).then(function (response: any) {
        current.otherServicesList = response[0].value;
        resolve();
      });
    });
  }

  bindConsumableOrderData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getConsumableFilterList(
          "(id in(" +
          moduleIds +
          ") and itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
          "",
        ),
      ]).then(function (response: any) {
        current.ConsumableList = response[0].value;
        resolve();
      });
    });
  }

  bindUomData(uomIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getUOMList(
          "id in(" + uomIds + ")",
          "id,name,displayName",
        ),
      ]).then(function (response: any) {
        current.strengthUomData = response[0].value;
        resolve();
      });
    });
  }

  async bindVital(roundNoteNo?): Promise<any> {
    if (this.visitType == "INPATIENT") {
      await this.getRoundNoteNoList(roundNoteNo);
    }
    return new Promise((resolve) => {
      var endDate = this.datepipe.transform(
        new Date(),
        this.commonmethod.inputMomentDateFormat,
      );
      if (
        this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
        this.item.patientId != undefined &&
        this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
        this.item.appointmentId != undefined
      ) {
        this.item.portletDetails = [];
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        let patConsSeqId =
          this.roundNote?.id ?? "00000000-0000-0000-0000-000000000000";
        if (
          this.visitType == "INPATIENT" &&
          this.item?.serialized &&
          patConsSeqId == "00000000-0000-0000-0000-000000000000"
        ) {
          this.vitalReportData = [];
          this.summaryReportData.vitalData = [];
          this.summaryReportData.displayDate = "";
          this.vitalSignParameterEdit =
            new PatientVitalSignRecordingAndReviewingModel();
          resolve([]);
        } else {
          this.sharedservice
            .getByPatientConsultationSeqid(
              this.item.patientId,
              this.item.appointmentId,
              patConsSeqId,
              "00000000-0000-0000-0000-000000000000",
              "",
              endDate,
            )
            .then((response: any) => {
              this.vitalReportData = [];
              this.summaryReportData.vitalData = [];
              this.summaryReportData.displayDate = "";
              this.vitalSignParameterEdit =
                new PatientVitalSignRecordingAndReviewingModel();

              if (response.item1.length > 0) {
                response.item1.forEach((element) => {
                  var vitalDate = element.vitalSignChartDate;
                  this.summaryReportData.displayDate = this.datepipe.transform(
                    vitalDate,
                    this.commonmethod.datepipeFormat,
                  );
                  element.displayDateTime = this.datepipe.transform(
                    element.vitalSignChartDate,
                    this.commonmethod.inputMomentDateFormat,
                  );
                  element.displayDateTime =
                    element.displayDateTime + " " + element.vitalSignChartTime;
                });

                var sortData = response.item1.sort((a, b) => {
                  return (
                    <any>new Date(b.displayDateTime) -
                    <any>new Date(a.displayDateTime)
                  );
                });

                if (sortData[0]) {
                  this.vitalSignParameterEdit = sortData[0];
                  sortData[0].vitalSignRecordingDetails.forEach((element) => {
                    this.data = element.vitalValue;
                    if (
                      this.data != "undefined" &&
                      this.data != null &&
                      this.data != "NaN" &&
                      this.data != ""
                    ) {
                      this.vitalReportDate = moment(
                        sortData[0].displayDateTime,
                        "YYYY-MM-DD hh:mm a",
                      ).format("DD/MM/YYYY hh:mm a");

                      if (this.vitalReportDate) {
                        this.BindMasterDataVital(this.item.patientId).then(
                          () => {
                            var dob = this.commonmethod.CalculateAgeGender(
                              this.patientData[0].dob,
                              this.patientData[0].gender,
                            );
                            var dobData = dob.split(/[\s,]+/);
                            this.item.age = dobData[0];
                            this.vitalReportData = [];

                            sortData[0].vitalSignRecordingDetails.forEach(
                              (element) => {
                                // element.isskipInDesign = false;
                                const grouped = this.groupBy(
                                  sortData[0].vitalSignRecordingDetails,
                                );
                                grouped.forEach((element) => {
                                  if (
                                    element.vitalSignChartSectionId !==
                                    "00000000-0000-0000-0000-000000000000"
                                  ) {
                                    for (
                                      let index = 0;
                                      index <
                                      sortData[0].vitalSignRecordingDetails
                                        .length;
                                      index++
                                    ) {
                                      if (
                                        sortData[0].vitalSignRecordingDetails[
                                          index
                                        ].vitalSignChartSectionId ===
                                        element.vitalSignChartSectionId
                                      ) {
                                        var objModel =
                                          new VitalSignChartConfigurationGroupModel();
                                        objModel.index = index;
                                        objModel.vitalSignChartSectionId =
                                          element.vitalSignChartSectionId;
                                        this.vitalSignChartGroupData.push(
                                          objModel,
                                        );
                                      }
                                    }
                                  }
                                });
                                if (
                                  element.vitalSignChartSectionId !==
                                  "00000000-0000-0000-0000-000000000000"
                                ) {
                                  sortData[0].vitalSignRecordingDetails[
                                    this.vitalSignChartGroupData[1].index
                                  ].isskipInDesign = true;
                                }
                              },
                            );

                            sortData[0].vitalSignRecordingDetails.sort(
                              (a, b) =>
                                a.vitalSignChartSectionId -
                                b.vitalSignChartSectionId,
                            );
                            sortData[0].vitalSignRecordingDetails.forEach(
                              (vitals, index) => {
                                let vitalReport = new VitalReportData();
                                var vital =
                                  this.vitalSignParameterNameData.find(
                                    (a) => a.id == vitals.vitalSignParameterId,
                                  );
                                var isGendar = false;
                                var isData = false;
                                //if (!vitals.isskipInDesign) {
                                if (
                                  vital &&
                                  vital.unitofMeasurement !=
                                  "00000000-0000-0000-0000-000000000000"
                                ) {
                                  var Unit =
                                    this.vitalSignParameterNameUOM.find(
                                      (x) => x.id == vital.unitofMeasurement,
                                    );
                                  if (Unit) {
                                    vitalReport.vitalUnit =
                                      "( " + Unit.displayName + " )";
                                  }
                                }
                                if (
                                  (vitals.vitalSignParameter.parameterType ==
                                    "NUMERIC" ||
                                    vitals.vitalSignParameter.parameterType ==
                                    "INTEGER" ||
                                    vitals.vitalSignParameter.parameterType ==
                                    "DECIMAL") &&
                                  vitals.vitalSignParameter
                                    .parameterReference == "MULTIPLE"
                                ) {
                                  if (
                                    vitals.vitalSignParameter
                                      .referencerangedetails.length > 0
                                  ) {
                                    if (
                                      vitals.vitalSignParameter.genderWise &&
                                      vitals.vitalValue
                                    ) {
                                      var GenderWiseData =
                                        vitals.vitalSignParameter.referencerangedetails.filter(
                                          (item) =>
                                            item.gender ==
                                            this.patientData[0].gender,
                                        );

                                      var status = this.vitalHighLow(
                                        GenderWiseData,
                                        vitals,
                                        dobData,
                                      );
                                      if (status) {
                                        vitalReport.vitalStatus = status;
                                        isGendar = true;
                                      }
                                    }

                                    if (
                                      vitals.vitalSignParameter.ageWise &&
                                      !isGendar &&
                                      vitals.vitalValue
                                    ) {
                                      var AgeWiseData =
                                        vitals.vitalSignParameter.referencerangedetails.filter(
                                          (item) => item.gender == "",
                                        );
                                      var status = this.vitalHighLow(
                                        AgeWiseData,
                                        vitals,
                                        dobData,
                                      );
                                      if (status)
                                        vitalReport.vitalStatus = status;
                                    }
                                  }
                                }
                                if (
                                  vitals.vitalValue == "undefined" ||
                                  vitals.vitalValue == null ||
                                  vitals.vitalValue == 0 ||
                                  vitals.vitalValue == "NaN"
                                ) {
                                  vitals.vitalValue = "";
                                }
                                if (vitalReport.vitalStatus == "low")
                                  vitalReport.vitalValue =
                                    vitals.vitalValue + " ↓ ";
                                else if (vitalReport.vitalStatus == "high")
                                  vitalReport.vitalValue =
                                    vitals.vitalValue + " ↑ ";
                                else vitalReport.vitalValue = vitals.vitalValue;

                                if (
                                  vitals.vitalSignChartSectionId !=
                                  "00000000-0000-0000-0000-000000000000"
                                ) {
                                  this.selectVitalSignChart(
                                    vitals.vitalSignChartSectionId,
                                  ).then(() => {
                                    vitalReport.vitalName =
                                      this.soapNotesCommon.vitalName;
                                  });
                                  vitalReport.chartSectionId =
                                    vitals.vitalSignChartSectionId ==
                                      "00000000-0000-0000-0000-000000000000"
                                      ? "none"
                                      : vitals.vitalSignChartSectionId;
                                  // var current_index = index;
                                  // if (sortData[0].vitalSignRecordingDetails[current_index].vitalValue == "undefined" || sortData[0].vitalSignRecordingDetails[current_index].vitalValue == null || sortData[0].vitalSignRecordingDetails[current_index].vitalValue == 0) {
                                  //   sortData[0].vitalSignRecordingDetails[current_index].vitalValue = "";
                                  //   if (sortData[0].vitalSignRecordingDetails[current_index].vitalValue)
                                  //     vitalReport.vitalValue = vitals.vitalValue + '/' + sortData[0].vitalSignRecordingDetails[current_index + 1].vitalValue;
                                  // } else {
                                  //   if (vitals.vitalValue)
                                  //     vitalReport.vitalValue = vitals.vitalValue + '/' + sortData[0].vitalSignRecordingDetails[current_index + 1].vitalValue;
                                  //   else
                                  //     vitalReport.vitalValue = sortData[0].vitalSignRecordingDetails[current_index].vitalValue;
                                  // }

                                  if (this.vitalReportData.length > 0) {
                                    var data = this.vitalReportData.find(
                                      (x) =>
                                        x.chartSectionId ==
                                        vitals.vitalSignChartSectionId,
                                    );
                                    if (data && data.vitalValue) {
                                      isData = true;
                                      var val = vitals.vitalValue
                                        ? vitals.vitalValue ||
                                        vitals.vitalValue != null
                                        : "";
                                      var value = "/" + val;
                                      data.vitalValue += value;
                                    } else {
                                      isData = false;
                                    }
                                  }
                                } else {
                                  vitalReport.vitalName =
                                    vitals.vitalSignParameter.name;
                                }
                                vitalReport.sequenceNumber =
                                  vitals.sequenceNumber;

                                vitalReport.vitalDate =
                                  this.commonmethod.DiffDuration(
                                    sortData[0].displayDateTime,
                                  );
                                if (!isData)
                                  this.vitalReportData.push(vitalReport);
                                // }
                              },
                            );
                            if (
                              this.vitalReportData &&
                              this.vitalReportData.length > 0 &&
                              this.vitalReportData[0].sequenceNumber
                            ) {
                              this.vitalReportData.sort(
                                (a, b) => a.sequenceNumber - b.sequenceNumber,
                              );
                            }

                            this.summaryReportData.vitalData =
                              this.vitalReportData;
                            if (this.summaryReportData.vitalData.length > 0) {
                              this.alterSummaryVarible(
                                this.portletDetail.vital,
                                "vitalSummary",
                              );
                            }
                          },
                        );
                      }
                    }
                  });

                  resolve(this.vitalReportData);
                } else {
                  this.vitalSignParameterEdit =
                    new PatientVitalSignRecordingAndReviewingModel();
                }
              } else {
                resolve(null);
              }
            })
            .catch((reason) => {
              resolve(null);
            });
        }
      }
    });
  }

  groupBy(data) {
    return data.reduce((r, { vitalSignChartSectionId }) => {
      if (
        !r.some((o) => o.vitalSignChartSectionId == vitalSignChartSectionId)
      ) {
        r.push({
          vitalSignChartSectionId,
          groupItem: data.filter(
            (v) => v.vitalSignChartSectionId == vitalSignChartSectionId,
          ),
        });
      }
      return r;
    }, []);
  }

  groupByService(data) {
    return data.reduce((r, { serviceGroup }) => {
      if (!r.some((o) => o.serviceGroup == serviceGroup)) {
        r.push({
          serviceGroup,
          groupItem: data.filter((v) => v.serviceGroup == serviceGroup),
        });
      }
      return r;
    }, []);
  }

  selectVitalSignChart(event): Promise<string> {
    return new Promise((resolve) => {
      this.sharedservice
        .fetchOdataChartSection("id eq " + event, "")
        .then((Response: any) => {
          this.soapNotesCommon.vitalName = Response.value[0].displayName;
          resolve(this.soapNotesCommon.vitalName);
        });
    });
  }

  private BindMasterData(dianosisIds?): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.chiefcomplaintservice.fetchOdata("", ""),
        this.diagnosisService.fetchOdata(
          "id in( " + dianosisIds + ")",
          "id,name,displayName,description,code,terminologyId",
        ),
      ]).then(function (response: any) {
        current.appoinmentlist = response[0].value;
        current.problemsDisplayData = response[1].value;
        resolve();
      });
    });
  }

  get sortData() {
    return this.itemDetail.sort((a, b) => {
      return (
        <any>new Date(b.displayDateTime) - <any>new Date(a.displayDateTime)
      );
    });
  }

  public disableComponent(
    node?: string,
    protletid?,
    odlport?,
    otherPort?: boolean,
    value?,
  ) {
    var listData = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
    var datacontent;
    if (listData) {
      datacontent = listData.displayName;
    }
    if (
      (node != null && odlport != null && node == odlport) ||
      (odlport &&
        datacontent &&
        datacontent.toLowerCase() == odlport.toLowerCase())
    ) {
      return;
    }

    if (
      (node != null || node != undefined) &&
      (odlport === null || odlport === undefined)
    ) {
      odlport = node;
    } else {
      odlport = odlport;
    }

    if (odlport === "vitalsignsreviewandrecording") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      const vitals =
        this.vitalSignsComponent.PatientVitalSignRecordingsComponent.item.vitalSignRecordingDetails.find(
          (x) => x.vitalDefualtValue,
        );
      if (vitals && vitals.vitalDefualtValue != undefined) {
        this.vitalSignsComponent.PatientVitalSignRecordingsComponent.save(
          "",
          true,
        );
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hideVitalRecordingLeft = false;
        this.hide = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "labreport") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.labReportDetailsComponent.item.investigationDisplay != undefined
      ) {
        this.labReportDetailsComponent.save(event);
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hideLabReportLeft = false;
        this.hide = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "Capture") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      this.hideWebCameraLeft = false;
      this.hide = false;
      this.hideDynemicLeft = false;
      this.disableAllComponent = false;
      this.webCameraComponent.save("");
      this.OnSelectClick(
        this.header,
        node,
        value,
        false,
        protletid,
        this.disableAllComponent,
      );
    }
    if (odlport === "histories") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.dWBHistoriesComponent.item.familyDetail != null ||
        this.dWBHistoriesComponent.item.medicalDetail != null ||
        this.dWBHistoriesComponent.item.socialDetail != null ||
        this.dWBHistoriesComponent.item.surgicalHistory != null
      ) {
        this.dWBHistoriesComponent.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hideHistoryLeft = false;
        this.hide = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "allergy") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      this.addAllergiesComponent.AllergiesAddComponent.save("");
      this.hideAllergyLeft = false;
      this.hide = false;
      this.hideDynemicLeft = false;
      this.disableAllComponent = false;
      this.OnSelectClick(
        this.header,
        node,
        value,
        false,
        protletid,
        this.disableAllComponent,
      );
    }
    if (odlport === "chiefcomplaints") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.patientChiefComplaintsComponent.item.displayCheifName != null &&
        this.patientChiefComplaintsComponent.item.displayCheifName != undefined
      ) {
        this.patientChiefComplaintsComponent.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hideChiefComplaintLeft = false;
        this.hide = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "diagnosisandproblemlistreviewandrecording") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.diagnosisDetailRecordingComponent.itemDiaDetail.diagnosisName &&
        this.diagnosisDetailRecordingComponent.itemDiaDetail.diagnosisName !=
        null
      ) {
        this.diagnosisDetailRecordingComponent.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hideDiagnosis = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "medications") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.orderItemDetailComponent.patientmedicationorder.item
          .displayMedication &&
        this.orderItemDetailComponent.patientmedicationorder.item
          .displayMedication != null
      ) {
        this.orderItemDetailComponent.patientmedicationorder.save(true);
        this.hideMedicationLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = true;
        this.hideMedicationLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (
      odlport != undefined &&
      odlport != null &&
      odlport.toLowerCase() === "otherOrders".toLowerCase()
    ) {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.orderItemDetailComponent.patientlaborder.item
          .serviceOrderDetails &&
        this.orderItemDetailComponent.patientlaborder.item
          .serviceOrderDetails != null
      ) {
        this.orderItemDetailComponent.patientlaborder.save(true);
        this.hideOtherOrdersLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = true;
        this.hideOtherOrdersLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }

    if (odlport === "billing") {
      this.billingDetailComponent.back = true;
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.billingDetailComponent.itemInvoice.invoicePayment.totalAmount > 0
      ) {
        this.billingDetailComponent.saveBillingClick("", false);
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = true;
        this.hideBillingLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }

    if (odlport === "problems") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.addProblemComponent.problemDetails.itemProblemDetail.problemName &&
        this.addProblemComponent.problemDetails.itemProblemDetail.problemName !=
        null
      ) {
        this.addProblemComponent.problemDetails.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = true;
        this.hideProblemLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "assessmentandplan") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.assesmentPlanComponent.item.analysisPlanDetail &&
        this.assesmentPlanComponent.item.analysisPlanDetail != null
      ) {
        this.assesmentPlanComponent.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hideAssesmentPlanLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "documents(soapnotes/uploadeddocuments)") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.fileManagerComponent.item.fileList &&
        this.fileManagerComponent.item.fileList.length > 0
      ) {
        this.fileManagerComponent.fileUpload("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hideDocumentLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "refractioncorrection") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      this.addRefractionCorrectionComponent.save("");
      this.hide = false;
      this.hideRefractionCorrectionLeft = false;
      this.hideDynemicLeft = false;
      this.disableAllComponent = false;
      this.OnSelectClick(
        this.header,
        node,
        value,
        false,
        protletid,
        this.disableAllComponent,
      );
    }
    if (odlport === "reviewofsystems") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.reviewSystemDataEdit.reviewSystemDetail &&
        this.reviewSystemDataEdit.reviewSystemDetail != null
      ) {
        this.reviewOfSystemSearchComponent.save(
          this.reviewSystemDataEdit,
          false,
        );
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hideReviewOfSystemLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "objective/physicalexamination") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        (this.subjectiveObjectiveDataEdit.objectiveDetail &&
          this.subjectiveObjectiveDataEdit.objectiveDetail != null) ||
        (this.subjectiveObjectiveDataEdit.subjectiveDetail &&
          this.subjectiveObjectiveDataEdit.subjectiveDetail != null)
      ) {
        this.objectiveSearchComponent.save(
          this.subjectiveObjectiveDataEdit,
          false,
        );
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hidePhysicalExaminationLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (odlport === "followup") {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }
      if (
        this.followUpComponent.item.followUpAfter &&
        this.followUpComponent.item.followUpAfter != null
      ) {
        this.followUpComponent.save("");
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      } else {
        this.hide = false;
        this.hideFollowUpLeft = false;
        this.hideDynemicLeft = false;
        this.disableAllComponent = false;
        this.OnSelectClick(
          this.header,
          node,
          value,
          false,
          protletid,
          this.disableAllComponent,
        );
      }
    }
    if (
      this.questionAnsCnt.some((e) => "dy-" + e.id === odlport) ||
      this.questionAnsCnt.some(
        (x) => x.name.replace(/\s/g, "").toLowerCase() == odlport,
      )
    ) {
      var list = this.questionAnsCnt.find((e) => "dy-" + e.id === node);
      if (list) {
        this.header = list.displayName;
      }

      if (this.dynemicPortletComponent.isDataEdited) {
        if (!list) {
          this.dynemicPortletComponent.portletNameId = node;
        }
        // this.dynemicPortletComponent.nextportletNameId = list.displayName
        this.dynemicPortletComponent.save("", false, true);
        // this.onCancelClick({ portletName: this.header, node: node, value: value, boolData: false, portletId: protletid, saveAndNext: true, disableAllComponent: this.disableAllComponent, portletSwitch: true });
        // this.onCancelClick({ portletName: this.header, saveAndNext: true, portletSwitch: true });
        // return
      }
      this.hide = false;
      this.hideDynemicLeft = false;
      this.disableAllComponent = false;
      // this.onCancelClick({ portletName: this.header, saveAndNext: true, portletSwitch: true });
      this.OnSelectClick(
        this.header,
        node,
        value,
        false,
        protletid,
        this.disableAllComponent,
      );
      // this.oldPort = node
      // this.OnSelectClick(this.header, node, value, false, protletid, this.disableAllComponent);
    }
  }

  public changeCrNo(event: any) {
    this.medicationItem.orderdetails = new Array<OrderdetailModel>();
    this.patientorderService
      .getOrderByPatientIdVisitNumber(
        this.item.patientId,
        this.item.appointmentId,
        "Pending",
      )
      .then((response) => {
        if (response) {
          this.medicationItem = response;
        }
      });
    this.appointmentListDataByPatient =
      this.patientInfoComponent.appointmentListDataByPatient;
    this.appointmentListDataByPatient.forEach((ele) => {
      this.appIds.push(ele.id);
      this.visitHistoriesData.appIds?.push(ele.id);
    });
    this.patientVitalSignRecordingAndReviewingService.patientId =
      this.item.patientId;
    this.patientVitalSignRecordingAndReviewingService.crNo =
      this.item.motherCrNo;
    this.patientVitalSignRecordingAndReviewingService.code =
      this.item.displayCode;
    this.patientVitalSignRecordingAndReviewingService.visitTypeId =
      this.item.visitTypeId;
    this.patientVitalSignRecordingAndReviewingService.appointmentId =
      this.item.appointmentId;
    this.patientVitalSignRecordingAndReviewingService.facilityId =
      this.item.facilityId;
    if (this.hideDocument == false) {
      this.bindDocumentData(this.item);
    }
    // Enable preview after patient data is loaded
    if (
      this.item.patientId &&
      this.item.patientId !== "00000000-0000-0000-0000-000000000000" &&
      this.item.appointmentId &&
      this.item.appointmentId !== "00000000-0000-0000-0000-000000000000" &&
      this.columnData.length > 0
    ) {
      // Wait for data to be fully loaded
      setTimeout(() => {
        this.previewDisabled = false;
        this.loadSavedTemplate();
      }, 2000);
    }
  }

  clearPortlets() {
    this.isFullScaleWidth = true;
    this.hideVitalRecording = true;
    this.hideDiagnosis = true;
    this.hideReviewOfSystem = true;
    this.hidePhysicalExamination = true;
    this.hideDocument = true;
    this.hideChiefComplaint = true;
    this.hideAssesmentPlan = true;
    this.hideAllergy = true;
    this.hideHistory = true;
    this.hideProblem = true;
    this.hideMedication = true;
    this.hideOtherOrders = true;
    this.hideLabReport = true;
    this.hideFollowUp = true;
    // this.hideCanvas = true;
    this.hideBilling = true;
    this.hideRefractionCorrection = true;
    this.hideWebCamera = true;
  }

  public async selectNotesTemplate(event, dynamicTemplateData?, roundNoteNo?) {
    this.countMethod++;
    SwalLoaderUtility.showLoader();
    this.signAndForwardDetailsService
      .fetchOdata(
        "patientId eq " +
        this.patientId +
        " and appointmentId eq " +
        this.appointmentId,
        "*",
      )
      .then((res) => {
        const data = res.value
          .map((item) => ({ ...item, createdAt: new Date(item.createdAt) })) // Ensure createdAt is a Date object
          .sort((a, b) => b.createdAt - a.createdAt)[0];
        if (data) {
          if (
            data.forwardTo === this.doctor &&
            data.forwardFor === "FORWARDINGFORSIGNATURE" &&
            this.item.isSigned !== true
          ) {
            this.isSignDisable = false;
          } else {
            this.isSignDisable = true;
          }
        }
      });
    if (this.value) {
      if (
        this.value === "medications" ||
        this.value.toLowerCase() === "otherOrders".toLowerCase() ||
        this.value.toLowerCase() === "roundnotes".toLowerCase() ||
        this.value.toLowerCase() === "OTNotes".toLowerCase() ||
        this.value.toLowerCase() === "General".toLowerCase() ||
        this.value.toLowerCase() === "PATIENT".toLowerCase() ||
        this.value.toLowerCase() === "DWB".toLowerCase() ||
        this.value.toLowerCase() ===
        "vitalsignsreviewandrecording".toLowerCase() ||
        this.value.toLowerCase() === "dischargeSummary".toLowerCase()
      ) {
        this.disableAllComponent = false;
      } else {
        this.disableAllComponent = true;
      }
    }

    if (
      this.notesTemplatelistComponent.selected === null ||
      this.notesTemplatelistComponent.selected === undefined ||
      this.notesTemplatelistComponent.selected === ""
    ) {
      this.notesTemplatelistComponent.selected = event;
      // Keep NotesTemplate form control in sync for default/programmatic selection.
      this.formGroup?.get("NotesTemplate")?.patchValue(event ?? null, {
        emitEvent: false,
      });
      this.templateoldid = event;
    }

    if (this.disableAllComponent == false) {
      if (this.notesTemplatelistComponent.selected) {
        this.templateoldid = this.notesTemplatelistComponent.selected;
      }
    } else {
      setTimeout(() => {
        this.item.templateId = this.templateoldid;
        this.notesTemplatelistComponent.selected = this.item.templateId;
        this.formGroup?.get("NotesTemplate")?.patchValue(
          this.item.templateId ?? null,
          { emitEvent: false },
        );
      }, 50);
    }
    if (event && event != "00000000-0000-0000-0000-000000000000") {
      if (this.value === null || this.value === undefined) {
        this.refreshPortlet();
        // this.clearPortlets();
      }
      //  this.questionAnsCnt = [];
      this.summaryReportData.questionAnsCnt = [];
      this.selectedColumnItems = [];
      if (!this.soapNotesCommon.isTemplateData) this.SelectSummaryColumns = [];
      this.selectedColumnIds = [];
      this.selectedTempltedIds = [];
      this.SelectedTemplatelist = [];
      this.defaultSelectedTemplate = [];
      this.portletIds = [];
      this.item.templateId = event;
      this.formGroup?.get("NotesTemplate")?.patchValue(event ?? null, {
        emitEvent: false,
      });
      if (
        this.value &&
        this.value.toLowerCase() === "dischargeSummary".toLowerCase()
      ) {
        this.value = null;
        var templatesId = this.isSerialValue.find(
          (x) =>
            x.name.replace(/\s/g, "").toLowerCase() ===
            "dischargeSummary".toLowerCase(),
        );
        if (templatesId) {
          event = templatesId.id;
          this.notesTemplatelistComponent.selected = event;
          this.templateoldid = event;
          this.item.templateId = event;
          this.formGroup?.get("NotesTemplate")?.patchValue(event ?? null, {
            emitEvent: false,
          });
        } else {
          event = event;
        }
      }
      if (
        this.noteTemp &&
        this.noteTemp.toLowerCase() === "dischargeSummary".toLowerCase()
      ) {
        var templatesId = this.isSerialValue.find(
          (x) =>
            x.name.replace(/\s/g, "").toLowerCase() ===
            "dischargeSummary".toLowerCase(),
        );
        if (templatesId) {
          event = templatesId.id;
          this.notesTemplatelistComponent.selected = event;
          this.templateoldid = event;
          this.item.templateId = event;
        } else {
          event = event;
        }
      }
      // this.item.serialized = this.isSerialValue.find(x => x.id == event).serialized;
      var serialized = this.isSerialValue.find((x) => x.id == event);
      if (serialized != null || serialized != undefined) {
        this.item.serialized = serialized.serialized;
        this.serialized = serialized.serialized;
        this.soapNotesCommon.serialized = serialized.serialized;
        this.item.soapNoteType = serialized.soapNoteType;
        this.soapNoteType = serialized.soapNoteType;
        this.soapNotesCommon.soapNoteType = serialized.soapNoteType;
      }
      // this.serialized = this.isSerialValue.find(x => x.id == event).serialized;

      // this.soapNotesCommon.serialized = this.isSerialValue.find(x => x.id == event).serialized;
      // this.item.soapNoteType = this.isSerialValue.find(x => x.id == event).soapNoteType;
      // this.soapNoteType = this.isSerialValue.find(x => x.id == event).soapNoteType;
      // this.soapNotesCommon.soapNoteType = this.isSerialValue.find(x => x.id == event).soapNoteType;
      if (this.visitType === "INPATIENT") {
        if (this.isRoundNoteRefresh === true && roundNoteNo != undefined) {
          await this.getRoundNoteNoList(roundNoteNo);
        }
        if (this.item.serialized === false) {
          this.item.isGenerateNewRoundNote = false;
          this.newRoundNote = false;
        }
      }

      if (dynamicTemplateData != undefined && dynamicTemplateData.length > 0) {
        dynamicTemplateData.forEach((element) => {
          this.portletIds.push(element.id);
          this.visitHistoriesData.portletIds?.push(element.id);
        });
        this.portletIds = this.portletIds.filter(
          function (item, index, inputArray) {
            return inputArray.indexOf(item) == index;
          },
        );
        this.portletIdsList = this.portletIds;
        if (
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined &&
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined
        ) {
          this.templatesectionService
            .getbytemplatelistid(
              this.portletIds,
              this.item.patientId,
              this.item.appointmentId,
            )
            .then(
              (response) => {
                if (response.length > 0) {
                  this.questionAnsCnt = [];
                  this.summaryReportData.questionAnsCnt = [];
                  this.selectedColumnItems = [];
                  if (!this.soapNotesCommon.isTemplateData)
                    this.SelectSummaryColumns = [];
                  this.selectedColumnIds = [];
                  this.selectedTempltedIds = [];
                  this.SelectedTemplatelist = [];
                  this.defaultSelectedTemplate = [];
                  this.portletIds = [];
                  this.isFullScaleWidth = false;
                  response.forEach((element) => {
                    this.columnData.forEach((colelement) => {
                      if (colelement.id === element.id) {
                        this.selectedColumnIds.push(colelement);
                      }
                    });
                    this.selectedColumnItems = this.selectedColumnIds;
                    this.onApplyColumn();
                    if (element.portletDetails) {
                      var list = JSON.parse(
                        element.portletDetails.dynemicPortletValue,
                      );
                      element.portletDetails.dynemicPortletValue = [];
                      list.forEach((elementPortlet) => {
                        var listQA = new DynemicModel();
                        // var qa = JSON.parse(elementPortlet);
                        var qa;
                        if (this.IsJsonString(elementPortlet)) {
                          qa = JSON.parse(elementPortlet);
                        } else {
                          qa = elementPortlet;
                        }
                        // var qa = elementPortlet;
                        listQA.question = this.questionList.find(
                          (x) => x.id === qa.question,
                        ).displayName;
                        if (
                          qa.answer === "No" ||
                          qa.answer === "Yes" ||
                          qa.answer === "True" ||
                          qa.answer === "False" ||
                          qa.answer === "Positive" ||
                          qa.answer === "Negative" ||
                          qa.answer === "Positive" ||
                          qa.answer === "Negative" ||
                          typeof qa.answer === "string"
                        ) {
                          if (moment.isDate(qa.answer)) {
                            listQA.dateAnswer = qa.answer;
                            listQA.answer = this.datepipe.transform(
                              new Date(Date.parse(qa.answer)),
                              this.commonmethod.datepipeFormat,
                            );
                          } else {
                            listQA.answer = qa.answer;
                          }
                        } else {
                          let selectedItem = qa.sentenceToAppears.filter(
                            (x) => x.checked === true,
                          );
                          this.multipleAns = [];
                          selectedItem.forEach((ans) => {
                            if (ans.sentenceToAppearChildren.length > 0) {
                              let selectedChildItem =
                                ans.sentenceToAppearChildren.filter(
                                  (x) => x.checked === true,
                                );
                              if (selectedChildItem.length > 0)
                                listQA.sentenceToAppears =
                                  ans.answerOrResponse +
                                  " " +
                                  "(" +
                                  String(
                                    selectedChildItem.map(
                                      (a) => a.answerOrResponse,
                                    ),
                                  ).replace(/,/g, ", ") +
                                  ")";
                              else
                                listQA.sentenceToAppears = ans.answerOrResponse;
                            } else {
                              listQA.sentenceToAppears = ans.answerOrResponse;
                            }
                            this.multipleAns.push(listQA.sentenceToAppears);
                          });
                          listQA.sentenceToAppears =
                            this.multipleAns.toString();
                          listQA.sentenceToAppears =
                            listQA.sentenceToAppears.replace(/,/g, ", ");
                          listQA.sentenceToAppearList = qa.sentenceToAppears;
                          listQA.answerList = qa.answer;
                        }
                        element.portletDetails.dynemicPortletValue.push(listQA);
                      });
                    }
                    if (
                      element &&
                      element.sectionType === "QUESTIONANDANSWERS"
                    ) {
                      this.hideDymeicPortlet = true;
                      this.questionAnsCnt.push(element);
                      this.summaryReportData.questionAnsCnt =
                        this.questionAnsCnt;
                    }
                    if (element.name === this.portletDetail.vital) {
                      this.hideVitalRecording = false;
                    } else if (element.name === this.portletDetail.diagnosis) {
                      this.hideDiagnosis = false;
                    } else if (
                      element.name === this.portletDetail.riviewOfSystem
                    ) {
                      this.hideReviewOfSystem = false;
                    } else if (
                      element.name === this.portletDetail.subjectiveObjective
                    ) {
                      this.hidePhysicalExamination = false;
                    } else if (element.name === this.portletDetail.documents) {
                      this.hideDocument = false;
                    } else if (
                      element.name === this.portletDetail.chiefComplaint
                    ) {
                      this.hideChiefComplaint = false;
                    } else if (
                      element.name === this.portletDetail.refractionCorrection
                    ) {
                      this.hideRefractionCorrection = false;
                    } else if (
                      element.name === this.portletDetail.assesmentPlan
                    ) {
                      this.hideAssesmentPlan = false;
                    } else if (element.name === this.portletDetail.allergy) {
                      this.hideAllergy = false;
                    } else if (element.name === this.portletDetail.histories) {
                      this.hideHistory = false;
                    } else if (element.name === this.portletDetail.problems) {
                      this.hideProblem = false;
                      if (this.addProblemComponent) {
                        this.addProblemComponent.problemDetails.ngOnInit();
                      }
                    } else if (
                      element.name === this.portletDetail.medications
                    ) {
                      this.hideMedication = false;
                    } else if (element.name === this.portletDetail.otherOrder) {
                      this.hideOtherOrders = false;
                    } else if (element.name === this.portletDetail.labReport) {
                      this.hideLabReport = false;
                    } else if (element.name === this.portletDetail.followUp) {
                      this.hideFollowUp = false;
                    }
                    // else if (element.name === this.portletDetail.drawingPad) {
                    //   this.hideCanvas = false;
                    // }
                    else if (element.name === this.portletDetail.billing) {
                      this.hideBilling = false;
                    } else if (
                      element.name === this.portletDetail.doctorWebCamera
                    ) {
                      this.hideWebCamera = false;
                    }
                  });
                  this.questionAnsCnt = Array.from(
                    new Set(this.questionAnsCnt),
                  );
                } else {
                  this.refreshPortlet();
                }
              },
              (reject: RejectedResponse) => {
                if (reject) {
                  SwalLoaderUtility.hideLoader();
                }
              },
            );
        }
      } else {
        if (
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined &&
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined
        ) {
          if (this.visitType === "INPATIENT" && this.serialized === true) {
            this.soapnotestamplateService
              .getroundnotebycode(
                this.roundNoteNo,
                this.item.visitNumberId,
                this.item.templateId,
              )
              .then(
                (response) => {
                  this.templates.length = 0;
                  this.item.soapNoteType = response.soapNoteType;
                  if (
                    response.visitType === "INPATIENT" &&
                    response.soapNoteType != undefined
                  ) {
                    this.item.roundNo =
                      response.patientConsultationSoapNotesSeq?.code;
                    if (this.roundNotesNo && this.roundNotesNo.length > 0) {
                      var id = this.roundNotesNo.find(
                        (x) => x === this.roundNoteNo,
                      );
                      if (
                        response.patientConsultationSoapNotesSeq != null &&
                        (id === undefined || id === null)
                      ) {
                        response.patientConsultationSoapNotesSeq.portletDetailsIp.length = 0;
                        response.tamplatesectionblockdetail.forEach((ele) => {
                          ele.templateSection.portletDetailsIp = null;
                        });
                        this.refreshPortlet();
                        SwalLoaderUtility.hideLoader();
                      }
                    } else {
                      if (
                        response.patientConsultationSoapNotesSeq != null &&
                        (this.roundNoteNo === null ||
                          this.roundNoteNo === undefined)
                      ) {
                        response.patientConsultationSoapNotesSeq.portletDetailsIp.length = 0;
                        response.tamplatesectionblockdetail.forEach((ele) => {
                          ele.templateSection.portletDetailsIp = null;
                        });
                        this.refreshPortlet();
                        SwalLoaderUtility.hideLoader();
                      }
                    }
                    // this.roundNoteNo = response.patientConsultationSoapNotesSeq?.code;
                    if (response.patientConsultationSoapNotesSeq != null) {
                      this.patientConsultationSoapNotesSeqId =
                        response.patientConsultationSoapNotesSeq.id;

                      this.roundNotePortletIds =
                        response.patientConsultationSoapNotesSeq.portletsIds;

                      if (
                        this.RoundNoteNoData &&
                        this.RoundNoteNoData.length === 0
                      ) {
                        this.isNewHid = false;
                      }
                      if (
                        this.RoundNoteNoData &&
                        this.RoundNoteNoData.length > 0
                      ) {
                        this.isNewHid = true;
                      }
                    }

                    var roundNoteDefaultTemplate =
                      this.soapNoteInTemplates.filter(
                        (x) => x.soapNoteType === this.item.soapNoteType,
                      );
                    this.notesTemplatelistComponent.setDataSource(
                      roundNoteDefaultTemplate,
                    );
                    this.notesTemplatelistComponent.selected =
                      roundNoteDefaultTemplate.find(
                        (x) => x.id === response.id,
                      )?.id; //response.id;
                    this.roundNotelistComponent.selected = this.roundNoteNo;
                    //this.item.templateId = event;
                  }
                  SwalLoaderUtility.hideLoader();
                  if (this.templates.length == 0) {
                    response.tamplatesectionblockdetail.forEach((ele) => {
                      this.templates.push(ele.templateSection);
                    });
                  }

                  this.patientConsultationSoapNotesService.sectionDataSubject.next(
                    this.templates,
                  );
                  this.questionAnsCnt = [];
                  this.divDisplaYSeq = [];
                  this.summaryReportData.questionAnsCnt = [];
                  this.selectedColumnItems = [];
                  if (!this.soapNotesCommon.isTemplateData)
                    this.SelectSummaryColumns = [];
                  this.selectedColumnIds = [];
                  this.selectedTempltedIds = [];
                  this.SelectedTemplatelist = [];
                  this.defaultSelectedTemplate = [];
                  this.portletIds = [];
                  this.portletIdssequence = [];
                  if (this.summaryReportData)
                    this.summaryReportData.soapNoteTemplateName =
                      response.printTitle;

                  if (response.tamplatesectionblockdetail.length > 0) {
                    this.notesTemplatelistComponent.selected = event;
                    this.isFullScaleWidth = false;
                    response.tamplatesectionblockdetail =
                      response.tamplatesectionblockdetail.sort((a, b) =>
                        a.templateSection.displaySequence <
                          b.templateSection.displaySequence
                          ? -1
                          : 1,
                      );
                    response.tamplatesectionblockdetail.forEach((element) => {
                      if (
                        dynamicTemplateData === undefined &&
                        this.columnData
                      ) {
                        this.columnData.forEach((colelement) => {
                          if (element.templateSection)
                            if (colelement.id === element.templateSection.id) {
                              this.selectedTempltedIds.push(
                                element.templateSection.id,
                              );
                              colelement.columnTitle =
                                element.customizedSectionname;
                              this.selectedColumnIds.push(colelement);
                              this.portletIdssequence.push(colelement);
                            }
                        });

                        // Print Template Dynamic Portlet Check Box Changes
                        if (
                          element.templateSection.sectionType ==
                          "SYSTEMDESIGNEDCONTAINERORPORTLET"
                        ) {
                          this.selectedColumnItems =
                            this.portletIdssequence.sort(
                              (a, b) =>
                                Number(a.displaySequence) -
                                Number(b.displaySequence),
                            );
                        } else if (
                          element.templateSection.sectionType ==
                          "QUESTIONANDANSWERS"
                        ) {
                          this.SelectSummaryColumns =
                            this.portletIdssequence.sort(
                              (a, b) =>
                                Number(a.displaySequence) -
                                Number(b.displaySequence),
                            );
                          this.selectedColumnItems = this.SelectSummaryColumns;
                        }
                        this.onApplyColumn();
                      }
                      if (
                        element.templateSection &&
                        element.templateSection.portletDetailsIp
                      ) {
                        var list = JSON.parse(
                          element.templateSection.portletDetailsIp
                            .dynemicPortletValue,
                        );
                        element.templateSection.portletDetailsIp.dynemicPortletValue =
                          [];
                        list.forEach((elementPortlet) => {
                          var listQA = new DynemicModel();
                          // var qa = JSON.parse(elementPortlet);
                          var qa;
                          if (this.IsJsonString(elementPortlet)) {
                            qa = JSON.parse(elementPortlet);
                          } else {
                            qa = elementPortlet;
                          }
                          // var qa = elementPortlet;
                          listQA.question = this.questionList.find(
                            (x) => x.id === qa.question,
                          ).displayName;
                          if (
                            qa.answer === "No" ||
                            qa.answer === "Yes" ||
                            qa.answer === "True" ||
                            qa.answer === "False" ||
                            qa.answer === "Positive" ||
                            qa.answer === "Negative" ||
                            qa.answer === "Positive" ||
                            qa.answer === "Negative" ||
                            typeof qa.answer === "string"
                          ) {
                            if (moment.isDate(qa.answer)) {
                              listQA.dateAnswer = qa.answer;
                              listQA.answer = this.datepipe.transform(
                                new Date(Date.parse(qa.answer)),
                                this.commonmethod.datepipeFormat,
                              );
                            } else {
                              listQA.answer = qa.answer;
                            }
                          } else {
                            let selectedItem = qa.sentenceToAppears.filter(
                              (x) => x.checked === true,
                            );
                            this.multipleAns = [];
                            selectedItem.forEach((ans) => {
                              if (ans.sentenceToAppearChildren.length > 0) {
                                let selectedChildItem =
                                  ans.sentenceToAppearChildren.filter(
                                    (x) => x.checked === true,
                                  );
                                if (selectedChildItem.length > 0)
                                  listQA.sentenceToAppears =
                                    ans.answerOrResponse +
                                    " " +
                                    "(" +
                                    String(
                                      selectedChildItem.map(
                                        (a) => a.answerOrResponse,
                                      ),
                                    ).replace(/,/g, ", ") +
                                    ")";
                                else
                                  listQA.sentenceToAppears =
                                    ans.answerOrResponse;
                              } else {
                                listQA.sentenceToAppears = ans.answerOrResponse;
                              }
                              this.multipleAns.push(listQA.sentenceToAppears);
                            });
                            listQA.sentenceToAppears =
                              this.multipleAns.toString();
                            listQA.sentenceToAppears =
                              listQA.sentenceToAppears.replace(/,/g, ", ");
                            listQA.sentenceToAppearList = qa.sentenceToAppears;
                            listQA.answerList = qa.answer;
                          }

                          element.templateSection.portletDetailsIp.dynemicPortletValue.push(
                            listQA,
                          );
                          //element.templateSection.portletDetails.dynemicPortletValue.push(listQA);
                        });
                      }
                      if (
                        element.templateSection &&
                        element.templateSection.sectionType ===
                        "QUESTIONANDANSWERS"
                      ) {
                        this.hideDymeicPortlet = true;
                        element.templateSection.name =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "yes",
                          element: element,
                          nativeElement: "",
                        });
                        this.questionAnsCnt.push(element.templateSection);
                        this.questionAnsCnt = this.questionAnsCnt.sort(
                          (a, b) =>
                            Number(a.displaySequence) -
                            Number(b.displaySequence),
                        );
                        this.summaryReportData.questionAnsCnt =
                          this.questionAnsCnt;
                      }
                      if (
                        element.templateSection.displayName ===
                        this.portletDetail.vital
                      ) {
                        this.hideVitalRecording = false;
                        this.customePortletName.vital =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.vitalsignsreviewandrecording.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.vitalsignsreviewandrecording.nativeElement);
                        this.bindVital(roundNoteNo);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.diagnosis
                      ) {
                        this.hideDiagnosis = false;
                        this.customePortletName.diagnosis =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.diagnosisandproblemlistreviewandrecording
                              .nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.diagnosisandproblemlistreviewandrecording.nativeElement);
                        this.bindDaignosisData();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.riviewOfSystem
                      ) {
                        this.hideReviewOfSystem = false;
                        this.customePortletName.riviewOfSystem =
                          element.customizedSectionname;
                        this.reviewSystemDataEdit = new ReviewSystemModel();
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.reviewofsystems.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.reviewofsystems.nativeElement);
                        this.bindReviewSystem();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.subjectiveObjective
                      ) {
                        this.hidePhysicalExamination = false;
                        this.customePortletName.subjectiveObjective =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.objectivephysicalexamination.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.objectivephysicalexamination.nativeElement);
                        this.bindSubjective();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.documents
                      ) {
                        this.hideDocument = false;
                        this.customePortletName.documents =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.uploadeddocuments.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.uploadeddocuments.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.chiefComplaint
                      ) {
                        this.hideChiefComplaint = false;
                        this.customePortletName.chiefComplaint =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.chiefcomplaints.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.chiefcomplaints.nativeElement);

                        this.chiefComplanDataComponent
                          .bindSoapChiefComplains()
                          .then((response: any) => {
                            this.ChiefComplaintsData = response;
                            this.summaryReportData.ChiefComplaintsData =
                              this.ChiefComplaintsData;
                            if (
                              this.summaryReportData.ChiefComplaintsData
                                .length > 0
                            ) {
                              this.alterSummaryVarible(
                                this.portletDetail.chiefComplaint,
                                "chiefComplainSummary",
                              );
                            }
                          });
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.refractionCorrection
                      ) {
                        this.hideRefractionCorrection = false;
                        this.customePortletName.refractionCorrection =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.refractioncorrection.nativeElement,
                        });
                        this.refractioncorrectionComponent
                          .bindRefraction()
                          .then((response: any) => {
                            this.refractionData = response;
                            this.summaryReportData.refractionData =
                              this.refractionData;
                            if (
                              this.summaryReportData.refractionData.length > 0
                            ) {
                              this.alterSummaryVarible(
                                this.portletDetail.refractionCorrection,
                                "refractionSummary",
                              );
                            }
                          });
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.assesmentPlan
                      ) {
                        this.hideAssesmentPlan = false;
                        this.customePortletName.assesmentPlan =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.assessmentandplan.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.assessmentandplan.nativeElement);
                        this.bindAnalysisPlan();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.allergy
                      ) {
                        this.hideAllergy = false;
                        this.customePortletName.allergy =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.allergy.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.allergy.nativeElement);
                        if (this.item.visitNumberId) {
                          this.BindPortletallergy();
                        } else {
                          this.allerigiesReportData = [];
                        }
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.doctorWebCamera
                      ) {
                        this.hideWebCamera = false;
                        this.customePortletName.doctorWebCamera =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.webcameraportlet.nativeElement,
                        });
                        this.bindPatientImages();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.histories
                      ) {
                        this.hideHistory = false;
                        this.customePortletName.histories =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.histories.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.histories.nativeElement);
                        this.bindSoapnoteHistory();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.problems
                      ) {
                        this.hideProblem = false;
                        this.customePortletName.problems =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.problems.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.problems.nativeElement);
                        this.bindProblemData();
                        if (this.addProblemComponent) {
                          this.addProblemComponent.problemDetails.ngOnInit();
                        }
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.medications
                      ) {
                        this.hideMedication = false;
                        this.customePortletName.medications =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.medications.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.medications.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.otherOrder
                      ) {
                        this.hideOtherOrders = false;
                        this.customePortletName.otherOrder =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.otherOrders.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.otherOrders.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.labReport
                      ) {
                        this.hideLabReport = false;
                        this.customePortletName.labReport =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.labreport.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.labreport.nativeElement);
                        this.bindLabReport();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.followUp
                      ) {
                        this.hideFollowUp = false;
                        this.customePortletName.followUp =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.followup.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                        this.bindFollowUp();
                      }
                      // else if (element.templateSection.displayName === this.portletDetail.drawingPad) {
                      //   this.hideCanvas = false;
                      //   this.customePortletName.drawingPad = element.customizedSectionname;
                      //   this.divDisplaYSeq.push({ 'IsDynamic': 'no', 'element': element, 'nativeElement': this.drawingpad.nativeElement });
                      //   ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                      //   this.bindFollowUp();
                      // }
                      else if (
                        element.templateSection.displayName ===
                        this.portletDetail.billing
                      ) {
                        this.hideBilling = false;
                        this.customePortletName.billing =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.billing.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.billing.nativeElement);
                        this.bindBillingData();
                      }
                      setTimeout(() => {
                        this.previewDisabled = false;
                      }, 5000);
                    });
                    this.getOrderDetailsRecord(roundNoteNo);
                    this.questionAnsCnt = Array.from(
                      new Set(this.questionAnsCnt),
                    );
                    setTimeout(() => {
                      const childElements =
                        this.displayInSeq.nativeElement.children;
                      for (let child of childElements) {
                        this.renderer.removeChild(
                          this.displayInSeq.nativeElement,
                          child,
                        );
                      }
                      this.divDisplaYSeq.sort(
                        (a, b) =>
                          Number(a.element.sequence) -
                          Number(b.element.sequence),
                      );
                      this.divDisplaYSeq.forEach((item, index) => {
                        this.portletSequenceMap[
                          item.element.customizedSectionname
                        ] = index;
                      });

                      this.selectedColumnItems.sort(
                        (a, b) =>
                          this.portletSequenceMap[a.columnTitle] -
                          this.portletSequenceMap[b.columnTitle],
                      );
                      this.divDisplaYSeq.forEach((element) => {
                        if (element.IsDynamic == "no") {
                          this.renderer.appendChild(
                            this.displayInSeq.nativeElement,
                            element.nativeElement,
                          );
                        } else {
                          var dynamicNativeElement = document.getElementById(
                            "dy-" + element.element.templateSection.id,
                          );
                          this.renderer.appendChild(
                            this.displayInSeq.nativeElement,
                            dynamicNativeElement,
                          );
                        }
                      });
                    }, 1000);
                  } else {
                    this.refreshPortlet();
                  }
                },
                (reject: RejectedResponse) => {
                  if (reject) {
                    SwalLoaderUtility.hideLoader();
                  }
                },
              );
            if (this.roundNoteNo != undefined || this.roundNoteNo != null) {
              this.roundNotesNo.push(this.roundNoteNo);
            }
          } else {
            this.soapnotestamplateService
              .getbytemplateid(
                this.item.templateId,
                this.item.patientId,
                this.item.appointmentId,
              )
              .then(
                (response) => {
                  this.templates.length = 0;
                  SwalLoaderUtility.hideLoader();
                  if (this.templates.length == 0) {
                    response.tamplatesectionblockdetail.forEach((ele) => {
                      this.templates.push(ele.templateSection);
                    });
                  }
                  this.patientConsultationSoapNotesService.sectionDataSubject.next(
                    this.templates,
                  );
                  this.questionAnsCnt = [];
                  this.divDisplaYSeq = [];
                  this.summaryReportData.questionAnsCnt = [];
                  this.selectedColumnItems = [];
                  if (!this.soapNotesCommon.isTemplateData)
                    this.SelectSummaryColumns = [];
                  this.selectedColumnIds = [];
                  this.selectedTempltedIds = [];
                  this.SelectedTemplatelist = [];
                  this.defaultSelectedTemplate = [];
                  this.portletIds = [];
                  this.portletIdssequence = [];
                  if (this.summaryReportData)
                    this.summaryReportData.soapNoteTemplateName =
                      response.printTitle;
                  if (response.tamplatesectionblockdetail.length > 0) {
                    this.isFullScaleWidth = false;
                    response.tamplatesectionblockdetail =
                      response.tamplatesectionblockdetail.sort((a, b) =>
                        a.templateSection.displaySequence <
                          b.templateSection.displaySequence
                          ? -1
                          : 1,
                      );
                    response.tamplatesectionblockdetail.forEach((element) => {
                      if (
                        dynamicTemplateData === undefined &&
                        this.columnData
                      ) {
                        this.columnData.forEach((colelement) => {
                          if (element.templateSection)
                            if (colelement.id === element.templateSection.id) {
                              this.selectedTempltedIds.push(
                                element.templateSection.id,
                              );
                              colelement.columnTitle =
                                element.customizedSectionname;
                              this.selectedColumnIds.push(colelement);
                              this.portletIdssequence.push(colelement);
                            }
                        });

                        // Print Template Dynamic Portlet Check Box Changes
                        if (
                          element.templateSection.sectionType ==
                          "SYSTEMDESIGNEDCONTAINERORPORTLET"
                        ) {
                          this.selectedColumnItems =
                            this.portletIdssequence.sort(
                              (a, b) =>
                                Number(a.displaySequence) -
                                Number(b.displaySequence),
                            );
                        } else if (
                          element.templateSection.sectionType ==
                          "QUESTIONANDANSWERS"
                        ) {
                          this.SelectSummaryColumns =
                            this.portletIdssequence.sort(
                              (a, b) =>
                                Number(a.displaySequence) -
                                Number(b.displaySequence),
                            );
                          this.selectedColumnItems = this.SelectSummaryColumns;
                        }
                        this.onApplyColumn();
                      }
                      if (
                        element.templateSection &&
                        element.templateSection.portletDetails
                      ) {
                        var list = JSON.parse(
                          element.templateSection.portletDetails
                            .dynemicPortletValue,
                        );
                        element.templateSection.portletDetails.dynemicPortletValue =
                          [];
                        list.forEach((elementPortlet) => {
                          var listQA = new DynemicModel();
                          // var qa = JSON.parse(elementPortlet);
                          var qa;
                          if (this.IsJsonString(elementPortlet)) {
                            qa = JSON.parse(elementPortlet);
                          } else {
                            qa = elementPortlet;
                          }
                          // var qa = elementPortlet;
                          if (this.questionList.length > 0) {
                            listQA.question = this.questionList.find(
                              (x) => x.id === qa.question,
                            ).displayName;
                          }
                          if (
                            qa.answer === "No" ||
                            qa.answer === "Yes" ||
                            qa.answer === "True" ||
                            qa.answer === "False" ||
                            qa.answer === "Positive" ||
                            qa.answer === "Negative" ||
                            qa.answer === "Positive" ||
                            qa.answer === "Negative" ||
                            typeof qa.answer === "string"
                          ) {
                            if (moment.isDate(qa.answer)) {
                              listQA.dateAnswer = qa.answer;
                              listQA.answer = this.datepipe.transform(
                                new Date(Date.parse(qa.answer)),
                                this.commonmethod.datepipeFormat,
                              );
                            } else {
                              listQA.answer = qa.answer;
                            }
                          } else {
                            let selectedItem = qa.sentenceToAppears.filter(
                              (x) => x.checked === true,
                            );
                            this.multipleAns = [];
                            selectedItem.forEach((ans) => {
                              if (ans.sentenceToAppearChildren.length > 0) {
                                let selectedChildItem =
                                  ans.sentenceToAppearChildren.filter(
                                    (x) => (x.checked === true || x?.responseType == "TEXT"),
                                  );
                                if (selectedChildItem.length > 0) {
                                  let responses = [];
                                  selectedChildItem.forEach(item => {
                                    switch (item.responseType) {
                                      case "MULTIPLEANSWERS":
                                        if (item.multipleAnswers && item.multipleAnswers.length > 0) {
                                          let checkedAnswers = item.multipleAnswers
                                            .filter(x => x.checked === true)
                                            .map(x => x.answer);

                                          if (checkedAnswers.length > 0) {
                                            responses.push(item.answerOrResponse + " (" + checkedAnswers.join(", ") + ")");
                                          } else {
                                            responses.push(item.answerOrResponse);
                                          }
                                        } else {
                                          responses.push(item.answerOrResponse);
                                        }
                                        break;
                                      case 'TEXT':
                                        responses.push(item.answer);
                                        break;
                                      default:
                                        responses.push(item.answerOrResponse);
                                        break;
                                    }
                                  });
                                  listQA.sentenceToAppears = ans.answerOrResponse + " (" + responses.join(", ") + ")";
                                }
                                else
                                  listQA.sentenceToAppears =
                                    ans.answerOrResponse;
                              } else {
                                listQA.sentenceToAppears = ans.answerOrResponse;
                              }
                              this.multipleAns.push(listQA.sentenceToAppears);
                            });
                            listQA.sentenceToAppears =
                              this.multipleAns.toString();
                            listQA.sentenceToAppears =
                              listQA.sentenceToAppears.replace(/,/g, ", ");
                            listQA.sentenceToAppearList = qa.sentenceToAppears;
                            listQA.answerList = qa.answer;
                          }

                          element.templateSection.portletDetails.dynemicPortletValue.push(
                            listQA,
                          );
                        });
                      }
                      if (
                        element.templateSection &&
                        element.templateSection.sectionType ===
                        "QUESTIONANDANSWERS"
                      ) {
                        this.hideDymeicPortlet = true;
                        element.templateSection.name =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "yes",
                          element: element,
                          nativeElement: "",
                        });
                        this.questionAnsCnt.push(element.templateSection);
                        this.questionAnsCnt = this.questionAnsCnt.sort(
                          (a, b) =>
                            Number(a.displaySequence) -
                            Number(b.displaySequence),
                        );
                        this.summaryReportData.questionAnsCnt =
                          this.questionAnsCnt;
                      }
                      if (
                        element.templateSection.displayName ===
                        this.portletDetail.vital
                      ) {
                        this.hideVitalRecording = false;
                        this.customePortletName.vital =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.vitalsignsreviewandrecording.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.vitalsignsreviewandrecording.nativeElement);
                        this.bindVital();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.diagnosis
                      ) {
                        this.hideDiagnosis = false;
                        this.customePortletName.diagnosis =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.diagnosisandproblemlistreviewandrecording
                              .nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.diagnosisandproblemlistreviewandrecording.nativeElement);
                        this.bindDaignosisData();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.riviewOfSystem
                      ) {
                        this.hideReviewOfSystem = false;
                        this.customePortletName.riviewOfSystem =
                          element.customizedSectionname;
                        this.reviewSystemDataEdit = new ReviewSystemModel();
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.reviewofsystems.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.reviewofsystems.nativeElement);
                        this.bindReviewSystem();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.subjectiveObjective
                      ) {
                        this.hidePhysicalExamination = false;
                        this.customePortletName.subjectiveObjective =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.objectivephysicalexamination.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.objectivephysicalexamination.nativeElement);
                        this.bindSubjective();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.documents
                      ) {
                        this.hideDocument = false;
                        this.customePortletName.documents =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.uploadeddocuments.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.uploadeddocuments.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.chiefComplaint
                      ) {
                        this.hideChiefComplaint = false;
                        this.customePortletName.chiefComplaint =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.chiefcomplaints.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.chiefcomplaints.nativeElement);

                        this.chiefComplanDataComponent
                          .bindSoapChiefComplains()
                          .then((response: any) => {
                            this.ChiefComplaintsData = response;
                            this.summaryReportData.ChiefComplaintsData =
                              this.ChiefComplaintsData;
                            if (
                              this.summaryReportData.ChiefComplaintsData
                                .length > 0
                            ) {
                              this.alterSummaryVarible(
                                this.portletDetail.chiefComplaint,
                                "chiefComplainSummary",
                              );
                            }
                          });
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.refractionCorrection
                      ) {
                        this.hideRefractionCorrection = false;
                        this.customePortletName.refractionCorrection =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement:
                            this.refractioncorrection.nativeElement,
                        });
                        this.refractioncorrectionComponent
                          .bindRefraction()
                          .then((response: any) => {
                            this.refractionData = response;
                            this.summaryReportData.refractionData =
                              this.refractionData;
                            if (
                              this.summaryReportData.refractionData.length > 0
                            ) {
                              this.alterSummaryVarible(
                                this.portletDetail.refractionCorrection,
                                "refractionSummary",
                              );
                            }
                          });
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.assesmentPlan
                      ) {
                        this.hideAssesmentPlan = false;
                        this.customePortletName.assesmentPlan =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.assessmentandplan.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.assessmentandplan.nativeElement);
                        this.bindAnalysisPlan();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.allergy
                      ) {
                        this.hideAllergy = false;
                        this.customePortletName.allergy =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.allergy.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.allergy.nativeElement);
                        if (this.item.visitNumberId) {
                          this.BindPortletallergy();
                        } else {
                          this.allerigiesReportData = [];
                        }
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.doctorWebCamera
                      ) {
                        this.hideWebCamera = false;
                        this.customePortletName.doctorWebCamera =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.webcameraportlet.nativeElement,
                        });
                        this.bindPatientImages();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.histories
                      ) {
                        this.hideHistory = false;
                        this.customePortletName.histories =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.histories.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.histories.nativeElement);
                        this.bindSoapnoteHistory();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.problems
                      ) {
                        this.hideProblem = false;
                        this.customePortletName.problems =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.problems.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.problems.nativeElement);
                        this.bindProblemData();
                        if (this.addProblemComponent) {
                          this.addProblemComponent.problemDetails.ngOnInit();
                        }
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.medications
                      ) {
                        this.hideMedication = false;
                        this.customePortletName.medications =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.medications.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.medications.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.otherOrder
                      ) {
                        this.hideOtherOrders = false;
                        this.customePortletName.otherOrder =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.otherOrders.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.otherOrders.nativeElement);
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.labReport
                      ) {
                        this.hideLabReport = false;
                        this.customePortletName.labReport =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.labreport.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.labreport.nativeElement);
                        this.bindLabReport();
                      } else if (
                        element.templateSection.displayName ===
                        this.portletDetail.followUp
                      ) {
                        this.hideFollowUp = false;
                        this.customePortletName.followUp =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.followup.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                        this.bindFollowUp();
                      }
                      // else if (element.templateSection.displayName === this.portletDetail.drawingPad) {
                      //   this.hideCanvas = false;
                      //   this.customePortletName.drawingPad = element.customizedSectionname;
                      //   this.divDisplaYSeq.push({ 'IsDynamic': 'no', 'element': element, 'nativeElement': this.drawingpad.nativeElement });
                      //   ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                      //   this.bindFollowUp();
                      // }
                      else if (
                        element.templateSection.displayName ===
                        this.portletDetail.billing
                      ) {
                        this.hideBilling = false;
                        this.customePortletName.billing =
                          element.customizedSectionname;
                        this.divDisplaYSeq.push({
                          IsDynamic: "no",
                          element: element,
                          nativeElement: this.billing.nativeElement,
                        });
                        ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.billing.nativeElement);
                        this.bindBillingData();
                      }
                      setTimeout(() => {
                        this.previewDisabled = false;
                      }, 5000);
                    });
                    this.questionAnsCnt = Array.from(
                      new Set(this.questionAnsCnt),
                    );
                    setTimeout(() => {
                      const childElements =
                        this.displayInSeq.nativeElement.children;
                      for (let child of childElements) {
                        this.renderer.removeChild(
                          this.displayInSeq.nativeElement,
                          child,
                        );
                      }
                      this.divDisplaYSeq.sort(
                        (a, b) =>
                          Number(a.element.sequence) -
                          Number(b.element.sequence),
                      );
                      this.divDisplaYSeq.forEach((item, index) => {
                        this.portletSequenceMap[
                          item.element.customizedSectionname
                        ] = index;
                      });

                      this.selectedColumnItems.sort(
                        (a, b) =>
                          this.portletSequenceMap[a.columnTitle] -
                          this.portletSequenceMap[b.columnTitle],
                      );
                      this.divDisplaYSeq.forEach((element) => {
                        if (element.IsDynamic == "no") {
                          this.renderer.appendChild(
                            this.displayInSeq.nativeElement,
                            element.nativeElement,
                          );
                        } else {
                          var dynamicNativeElement = document.getElementById(
                            "dy-" + element.element.templateSection.id,
                          );
                          this.renderer.appendChild(
                            this.displayInSeq.nativeElement,
                            dynamicNativeElement,
                          );
                        }
                      });
                    }, 1000);
                  } else {
                    this.refreshPortlet();
                  }
                },
                (reject: RejectedResponse) => {
                  if (reject) {
                    SwalLoaderUtility.hideLoader();
                  }
                },
              );
          }
        }
      }
    } else {
      SwalLoaderUtility.hideLoader();
      this.refreshPortlet();
    }
    this.noteTemp = "";
  }

  onSignSaveSelect(isForward?: boolean, isSave?: boolean): Promise<any> {
    return new Promise((resolve) => {
      const resolveAfterAppointmentSync = (response: any) => {
        this.syncOpdAppointmentToConsultationInProgressIfNeeded()
          .catch(() => { })
          .then(() => resolve(response));
      };
      this.boolSet(isForward, isSave);
      if (isSave === true) {
        this.item.portletDetails = [];
      }
      this.soapNotesCommon.IsPreview = false;
      this.portletIds = [];
      if (
        this.soapNotesCommon.eventSave &&
        this.soapNotesCommon.eventSave.event
      )
        this.soapNotesCommon.eventSave.event.srcElement.disabled = true;

      setTimeout(() => {
        if (
          this.soapNotesCommon.eventSave &&
          this.soapNotesCommon.eventSave.event
        )
          this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
      }, 1000);
      this.selectedColumnItems.forEach((column) => {
        this.portletIds.push(column["id"]);
      });
      this.item.portletsIds = JSON.stringify(this.portletIds);
      this.portletIdsList = JSON.stringify(this.portletDetails);
      this.item.serialized = this.serialized;
      this.item.soapNoteType = this.soapNoteType;
      //this.item.roundNo = this.roundNoteNo;
      if (this.item.id || this.patientConsultationSoapNotesService.id) {
        if (this.patientConsultationSoapNotesService.id) {
          this.item.id = this.patientConsultationSoapNotesService.id;
        }
        if (this.item.isSigned) {
          this.soapNotesCommon.isSignButton = true;
          this.item.signedBy = this.doctor;
        }
        this.patientConsultationSoapNotesService.update(this.item).then(
          (response: any) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            this.triggerPdfWarmup();
            if (this.item.isSigned) {
              var fid = this.item.facilityId;
              if (response) {
                this.item = response;
                this.item.facilityId = fid;
              }
              this.item.actionType = "SAVE";
              this.pdfGeneretionCallAPISide(this.item);
              // this.generatePDFString(this.item).then(() => {
              //   if (this.soapNotesCommon.eventSave && this.soapNotesCommon.eventSave.event)
              //     this.soapNotesCommon.eventSave.event.srcElement.disabled = true;
              // });

              if (isForward) this.SaveForward(response);
              else if (!isSave) this.clearSelection("clearCard");
              this.previewDisabled = false;
              resolveAfterAppointmentSync(response);
            } else {
              if (
                this.soapNotesCommon.eventSave &&
                this.soapNotesCommon.eventSave.event
              )
                this.soapNotesCommon.eventSave.event.srcElement.disabled = true;
              if (response) {
                this.item.id = response.id;
              }
              if (isForward) this.SaveForward(response);
              else if (!isSave) this.clearSelection("clearCard");
              this.previewDisabled = false;
              resolveAfterAppointmentSync(response);
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
            if (
              this.soapNotesCommon.eventSave &&
              this.soapNotesCommon.eventSave.event
            )
              this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
          },
        );
      } else {
        if (this.item.isSigned) {
          this.soapNotesCommon.isSignButton = true;
          this.item.signedBy = this.doctor;
        }

        this.patientConsultationSoapNotesService.create(this.item).then(
          (response: any) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            this.triggerPdfWarmup();
            if (this.item.isSigned) {
              var fid = this.item.facilityId;
              if (response) {
                this.item = response;
                this.item.facilityId = fid;
              }
              this.item.actionType = "SAVE";
              this.pdfGeneretionCallAPISide(this.item);
              // this.generatePDFString(this.item).then(() => {
              // });
              if (isForward) this.SaveForward(response);
              else {
                if (!isSave) {
                  this.SaveForward(response);
                  this.clearSelection("clearCard");
                }
              }
              resolveAfterAppointmentSync(response);
            } else {
              if (isForward) this.SaveForward(response);
              else {
                if (!isSave) {
                  this.SaveForward(response);
                  this.clearSelection("clearCard");
                }
              }
              resolveAfterAppointmentSync(response);
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
            if (
              this.soapNotesCommon.eventSave &&
              this.soapNotesCommon.eventSave.event
            )
              this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
          },
        );
      }
    });
  }

  generatePDFString(responseData): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.soapNotesCommon.isSignButton) {
        this.summaryReportData.patientid = responseData.patientId;
        this.summaryReportData.appointmentId = responseData.appointmentId;
        this.summaryReportData.visitNumberId = responseData.visitNumberId;
        this.summaryReportData.doctorId = responseData.doctorId;
        this.summaryReportData.facility = responseData.facilityId;
        this.summaryReportData.showData = true;
        this.soapNotesCommon.htmlData = "";
        ////this.fetchdataitem();
        var date = this.datepipe.transform(
          new Date(),
          this.commonmethod.datepipeFormat,
        );
        var disDate = date.toString().replace("/", "");
        var displayDate = disDate.toString().replace("/", "");
        this.SummaryReportComponent.dataSet().then((htmlresponse) => {
          this.soapNotesCommon.htmlData = htmlresponse;
          this.htmlFooterdata = "<div></div>";
          var htmlheaderresponse = this.SummaryReportComponent.headerData();
          this.htmlHeaderData =
            htmlheaderresponse +
            "<div style='border-bottom:1px solid #ccc;height: 93px;'></div>";
          this.htmlHeaderData = this.htmlHeaderData.replace(
            /\x3C!--.*?-->/,
            "",
          );
          this.soapNotesCommon.htmltstylestring =
            "<head><link rel='stylesheet' href='" +
            this.hostUrl +
            "'/styles.css'><style>body{margin-left:0;margin-top:0;margin-right:0;margin-bottom:0}body{margin-left:0;margin-top:0;margin-right:0;margin-bottom:0}.top_hd{font-family:Poppins,sans-serif;color:#333;font-size:18px;font-weight:700}.sub_hd{font-family:Poppins,sans-serif;color:#333;font-size:18px;font-weight:700}.sub_hd_HF{font-family:Poppins,sans-serif;color:#333;font-size:17px;font-weight:700;line-height:normal}.main_tx{font-family:Poppins,sans-serif;color:#333;font-size:17px}.main_tx_HF{font-family:sans-serif;color:#333;font-size:17px;font-weight:200;line-height:16px;margin:0;min-width:120px!important}.main_tx_HF-1{font-family:sans-serif;color:#333;font-size:17px;font-weight:200;line-height:16px;margin:0;min-width:60px!important}.main_tx_1{font-family:Poppins,sans-serif;color:#333;font-size:17px}.top_hd{font-family:Poppins,sans-serif;color:#333;font-size:23px;font-weight:700}.sub_hd{font-family:Poppins,sans-serif;color:#333;font-size:17px;font-weight:700}.main_tx{font-family:Poppins,sans-serif;color:#333;font-size:18px}.main_tx_1{font-family:Poppins,sans-serif;color:#333;font-size:15px}table{border:transparent!important}table.grid,table.grid td{border-collapse:collapse;border-top-width:1px;border-bottom-width:1px;border-top-style:solid;border-bottom-style:solid;border-top-color:transparent}table.grid_data,table.grid_data td{border:1px solid transparent;border-collapse:collapse}table.grid_title,table.grid_title td{border-collapse:collapse;border-top-width:1px;border-bottom-width:1px;border-top-style:dotted;border-bottom-style:dotted;border-top-color:transparent;border-bottom-color:transparent;background-color:transparent}table.grid_no,table.grid_no td{border-bottom:solid #ccc 1px;border-collapse:collapse;padding:2px 0 0 10px;word-break:break-word;vertical-align:text-top}.top_hd1{font-family:Poppins,sans-serif;color:#333;font-size:24px;font-weight:700}.top_hd1{font-family:Poppins,sans-serif;color:#333;font-size:18px;font-weight:700}.header_logo,.header_logo img{width:97%;margin:0 auto}.customers{padding:2px}.customers-p{padding:2px}.border-bottom{padding-bottom:2px}.border-not{padding-top:2px;padding-bottom:2px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:#f3f3f3;color:#333;text-align:center}ul{list-style-type:none}.ft-24{font-size:24px;font-weight:600;margin:0;padding:0}.font-15{font-size:15px}.pb-10{padding-bottom:10px}.border-transparent{border:transparent!important}.font-14{font-weight:700;font-size:18px}.font-12{font-weight:700;font-size:16px}.pr-30{padding-right:30%}.pr-10{padding-right:10%}.pt-10{padding-left:10px}.m-0{margin:0}.border-top-1{border:1px solid;border-color:#e0e0e0}.font-12{font-family:sans-serif;font-size:16px}.width-50{width:50%}.fl-left{float:left}.VitalValue{margin-top:0!important;margin-bottom:0!important}.contentToConvert li span{word-break:break-word}.summary-table strong {font-size: 17px !important;}.summary-table tr.setfont {font-size:17px;}.VitalValue b {font-size: 18px !important;}.VitalValue span{ font-size:18px !important;}</style></head>";
          this.soapNotesCommon.htmltopdfstring =
            this.soapNotesCommon.htmltstylestring +
            "<body>" +
            this.soapNotesCommon.htmlData +
            "</body>";
          this.soapNotesCommon.htmltopdfstring =
            this.soapNotesCommon.htmltopdfstring.replace(/\x3C!--.*?-->/, "");
          this.soapNotesCommon.htmltopdfstring =
            this.soapNotesCommon.htmltopdfstring.replace(
              'class="qrcode"><img ',
              'class="qrcode"><img style="height: 100px;"',
            );
          this.soapNotesCommon.htmltopdfstring =
            this.soapNotesCommon.htmltopdfstring.replace(
              "max-width: 950px; ",
              "",
            );
          this.soapNotesCommon.headerarray =
            this.summaryReportData.facilityAddress;
          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          this.soapNotesCommon.printBy = decoded.idp;
          this.soapNotesCommon.currentdate = this.datepipe.transform(
            new Date(),
            this.commonmethod.dateTimepipeFormat,
          );
          this.soapNotesCommon.footerarray =
            this.soapNotesCommon.printBy +
            "," +
            this.soapNotesCommon.currentdate;
          this.pdfWarmupPromise
            .then(() =>
              this.patientConsultationSoapNotesService.pdfGenerate(
                this.soapNotesCommon.htmlData,
                responseData.id,
                this.htmlHeaderData,
                this.soapNotesCommon.footerarray,
                this.soapNotesCommon.pageCss,
                responseData.facilityId,
              ),
            )
            .then((data) => {
              this.soapNotesCommon.pdffilename = data;
              // this.printBy = decoded.idp;
              // this.currentdate = this.datepipe.transform(new Date(), this.commonmethod.dateTimepipeFormat);
              // this.footerarray = this.printBy + "," + this.currentdate;
              // this.patientConsultationSoapNotesService.pdfGenerate(this.htmlData, responseData.id, this.htmlHeaderData, this.footerarray, this.pageCss, responseData.facilityId).then((data) => {
              //   this.pdffilename = data;
              resolve();
            });
        });
      }
    });
  }
  onCancelSelect() {
    const navigateAway = () => {
      if (this.value === null || this.value === undefined) {
        if (this.disableAllComponent == true) {
          this.disableComponent();
          return;
        }
        this.backToDashboard();
      } else {
        this.location.back();
      }
    };
    this.syncOpdAppointmentToConsultationInProgressIfNeeded()
      .then(() => navigateAway())
      .catch(() => navigateAway());
  }

  OnSelectClick(
    event,
    node,
    value?,
    savenext?,
    protletid?,
    otherPort?: boolean,
  ) {
    if (this.soapNoteAllData) {
      var data = node.split("dy-");
      this.questionAnsCnt.forEach((ele) => {
        this.soapNoteAllData.forEach((prts) => {
          var date1 = this.datepipe.transform(
            prts.createdAt,
            this.common.dateTimepipeFormat,
          );
          if (this.soapNoteData) {
            var date2 = this.datepipe.transform(
              this.soapNoteData.createdAt,
              this.common.dateTimepipeFormat,
            );
          }
          if (
            ele.id === data[1] &&
            data[1] === prts.portletId &&
            date1 > date2
          ) {
            if (this.soapNoteData.portletDetails.length === 0) {
              value = null;
            }
          } else {
            value = value;
          }
        });
      });
    }
    if (this.printFlag == true) {
      this.printFlag = false;
      return;
    } else {
      if (this.isSigned) {
        if (this.remainingTimeInMinutes < 0) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("DWB.isSignAfterMsg"),
          );
          return;
        }
        if (this.remainingTimeInMinutes == undefined) {
          if (this.isSigned && this.disableAllComponent == false) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("DWB.isSignAfterMsg"),
            );
            return;
          }
        }
      }

      if (this.isSaveSignDisabled === true) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("DWB.isSignAfterMsg"),
        );
        return;
      }
      // if(this.isDisabled && this.disableAllComponent == false) {
      //   this.formValidationService.showFailerToast(
      //     this.translationService.translate("DWB.isForwardMsg")
      //   );
      //   return;
      // }

      if (!this.item.patientId || !this.item.visitNumberId) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("VitalSignRecording.SelectPatient"),
        );
        this.patientInfoComponent.VisitNumberComponent.canDisable = false;
        this.patientInfoComponent.IsDisabledVisitTypeId = false;
        this.showTemplate = false;
        this.soapNotesCommon.templateButtonDisable = false;
        return;
      }

      if (this.disableAllComponent == false) {
        this.disableAllComponent = true;
        this.previewDisabled = true;
        this.isSignDisable = true;
        this.isDisabled = true;
        this.soapNotesCommon.closeDisabled = true;
        this.patientInfoComponent.disablesearchcomponent = true;

        this.patientInfoComponent.VisitNumberComponent.canDisable = true;
        this.patientInfoComponent.IsDisabledVisitTypeId = true;
        this.showTemplate = true;
        this.soapNotesCommon.templateButtonDisable = true;
      } else {
        if (this.isViewEnable === false) {
          this.disableComponent(
            node,
            protletid,
            this.oldPort,
            this.disableAllComponent,
            value,
          );
          return;
        } else {
          return;
        }
      }
      var selectedtemplatejson = [];
      if (this.item.age == undefined || this.item.age == null) {
        if (this.item.dob && this.item.gender) {
          var calculateAge = this.commonmethod.CalculateAgeGender(
            this.item.dob,
            this.item.gender,
          );
          var dobData = calculateAge.split(/[\s,]+/);
          this.item.age = dobData[0];
          this.patientVitalSignRecordingAndReviewingService.patientAge =
            this.item.age;
        }
      }
      this.selectedColumnItems.forEach((x) => {
        selectedtemplatejson.push(x);
      });

      setTimeout(() => {
        var element = document.getElementById(node) as HTMLElement;
        this.perfectScroll.directiveRef.scrollToTop(
          element ? element.offsetTop : 0,
          500,
        );
      }, 300);
      this.hide = false;
      this.hideDocumentLeft = false;
      this.hideReviewOfSystemLeft = false;
      this.hideVitalRecordingLeft = false;
      this.hideAssesmentPlanLeft = false;
      this.hidePhysicalExaminationLeft = false;
      this.hideAllergyLeft = false;
      this.hideChiefComplaintLeft = false;
      this.hideDiagnosisLeft = false;
      this.hideProblemLeft = false;
      this.hideHistoryLeft = false;
      this.hideOtherOrdersLeft = false;
      this.isFullScaleWidth = false;
      this.hideLabReportLeft = false;
      this.hideFollowUpLeft = false;
      // this.hideCanvasLeft = false;
      this.hideBillingLeft = false;
      this.hideRefractionCorrectionLeft = false;
      this.soapNotesCommon.isViewMode = false;
      this.setFocusOnProtlet("");
      this.item.portletsIds = JSON.stringify(
        selectedtemplatejson.map((x) => x.id),
      );

      if (node === "documents(soapnotes/uploadeddocuments)") {
        this.oldPort = node;
        this.hide = true;
        this.isFullScaleWidth = true;
        this.hideDocumentLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.Documents");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.fileManagerComponent) {
          this.fileManagerComponent.item.patientId = this.item.patientId;
          this.fileManagerComponent.fetchData();
        }
      } else if (node === "reviewofsystems") {
        this.oldPort = node;
        this.hide = true;
        this.hideReviewOfSystemLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.ReviewOfSystem");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.reviewSystemDataEdit) {
          if (this.reviewOfSystemSearchComponent)
            this.reviewOfSystemSearchComponent.reviewSystemDetail =
              this.reviewSystemDataEdit.reviewSystemDetail;
        }
      } else if (node === "objective/physicalexamination") {
        this.oldPort = node;
        this.hide = true;
        this.hidePhysicalExaminationLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate(
          "DWB.SubjectiveObjective",
        );
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.subjectiveObjectiveDataEdit) {
          if (this.objectiveSearchComponent) {
            this.objectiveSearchComponent.subjectiveDetail =
              this.subjectiveObjectiveDataEdit.subjectiveDetail;
            this.objectiveSearchComponent.objectiveDetail =
              this.subjectiveObjectiveDataEdit.objectiveDetail;
          }
        }
      } else if (node === "assessmentandplan") {
        this.oldPort = node;
        this.hide = true;
        this.hideAssesmentPlanLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.AnalysisPlan");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.analysisPlanDataEdit) {
          this.analysisPlanDataEdit.analysisPlanDetail =
            this.analysisPlanDataEdit.analysisPlanDetail
              .split("<br>")
              .join("\n");
          if (this.assesmentPlanComponent)
            this.assesmentPlanComponent.analysisPlanDetail =
              this.analysisPlanDataEdit.analysisPlanDetail;
        }
      } else if (node === "vitalsignsreviewandrecording") {
        this.oldPort = node;
        this.hide = true;
        this.hideVitalRecordingLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.VitalSigns");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        this.aisuggetionapical(
          this.item,
          this.ChiefComplaintsData,
          this.diagnosisReportData,
          this.vitalSignParameterEdit,
          this.medicationList,
          this.doctorId,
          this.usertenantid,
        );
      } else if (node === "diagnosisandproblemlistreviewandrecording") {
        this.oldPort = node;
        this.hide = true;
        this.hideDiagnosisLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.Diagnosis");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        this.aisuggetionapical(
          this.item,
          this.ChiefComplaintsData,
          this.diagnosisReportData,
          this.vitalSignParameterEdit,
          this.medicationList,
          this.doctorId,
          this.usertenantid,
        );
      } else if (node === "allergy") {
        this.oldPort = node;
        this.hide = true;
        this.hideAllergyLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.Allergy");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        this.addAllergiesComponent.AllergiesAddComponent.AllergyTableComponent.finalList =
          this.item;
        this.addAllergiesComponent.AllergiesAddComponent.patientVisitNumberIdTemp =
          this.item.visitNumberId;
        this.addAllergiesComponent.AllergiesAddComponent.patientAppointmentIdTemp =
          this.item.appointmentId;
        this.addAllergiesComponent.AllergiesAddComponent.patientDoctorIdTemp =
          this.item.doctorId;
        this.addAllergiesComponent.AllergiesAddComponent.patientVisitTypeIdTemp =
          this.item.visitTypeId;
        this.addAllergiesComponent.AllergiesAddComponent.AllergyTableComponent.ngOnInit();
        if (this.allerigiesReportData.length > 0) {
          if (this.allerigiesReportData.length === 1) {
            this.allerigiesReportData.forEach((element) => {
              if (element.allergy == "No Known Allergy")
                this.addAllergiesComponent.AllergiesAddComponent.onnoKnowAllergies(
                  "",
                  true,
                );
              else
                this.addAllergiesComponent.AllergiesAddComponent.onnoKnowAllergies(
                  "",
                  false,
                );
            });
          } else {
            this.addAllergiesComponent.AllergiesAddComponent.onnoKnowAllergies(
              "",
              false,
            );
          }
        } else {
          this.addAllergiesComponent.AllergiesAddComponent.onnoKnowAllergies(
            "",
            true,
          );
        }
        this.addAllergiesComponent.AllergiesAddComponent.backToList(
          false,
          false,
        );
      } else if (node === "histories") {
        this.oldPort = node;
        this.hide = true;
        this.hideHistoryLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.Histories");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.soapNotesHistroyDataEdit) {
          // this.dWBHistoriesComponent.item = this.soapNotesHistroyDataEdit;
          if (this.soapNotesHistroyDataEdit.medicalDetail)
            this.dWBHistoriesComponent.medicalDetail =
              this.soapNotesHistroyDataEdit.medicalDetail;
          if (this.soapNotesHistroyDataEdit.familyDetail)
            this.dWBHistoriesComponent.familyDetail =
              this.soapNotesHistroyDataEdit.familyDetail;
          if (this.soapNotesHistroyDataEdit.socialDetail)
            this.dWBHistoriesComponent.socialDetail =
              this.soapNotesHistroyDataEdit.socialDetail;
          if (this.soapNotesHistroyDataEdit.surgicalHistory)
            this.dWBHistoriesComponent.surgicalHistory =
              this.soapNotesHistroyDataEdit.surgicalHistory;
        }
      } else if (node === "chiefcomplaints") {
        this.oldPort = node;
        this.hide = true;
        this.hideChiefComplaintLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.ChiefComplaints");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        this.aisuggetionapical(
          this.item,
          this.ChiefComplaintsData,
          this.diagnosisReportData,
          this.vitalSignParameterEdit,
          this.medicationList,
          this.doctorId,
          this.usertenantid,
        );
        if (this.patientChiefComplaintsComponent)
          this.patientChiefComplaintsComponent.clear(true);
      } else if (node === "refractioncorrection") {
        this.oldPort = node;
        this.hide = true;
        this.hideRefractionCorrectionLeft = true;
        this.hideDynemicLeft = false;
        this.isFullScaleWidth = true;
        this.header = this.translationService.translate(
          "DWB.RefractionCorrection",
        );
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.addRefractionCorrectionComponent)
          this.addRefractionCorrectionComponent.clear(true);
      } else if (node === "Capture") {
        this.patientPhotosDetails.patientId = this.item.patientId;
        this.patientPhotosDetails.appointmentId = this.item.appointmentId;
        this.patientPhotosDetails.doctorId = this.item.doctorId;
        this.patientPhotosDetails.visitNumberId = this.item.visitNumberId;
        this.patientPhotosDetails.visitTypeId = this.item.visitTypeId;
        this.patientPhotosDetails.templateId = this.item.templateId;
        this.patientPhotosDetails.soapNoteDate =
          this.item.soapNotesDate._d.toDateString();
        this.oldPort = node;
        this.hide = true;
        this.hideWebCameraLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("Common.Capture");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
      } else if (node.toLowerCase() === "otherOrders".toLowerCase()) {
        this.oldPort = node;
        if (!savenext) {
          this.hide = true;
          this.hideOtherOrdersLeft = true;
          this.hideDynemicLeft = false;
          this.isFullScaleWidth = true;
          this.aisuggetionapical(
            this.item,
            this.ChiefComplaintsData,
            this.diagnosisReportData,
            this.vitalSignParameterEdit,
            this.medicationList,
            this.doctorId,
            this.usertenantid,
          );

          this.header = this.translationService.translate("DWB.OtherOrders");
          if (this.orderItemDetailComponent) {
            this.orderItemDetailComponent.appointmentListDataByPatient =
              this.appointmentListDataByPatient;
            this.orderItemDetailComponent.refreshPatientOrderHistoryView();
          }
        } else {
          setTimeout(() => {
            this.hide = true;
            this.hideOtherOrdersLeft = true;
            this.isFullScaleWidth = true;
            this.isSaveNextFullScaleWidth = true;
            this.header = this.translationService.translate("DWB.OtherOrders");
            this.aisuggetionapical(
              this.item,
              this.ChiefComplaintsData,
              this.diagnosisReportData,
              this.vitalSignParameterEdit,
              this.medicationList,
              this.doctorId,
              this.usertenantid,
            );

            if (this.orderItemDetailComponent) {
              this.orderItemDetailComponent.appointmentListDataByPatient =
                this.appointmentListDataByPatient;
              this.orderItemDetailComponent.refreshPatientOrderHistoryView();
            }
          }, 1500);
        }
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
      } else if (node === "medications") {
        this.oldPort = node;
        if (!savenext) {
          this.hide = true;
          this.hideMedicationLeft = true;
          this.isFullScaleWidth = true;
          this.hideDynemicLeft = false;
          this.aisuggetionapical(
            this.item,
            this.ChiefComplaintsData,
            this.diagnosisReportData,
            this.vitalSignParameterEdit,
            this.medicationList,
            this.doctorId,
            this.usertenantid,
          );
          this.header = this.translationService.translate("DWB.Medication");
        } else {
          setTimeout(() => {
            this.hide = true;
            this.hideMedicationLeft = true;
            this.isFullScaleWidth = true;
            this.isSaveNextFullScaleWidth = true;
            this.hideDynemicLeft = false;
            this.header = this.translationService.translate("DWB.Medication");
          }, 500);
        }
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
      } else if (node === "problems") {
        this.oldPort = node;
        this.hide = true;
        this.hideProblemLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.Problems");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
      } else if (node === "labreport") {
        this.oldPort = node;
        this.hide = true;
        this.hideLabReportLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.LabReport");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
      } else if (node === "followup") {
        this.oldPort = node;
        this.hide = true;
        this.hideFollowUpLeft = true;
        this.hideDynemicLeft = false;
        this.header = this.translationService.translate("DWB.FollowUp");
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.followUpDataEdit) {
          if (this.followUpComponent)
            this.followUpComponent.followUpDetail =
              this.followUpDataEdit.followUpDetail;
        }
      }
      // else if(node === 'drawingPad') {
      //   this.hide = true;
      //   this.hideCanvasLeft = true;
      //   this.isFullScaleWidth = true;
      //   this.header = this.translationService.translate("DWB.DrawingPad");
      //   if(this.canvasData) {
      //     if(this.drawingPadComponent) {
      //       this.drawingPadComponent.item = this.canvasData
      //     }
      //   }`
      // }
      else if (node === "billing") {
        this.oldPort = node;
        // this.item.portletsIds = JSON.stringify(selectedtemplatejson.map(x => x.id));
        this.sharedservice.patienConsultationSoapNoteModel.next(this.item);
        if (this.billResponse.value.length > 0) {
          setTimeout(() => {
            this.hide = true;
            this.hideBillingLeft = true;
            this.isFullScaleWidth = true;
            this.hideDynemicLeft = false;
            this.soapNotesCommon.isViewMode = true;
            this.header = this.translationService.translate(
              "calendarview.BILLING",
            );
            document.getElementsByClassName("portlet-show")[0]["style"][
              "display"
            ] = "none";
          }, 500);
          // this.router.navigate(["/accounts/invoice/edit", this.billResponse.value[0].id, this.billResponse.value[0].id,this.billResponse.value[0].patientId, this.patientData[0].motherCrNo, this.billResponse.value[0].visitNumber, true]);
          // this.formValidationService.showFailerToast(this.translationService.translate("BillingMain.BillGenerated"));
          // this.disableAllComponent = false;
          // this.previewDisabled = false;
          // this.isSignDisable = false;
          // this.isDisabled = false;
          // this.closeDisabled = false;
          // this.patientInfoComponent.disablesearchcomponent = false;
          // this.isSaveNextFullScaleWidth = false;
        } else {
          setTimeout(() => {
            this.hide = true;
            this.hideBillingLeft = true;
            this.isFullScaleWidth = true;
            this.soapNotesCommon.isViewMode = false;
            this.header = this.translationService.translate(
              "calendarview.BILLING",
            );
            document.getElementsByClassName("portlet-show")[0]["style"][
              "display"
            ] = "none";
          }, 500);
        }
      } else if (
        this.questionAnsCnt.some((e) => "dy-" + e.id === node) ||
        (savenext &&
          this.questionAnsCnt.some(
            (x) => x.name.replace(/\s/g, "").toLowerCase() == node,
          ) &&
          protletid)
      ) {
        var port = this.questionAnsCnt.some((e) => "dy-" + e.id === node);
        if (port) {
          this.oldPort = node;
          var data = node.split("dy-");
          this.sentenceBuilderService
            .fetchOdataSentence(
              "sectionOrBlock eq " + data[1],
              "id,displayName,name,question",
              true,
            )
            .then((sentence) => {
              var sentenceData = sentence.value;
              var quetionsData = sentenceData.map((x) => x.question);
              this.sharedservice
                .getNoteQuestionsByQuestion(quetionsData)
                .then((notesQuestionnaire) => {
                  var notes = notesQuestionnaire;
                  this.patientConsultationSoapNotesService.sendPortletData.next(
                    notes,
                  );
                });
            });
        }
        this.hide = true;
        this.hideDynemicLeft = true;
        this.patientConsultationSoapNotesService.portletId.next(node);
        if (savenext) {
          if (this.item.templateId == undefined) {
            window.location.reload();
          } else {
            new Promise((resolve, reject) => {
              this.sentenceBuilderService
                .getbysectionorblockid(protletid, this.item.templateId)
                .then((response) => {
                  this.resdata = [
                    ...new Map(
                      response.map((item) => [item["question"], item]),
                    ).values(),
                  ];
                  this.resdata.forEach((element) => {
                    element.notesQuestionnaire.forEach((x) => {
                      if (
                        x.responseType.includes("DRAWING") ||
                        x.responseType === "TABLE"
                      ) {
                        this.isFullScaleWidth = true;
                        this.isSaveNextFullScaleWidth = true;
                      }
                    });
                  });
                  // this.resdata.notesQuestionnaire.forEach(ele => {
                  // })
                });
            });
          }
        } else {
          if (this.item.templateId == undefined) {
            window.location.reload();
          } else {
            new Promise((resolve, reject) => {
              this.sentenceBuilderService
                .getbysectionorblockid(node.substring(3), this.item.templateId)
                .then((response) => {
                  this.resdata = [
                    ...new Map(
                      response.map((item) => [item["question"], item]),
                    ).values(),
                  ];
                  this.resdata.forEach((element) => {
                    element.notesQuestionnaire.forEach((x) => {
                      if (
                        x.responseType.includes("DRAWING") ||
                        x.responseType === "TABLE"
                      ) {
                        this.isFullScaleWidth = true;
                        this.isSaveNextFullScaleWidth = true;
                      }
                    });
                  });
                  // this.resdata.notesQuestionnaire.forEach(ele => {
                  // })
                });
            });
          }
        }

        // this.dynemicPortletComponent.questionAnswerData.forEach(ele => {
        //   if (ele.notesQuestionnaire[0].responseType == 'DRAWINGMEDIUM') {
        //     this.isFullScaleWidth = true;
        //   }
        // })
        // this.isFullScaleWidth = true;
        // if(event === "Drawing Small") {
        //   this.isFullScaleWidth = false;
        // }
        // else if(event === "Drawing Medium") {
        //   this.isFullScaleWidth = true;
        // }
        if (!savenext) {
          node = node.substring(3);
          this.header = event;
          this.setFocusOnProtlet(node);
          this.dynemicPortletComponent.portletNameId = event;
          if (this.questionAnsCnt) {
            this.sentenceBuilderService
              .fetchOdataSentence(
                "sectionOrBlock eq " + data[1],
                "id,displayName,name,question",
                true,
              )
              .then((sentence) => {
                var sentenceData = sentence.value;
                this.tableQuestions = sentenceData.map((x) => x.question);
              });
          }
          this.dynemicPortletComponent.bindData(
            node,
            value,
            this.item.templateId,
          );
        } else {
          // node = node.substring(3);
          // protletid = node;
          if (protletid) {
            var portletName = this.columnData.find(
              (x) => x.id === protletid,
            ).columnTitle;
            this.header = portletName;
          } else {
            this.header = node;
          }
          this.dynemicPortletComponent.portletNameId = node;
          this.setFocusOnProtlet(protletid);
          var data = this.questionAnsCnt.find(
            (x) => x.displayName.replace(/\s/g, "").toLowerCase() == node,
          ).portletDetails
            ? this.questionAnsCnt.find(
              (x) => x.displayName.replace(/\s/g, "").toLowerCase() == node,
            ).portletDetails.dynemicPortletValue
            : [];
          this.dynemicPortletComponent.bindData(
            protletid,
            data,
            this.item.templateId,
          );
          node = protletid;
        }
        this.dynemicPortletComponent.selectedtemplatejson =
          selectedtemplatejson;
      }

      if (this.addProblemComponent && this.addProblemComponent.problemDetails) {
        this.addProblemComponent.problemDetails.onclear();
      }
      /* --- this.selectPortletalertMsg(node) --- */
    }
  }

  backToPortlet() {
    this.hide = false;
    this.hideVitalRecordingLeft = false;
    this.hidePhysicalExaminationLeft = false;
    this.hideDocumentLeft = false;
    this.hideAllergyLeft = false;
    this.hideChiefComplaintLeft = false;
    this.hideHistoryLeft = false;
    this.hideMedicationLeft = false;
    this.isFullScaleWidth = false;
    this.header = "";
    this.hideDiagnosisLeft = false;
    this.hideProblemLeft = false;
    this.hideOtherOrdersLeft = false;
    this.hideReviewOfSystemLeft = false;
    this.hideAssesmentPlanLeft = false;
    this.hideDynemicLeft = false;
    this.hideLabReportLeft = false;
    this.hideFollowUpLeft = false;
    // this.hideCanvasLeft = false;
    this.hideBillingLeft = false;
    this.soapNotesCommon.isViewMode = false;
    this.hideRefractionCorrectionLeft = false;
  }

  isSeq() {
    this.isSeqDisable = !this.isSeqDisable;
    this.item.isGenerateNewRoundNote = !this.item.isGenerateNewRoundNote;
    this.newRoundNote = this.item.isGenerateNewRoundNote;
    this.noteTemp = "";

    if (this.item.isGenerateNewRoundNote) {
      this.patientConsultationSoapNotesService.isNewGenrateRounNote.next(true);
      SwalLoaderUtility.showLoader();

      this.soapnotestamplateService
        .getroundnotebycode(
          this.roundNoteNo,
          this.item.visitNumberId,
          this.item.templateId,
        )
        .then(
          (response) => {
            this.templates.length = 0;
            SwalLoaderUtility.hideLoader();

            if (this.templates.length == 0) {
              response.tamplatesectionblockdetail.forEach((ele) => {
                this.templates.push(ele.templateSection);
              });
            }

            this.patientConsultationSoapNotesService.sectionDataSubject.next(
              this.templates,
            );
            this.questionAnsCnt = [];
            this.divDisplaYSeq = [];
            this.summaryReportData.questionAnsCnt = [];
            this.selectedColumnItems = [];
            if (!this.soapNotesCommon.isTemplateData)
              this.SelectSummaryColumns = [];
            this.selectedColumnIds = [];
            this.selectedTempltedIds = [];
            this.SelectedTemplatelist = [];
            this.defaultSelectedTemplate = [];
            this.portletIds = [];
            this.portletIdssequence = [];
            if (this.summaryReportData)
              this.summaryReportData.soapNoteTemplateName = response.printTitle;

            if (response.tamplatesectionblockdetail.length > 0) {
              if (
                response.visitType === "INPATIENT" &&
                response.soapNoteType != undefined
              ) {
                this.item.soapNoteType = response.soapNoteType;
                var roundNoteDefaultTemplate = this.soapNoteInTemplates.filter(
                  (x) => x.soapNoteType === this.item.soapNoteType,
                );
                this.notesTemplatelistComponent.setDataSource(
                  roundNoteDefaultTemplate,
                );

                if (response.patientConsultationSoapNotesSeq != null) {
                  this.roundNoteNo =
                    response.patientConsultationSoapNotesSeq?.code;
                  this.item.roundNo = this.roundNoteNo;
                  this.roundNotePortletIds =
                    response.patientConsultationSoapNotesSeq.portletsIds;
                }
              }
              this.isFullScaleWidth = false;
              response.tamplatesectionblockdetail =
                response.tamplatesectionblockdetail.sort((a, b) =>
                  a.templateSection.displaySequence <
                    b.templateSection.displaySequence
                    ? -1
                    : 1,
                );
              response.tamplatesectionblockdetail.forEach((element) => {
                if (this.columnData) {
                  this.columnData.forEach((colelement) => {
                    if (element.templateSection)
                      if (colelement.id === element.templateSection.id) {
                        this.selectedTempltedIds.push(
                          element.templateSection.id,
                        );
                        colelement.columnTitle = element.customizedSectionname;
                        this.selectedColumnIds.push(colelement);
                        this.portletIdssequence.push(colelement);
                      }
                  });

                  // Print Template Dynamic Portlet Check Box Changes
                  if (
                    element.templateSection.sectionType ==
                    "SYSTEMDESIGNEDCONTAINERORPORTLET"
                  ) {
                    this.selectedColumnItems = this.portletIdssequence.sort(
                      (a, b) =>
                        Number(a.displaySequence) - Number(b.displaySequence),
                    );
                  } else if (
                    element.templateSection.sectionType == "QUESTIONANDANSWERS"
                  ) {
                    this.SelectSummaryColumns = this.portletIdssequence.sort(
                      (a, b) =>
                        Number(a.displaySequence) - Number(b.displaySequence),
                    );
                    this.selectedColumnItems = this.SelectSummaryColumns;
                  }
                  this.onApplyColumn();
                }
                if (
                  element.templateSection &&
                  element.templateSection.portletDetailsIp
                ) {
                  var list = JSON.parse(
                    element.templateSection.portletDetailsIp
                      .dynemicPortletValue,
                  );
                  element.templateSection.portletDetailsIp.dynemicPortletValue =
                    [];
                  list.forEach((elementPortlet) => {
                    var listQA = new DynemicModel();
                    // var qa = JSON.parse(elementPortlet);
                    var qa;
                    if (this.IsJsonString(elementPortlet)) {
                      qa = JSON.parse(elementPortlet);
                    } else {
                      qa = elementPortlet;
                    }
                    // var qa = elementPortlet;
                    listQA.question = this.questionList.find(
                      (x) => x.id === qa.question,
                    ).displayName;
                    if (
                      qa.answer === "No" ||
                      qa.answer === "Yes" ||
                      qa.answer === "True" ||
                      qa.answer === "False" ||
                      qa.answer === "Positive" ||
                      qa.answer === "Negative" ||
                      qa.answer === "Positive" ||
                      qa.answer === "Negative" ||
                      typeof qa.answer === "string"
                    ) {
                      if (moment.isDate(qa.answer)) {
                        listQA.dateAnswer = "";
                        listQA.answer = "";
                      } else {
                        listQA.answer = "";
                      }
                    } else {
                      let selectedItem = qa.sentenceToAppears.filter(
                        (x) => x.checked === true,
                      );
                      this.multipleAns = [];
                      selectedItem.forEach((ans) => {
                        if (ans.sentenceToAppearChildren.length > 0) {
                          let selectedChildItem =
                            ans.sentenceToAppearChildren.filter(
                              (x) => x.checked === true,
                            );
                          if (selectedChildItem.length > 0)
                            listQA.sentenceToAppears = ans.answerOrResponse =
                              "" +
                              " " +
                              "(" +
                              String(
                                selectedChildItem.map(
                                  (a) => (a.answerOrResponse = ""),
                                ),
                              ).replace(/,/g, ", ") +
                              ")";
                          else
                            listQA.sentenceToAppears = ans.answerOrResponse =
                              "";
                        }
                        this.multipleAns.push((listQA.sentenceToAppears = ""));
                      });
                      listQA.sentenceToAppears = this.multipleAns.toString();
                      listQA.sentenceToAppears =
                        listQA.sentenceToAppears.replace(/,/g, ", ");
                      listQA.sentenceToAppearList = qa.sentenceToAppears;
                      listQA.answerList = "";
                    }

                    element.templateSection.portletDetailsIp.dynemicPortletValue.push(
                      listQA,
                    );
                  });
                }
                if (
                  element.templateSection &&
                  element.templateSection.sectionType === "QUESTIONANDANSWERS"
                ) {
                  this.hideDymeicPortlet = true;
                  element.templateSection.name = element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "yes",
                    element: element,
                    nativeElement: "",
                  });
                  this.questionAnsCnt.push(element.templateSection);
                  this.questionAnsCnt = this.questionAnsCnt.sort(
                    (a, b) =>
                      Number(a.displaySequence) - Number(b.displaySequence),
                  );
                  this.summaryReportData.questionAnsCnt = this.questionAnsCnt;
                }
                if (
                  element.templateSection.displayName ===
                  this.portletDetail.vital
                ) {
                  this.hideVitalRecording = false;
                  this.customePortletName.vital = element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement:
                      this.vitalsignsreviewandrecording.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.vitalsignsreviewandrecording.nativeElement);
                  // this.bindVital()
                  this.vitalReportData = [];
                  this.summaryReportData.vitalData = [];
                  this.summaryReportData.displayDate = "";
                  this.vitalSignParameterEdit =
                    new PatientVitalSignRecordingAndReviewingModel();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.diagnosis
                ) {
                  this.hideDiagnosis = false;
                  this.customePortletName.diagnosis =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement:
                      this.diagnosisandproblemlistreviewandrecording
                        .nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.diagnosisandproblemlistreviewandrecording.nativeElement);
                  //this.bindDaignosisData();
                  this.diagnosisReportData = [];
                  this.summaryReportData.diagnosisReportData = [];
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.riviewOfSystem
                ) {
                  this.hideReviewOfSystem = false;
                  this.customePortletName.riviewOfSystem =
                    element.customizedSectionname;
                  this.reviewSystemDataEdit = new ReviewSystemModel();
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.reviewofsystems.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.reviewofsystems.nativeElement);
                  this.bindReviewSystem();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.subjectiveObjective
                ) {
                  this.hidePhysicalExamination = false;
                  this.customePortletName.subjectiveObjective =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement:
                      this.objectivephysicalexamination.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.objectivephysicalexamination.nativeElement);
                  this.bindSubjective();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.documents
                ) {
                  this.hideDocument = false;
                  this.customePortletName.documents =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.uploadeddocuments.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.uploadeddocuments.nativeElement);
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.chiefComplaint
                ) {
                  this.hideChiefComplaint = false;
                  this.customePortletName.chiefComplaint =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.chiefcomplaints.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.chiefcomplaints.nativeElement);

                  this.chiefComplanDataComponent
                    .bindSoapChiefComplains()
                    .then((response: any) => {
                      this.ChiefComplaintsData = response;
                      this.summaryReportData.ChiefComplaintsData =
                        this.ChiefComplaintsData;
                      if (
                        this.summaryReportData.ChiefComplaintsData.length > 0
                      ) {
                        this.alterSummaryVarible(
                          this.portletDetail.chiefComplaint,
                          "chiefComplainSummary",
                        );
                      }
                    });
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.refractionCorrection
                ) {
                  this.hideRefractionCorrection = false;
                  this.customePortletName.refractionCorrection =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.refractioncorrection.nativeElement,
                  });
                  this.refractioncorrectionComponent
                    .bindRefraction()
                    .then((response: any) => {
                      this.refractionData = response;
                      this.summaryReportData.refractionData =
                        this.refractionData;
                      if (this.summaryReportData.refractionData.length > 0) {
                        this.alterSummaryVarible(
                          this.portletDetail.refractionCorrection,
                          "refractionSummary",
                        );
                      }
                    });
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.assesmentPlan
                ) {
                  this.hideAssesmentPlan = false;
                  this.customePortletName.assesmentPlan =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.assessmentandplan.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.assessmentandplan.nativeElement);
                  this.bindAnalysisPlan();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.allergy
                ) {
                  this.hideAllergy = false;
                  this.customePortletName.allergy =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.allergy.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.allergy.nativeElement);
                  if (this.item.visitNumberId) {
                    this.BindPortletallergy();
                  } else {
                    this.allerigiesReportData = [];
                  }
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.doctorWebCamera
                ) {
                  this.hideWebCamera = false;
                  this.customePortletName.doctorWebCamera =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.webcameraportlet.nativeElement,
                  });
                  this.bindPatientImages();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.histories
                ) {
                  this.hideHistory = false;
                  this.customePortletName.histories =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.histories.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.histories.nativeElement);
                  //this.bindSoapnoteHistory();
                  this.soapNotesHistroyData = [];
                  this.summaryReportData.historySummaryData = [];
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.problems
                ) {
                  this.hideProblem = false;
                  this.customePortletName.problems =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.problems.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.problems.nativeElement);
                  this.bindProblemData();
                  if (this.addProblemComponent) {
                    this.addProblemComponent.problemDetails.ngOnInit();
                  }
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.medications
                ) {
                  this.hideMedication = false;
                  this.customePortletName.medications =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.medications.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.medications.nativeElement);
                  this.medicationdetails = [];
                  this.summaryReportData.medicationdetails = [];
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.otherOrder
                ) {
                  this.hideOtherOrders = false;
                  this.customePortletName.otherOrder =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.otherOrders.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.otherOrders.nativeElement);
                  this.otherOrderItemDetails = [];
                  this.summaryReportData.otherOrderItemDetails = [];
                  this.soapNotesCommon.consumableData = [];
                  this.summaryReportData.consumableData = [];
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.labReport
                ) {
                  this.hideLabReport = false;
                  this.customePortletName.labReport =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.labreport.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.labreport.nativeElement);
                  this.bindLabReport();
                } else if (
                  element.templateSection.displayName ===
                  this.portletDetail.followUp
                ) {
                  this.hideFollowUp = false;
                  this.customePortletName.followUp =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.followup.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                  this.bindFollowUp();
                }
                // else if (element.templateSection.displayName === this.portletDetail.drawingPad) {
                //   this.hideCanvas = false;
                //   this.customePortletName.drawingPad = element.customizedSectionname;
                //   this.divDisplaYSeq.push({ 'IsDynamic': 'no', 'element': element, 'nativeElement': this.drawingpad.nativeElement });
                //   ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.followup.nativeElement);
                //   this.bindFollowUp();
                // }
                else if (
                  element.templateSection.displayName ===
                  this.portletDetail.billing
                ) {
                  this.hideBilling = false;
                  this.customePortletName.billing =
                    element.customizedSectionname;
                  this.divDisplaYSeq.push({
                    IsDynamic: "no",
                    element: element,
                    nativeElement: this.billing.nativeElement,
                  });
                  ////this.renderer.appendChild(this.displayInSeq.nativeElement, this.billing.nativeElement);
                  this.bindBillingData();
                }
                setTimeout(() => {
                  this.previewDisabled = false;
                }, 5000);
              });
              this.questionAnsCnt = Array.from(new Set(this.questionAnsCnt));
              setTimeout(() => {
                const childElements = this.displayInSeq.nativeElement.children;
                for (let child of childElements) {
                  this.renderer.removeChild(
                    this.displayInSeq.nativeElement,
                    child,
                  );
                }
                this.divDisplaYSeq.sort(
                  (a, b) =>
                    Number(a.element.sequence) - Number(b.element.sequence),
                );
                this.divDisplaYSeq.forEach((item, index) => {
                  this.portletSequenceMap[item.element.customizedSectionname] =
                    index;
                });

                this.selectedColumnItems.sort(
                  (a, b) =>
                    this.portletSequenceMap[a.columnTitle] -
                    this.portletSequenceMap[b.columnTitle],
                );
                this.divDisplaYSeq.forEach((element) => {
                  if (element.IsDynamic == "no") {
                    this.renderer.appendChild(
                      this.displayInSeq.nativeElement,
                      element.nativeElement,
                    );
                  } else {
                    var dynamicNativeElement = document.getElementById(
                      "dy-" + element.element.templateSection.id,
                    );
                    this.renderer.appendChild(
                      this.displayInSeq.nativeElement,
                      dynamicNativeElement,
                    );
                  }
                });
              }, 1000);
            } else {
              this.refreshPortlet();
            }
          },
          (reject: RejectedResponse) => {
            if (reject) {
              SwalLoaderUtility.hideLoader();
            }
          },
        );
    } else {
      if (this.item.templateId === undefined || this.item.templateId === null) {
        this.item.templateId = this.notesTemplatelistComponent.selected;
      }
      this.selectNotesTemplate(this.item.templateId);
    }

    this.modalReference.close();
  }

  onCancelClick(event) {
    this.disableAllComponent = false;
    this.previewDisabled = false;
    this.isSignDisable = false;
    this.isDisabled = false;
    this.soapNotesCommon.closeDisabled = false;
    this.patientInfoComponent.disablesearchcomponent = false;
    this.patientInfoComponent.VisitNumberComponent.canDisable = false;
    this.patientInfoComponent.IsDisabledVisitTypeId = false;
    this.showTemplate = false;
    this.soapNotesCommon.templateButtonDisable = false;
    this.isSaveNextFullScaleWidth = false;
    if (
      event === "diagnosisandproblemlistreviewandrecording" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        "diagnosisandproblemlistreviewandrecording")
    ) {
      this.hideDiagnosisLeft = false;
    }

    if (
      event === this.portletDetail.problems ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        this.portletDetail.problems)
    ) {
      this.hideProblemLeft = false;
    }

    if (
      event === this.portletDetail.refractionCorrection ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        this.portletDetail.refractionCorrection)
    ) {
      this.hideRefractionCorrectionLeft = false;
    }

    if (
      event === "patientOrder" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "patientorder")
    ) {
      setTimeout(() => {
        this.hideMedicationLeft = false;
        this.hideOtherOrdersLeft = false;
        this.getOrderDetailsRecord();
      }, 100);
    }

    if (
      event === "objective/physicalexamination" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        "objective/physicalexamination")
    ) {
      this.subjectiveObjectiveData = [];
      this.hidePhysicalExaminationLeft = false;
    }

    if (
      event === "reviewofsystems" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "reviewofsystems")
    ) {
      this.reviewSystemData = [];
      this.reviewSystemData.push(this.reviewOfSystemSearchComponent.item);
      this.hideReviewOfSystemLeft = false;
    }

    if (
      event === "assessmentandplan" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        "assessmentandplan")
    ) {
      this.analysisPlanData = [];
      this.analysisPlanData.push(this.assesmentPlanComponent.item);
      this.hideAssesmentPlanLeft = false;
      this.hideDynemicLeft = false;
      this.hideLabReportLeft = false;
    }

    if (
      event === this.portletDetail.histories ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        this.portletDetail.histories)
    ) {
      this.soapNotesHistroyData = [];
      this.soapNotesHistroyData.push(this.dWBHistoriesComponent.item);
      this.hideHistoryLeft = false;
    }

    if (
      event === "chiefComplaints" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "chiefcomplaints")
    ) {
      this.hideChiefComplaintLeft = false;
    }

    if (
      event === "vitalsignsreviewandrecording" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        "vitalsignsreviewandrecording")
    ) {
      this.hideVitalRecordingLeft = false;
    }
    if (
      event === "documents(soapnotes/uploadeddocuments)" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        "documents(soapnotes/uploadeddocuments)")
    ) {
      this.bindDocumentData(this.item);
      this.hideDocumentLeft = false;
    }
    if (
      event === "allergy" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "allergy")
    ) {
      this.hideAllergyLeft = false;
    }
    if (
      event === "labreport" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "labreport")
    ) {
      this.hideLabReportLeft = false;
    }
    if (
      event === "followup" ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() == "followup")
    ) {
      this.followUpData = [];
      this.followUpData.push(this.followUpComponent.item);
      this.hideFollowUpLeft = false;
      this.hideDynemicLeft = false;
      this.hideLabReportLeft = false;
    }
    // if (event === 'drawingpad' || (event.portletName && event.portletName.replace(/\s/g, "").toLowerCase() == 'drawingpad')) {
    //   // this.followUpData = [];
    //   // this.followUpData.push(this.followUpComponent.item);
    //   this.canvasData = this.drawingPadComponent.item
    //   this.hideCanvasLeft = false;
    //   this.hideDynemicLeft = false;
    //   this.hideLabReportLeft = false;
    // }
    if (
      event === this.portletDetail.billing ||
      (event.portletName &&
        event.portletName.replace(/\s/g, "").toLowerCase() ==
        this.portletDetail.billing)
    ) {
      setTimeout(() => {
        this.billingData = [];
        this.soapNotesCommon.IsPreview = false;
        this.hideBillingLeft = false;
        this.hideDynemicLeft = false;
        this.hideLabReportLeft = false;
        document.getElementsByClassName("portlet-show")[0]["style"]["display"] =
          "none";
      }, 1000);
    }
    this.hide = false;
    this.isFullScaleWidth = false;
    this.header = "";
    this.hideDynemicLeft = false;
    this.portletIds = [];
    var selectedColumnItems = this.selectedColumnItems.filter(
      (item, i, arr) =>
        arr.findIndex((t) => t.columnTitle === item.columnTitle) === i,
    );

    this.selectedColumnItems.forEach((column) => {
      this.portletIds.push(column["id"]);
    });

    if (!event.saveAndNext && !event.portletName) {
      setTimeout(() => {
        var element = document.getElementById(event) as HTMLElement;
        this.perfectScroll.directiveRef.scrollToTop(
          element ? element.offsetTop : 0,
          500,
        );
        this.setFocusOnProtlet(event);
      }, 1000);
    } else this.setFocusOnProtlet("");
    this.selectNotesTemplate(this.item.templateId);

    if (event.saveAndNext && event.portletName) {
      var protletName = event.portletName.replace(/\s/g, "").toLowerCase();
      var portletIdentityfy = selectedColumnItems
        .map((x) => x.displayName.replace(/\s/g, "").toLowerCase())
        .indexOf(protletName);
      // var portletIdentityfy2 = selectedColumnItems.map((x) => x.displayName.replace(/\s/g, "").toLowerCase()).indexOf(this.oldPort);

      if (event.portletSwitch != undefined && event.portletSwitch == true) {
        if (portletIdentityfy >= 0) {
          // if (selectedColumnItems.length - 1 == portletIdentityfy) {
          //   portletIdentityfy = 0;
          // }
          // else {
          if (
            selectedColumnItems[portletIdentityfy].displayName
              .replace(/\s/g, "")
              .toLowerCase() == "medications"
          )
            this.isSaveNextFullScaleWidth = true;
          else {
            this.isSaveNextFullScaleWidth = false;
          }
          // }

          this.OnSelectClick(
            "",
            selectedColumnItems[portletIdentityfy].displayName
              .replace(/\s/g, "")
              .toLowerCase(),
            "",
            true,
            selectedColumnItems[portletIdentityfy].id,
          );
        }
      } else {
        if (portletIdentityfy >= 0) {
          if (selectedColumnItems.length - 1 == portletIdentityfy) {
            portletIdentityfy = 0;
          } else {
            if (
              selectedColumnItems[++portletIdentityfy].displayName
                .replace(/\s/g, "")
                .toLowerCase() == "medications"
            )
              this.isSaveNextFullScaleWidth = true;
            else {
              this.isSaveNextFullScaleWidth = false;
              // this.sentenceBuilderService.getbysectionorblockid(selectedColumnItems[portletIdentityfy].id, this.item.templateId).then(response => {
              //   this.resdata = [...new Map(response.map(item => [item['question'], item])).values()];
              //   this.resdata.forEach(element => {
              //     element.notesQuestionnaire.forEach(x => {
              //       if (x.responseType.includes('DRAWING')) {
              //         this.isSaveNextFullScaleWidth = true;
              //         this.dynamicData = true
              //       }
              //       else {
              //         this.isSaveNextFullScaleWidth = false;
              //         this.dynamicData = true
              //       }
              //     })
              //   })
              //   // this.resdata.notesQuestionnaire.forEach(ele => {
              //   // })
              // })
            }
          }

          this.OnSelectClick(
            "",
            selectedColumnItems[portletIdentityfy].displayName
              .replace(/\s/g, "")
              .toLowerCase(),
            "",
            true,
            selectedColumnItems[portletIdentityfy].id,
          );
        }
      }
    }
    setTimeout(() => {
      if (this.value == "medications" || this.value == "otherOrders") {
        this.location.back();
        // this.router.navigate(["/cpoe/wardmanagement"])
      }
    }, 100);
  }

  CallBackPatientInfo(event) {
    this.item = event;
    this.itemInvoice = event;
    this.summaryReportData.patientdetail = event;
    if (this.item.age == undefined || this.item.age == null) {
      var calculateAge = this.commonmethod.CalculateAgeGender(
        this.item.dob,
        this.item.gender,
      );
      var dobData = calculateAge.split(/[\s,]+/);
      this.item.age = dobData[0];
    }
    if (
      this.pid != undefined &&
      this.pid != "00000000-0000-0000-0000-000000000000"
    ) {
      this.GetPatientDetail(this.pid);
    }
  }

  CallBackPrepareById(event) {
    this.item.prepareById = event;
  }

  GetPatientDetail(patientId: string) {
    this.sharedservice.getPatientregistration(patientId).then((response) => {
      this.commonmethod
        .generateAddressFromObject(response["patientContactDetail"])
        .then((add) => {
          this.summaryReportData.patientAddress = add;
        });
    });
  }

  backToDashboard() {
    this.activatedRoute.params.subscribe((params) => {
      this.NursingDashboarnavigation = params.NursingWorkBench;
    });
    if (this.NursingDashboarnavigation) {
      this.router.navigate(["/cpoe/nursingworkbench"]);
    } else if (this.value == "dischargeSummary") {
      this.router.navigate(["/cpoe/wardmanagement"]);
    } else {
      let result = this.lastUrl.includes('dashboard');
      if (result) {
        this.router.navigate(["/dashboard"]);
      } else {
        this.router.navigate(["/cpoe/dwb-list"]);
      }
    }
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.item = new PatientConsultationSoapNotesModel();
      this.patientInfoComponent.visitNumberData = [];
    }

    //this.item.visitTypeId = "Out Patient";
    this.analysisPlanData = [];
    this.analysisPlanDataEdit = new AnalysisPlanModel();
    this.reviewSystemData = [];
    this.reviewSystemDataEdit = new ReviewSystemModel();
    this.soapNotesHistroyDataEdit = new SoapNotesHistroyModel();
    this.soapNotesHistroyData = [];
    this.subjectiveObjectiveData = [];
    this.subjectiveObjectiveDataEdit = new SubjectiveObjectiveModel();
    this.medicationItem = new OrdermasterModel();
    this.otherOrderItemDetails = [];
    this.medicationdetails = [];
    this.documentReportData = [];
    this.diagnosisReportData = [];
    this.allerigiesReportData = [];
    this.vitalReportData = [];
    this.ChiefComplaintsData = [];
    this.refractionData = [];
    this.problemData = [];
    this.LabReportData = [];
    this.vitalReportDate = "";
    this.billingDataEdit = null;
    if (this.chiefComplanDataComponent)
      this.chiefComplanDataComponent.clearChiefComplaintsData();
    this.allerigiesReportDataToShow = [];
    if (this.refractioncorrectionComponent) {
      this.refractioncorrectionComponent.clearRefractCorrectData();
    }

    //delete summary record
    this.summaryReportData.ChiefComplaintsData = [];
    this.summaryReportData.vitalData = [];
    this.summaryReportData.allergyData = [];
    this.summaryReportData.historySummaryData = [];
    this.summaryReportData.problemData = [];
    this.summaryReportData.diagnosisReportData = [];
    this.summaryReportData.labReportData = [];
    this.summaryReportData.medicationdetails = [];
    this.summaryReportData.otherOrderItemDetails = [];
    this.summaryReportData.subjectiveObjectiveData = [];
    this.summaryReportData.reviewSystemData = undefined;
    this.summaryReportData.analysisPlanData = undefined;
    this.summaryReportData.subData = undefined;
    this.summaryReportData.objData = undefined;
    this.summaryReportData.doctorDegree = "";

    this.summaryReportData.refractionData = [];

    this.backToPortlet();
  }

  onTabClick(event) {
    this.visitHistoriesData.SelectSnapshotColumns =
      this.visitHistoriesData.selectedSnapshotColumnIds;
    if (!this.soapNotesCommon.isTemplateData) {
      this.SelectSummaryColumns = this.selectedSummaryColumnIds;
      if (this.notremoveArray.length > 0) {
        this.SelectSummaryColumns = this.notremoveArray;
      }
      if (event.tab.textLabel === "SUMMARY") {
        this.isSummaryClick = true;
        this.SelectSummaryColumns = this.selectedSummaryColumnIds;
        if (this.notremoveArray.length > 0) {
          this.SelectSummaryColumns = this.notremoveArray;
        }
      }
      if (this.summaryReportData) {
        if (this.summaryReportData.questionAnsCnt.length > 0) {
          this.summaryReportData.questionAnsCnt.forEach(
            (questionAnsCntelement) => {
              if (questionAnsCntelement.portletDetails != null) {
                if (
                  questionAnsCntelement.portletDetails.dynemicPortletValue
                    .length > 0
                ) {
                  var dynamicPortletName = this.columnData.find(
                    (e) =>
                      e.displayName.toLowerCase() ===
                      questionAnsCntelement.name.toLowerCase(),
                  );
                  this.selectedSummaryColumnIds?.push(dynamicPortletName);
                  this.SelectSummaryColumns = this.selectedSummaryColumnIds;
                }
              }
            },
          );
        }
      }
    }
    if (event.tab.textLabel === "SUMMARY") {
      this.isSummaryClick = true;
      if (this.isSaveSignDisabled === true) {
        this.isSignDisable = true;
      } else {
        this.isSignDisable = false;
      }
      this.isDisabled = false;
      this.patientInfoComponent.VisitNumberComponent.canDisable = false;
      this.patientInfoComponent.IsDisabledVisitTypeId = false;
      this.showTemplate = false;
    } else if (event.tab.textLabel === "PATIENT SNAPSHOT") {
      this.isSnapShot = true;
      this.isSignDisable = true;
      this.isDisabled = true;
      // this.patientInfoDisabled = true;
      this.showTemplate = true;
      this.patientInfoComponent.VisitNumberComponent.canDisable = true;
      this.patientInfoComponent.IsDisabledVisitTypeId = true;
    } else {
      this.isSignDisable = false;
      this.isDisabled = false;
      this.patientInfoComponent.VisitNumberComponent.canDisable = false;
      this.patientInfoComponent.IsDisabledVisitTypeId = false;
      // this.patientInfoDisabled = false;
      this.showTemplate = false;
    }
  }

  public getbase64preview(id): Promise<any> {
    return new Promise((resolve) => {
      this.patientConsultationSoapNotesService
        .getPDF(id)
        .then((responsedata) => {
          let data = responsedata;
          resolve(data);
        });
    });
  }
  public onPreviewSelect(e): Promise<void> {
    return new Promise((resolve) => {
      this.soapNotesCommon.IsPreview = true;

      if (this.disableAllComponent == true) {
        this.disableComponent();
        return;
      }

      this.summaryReportData.patientid = this.item.patientId;
      this.summaryReportData.appointmentId = this.item.appointmentId;
      this.summaryReportData.visitNumberId = this.item.visitNumberId;
      this.summaryReportData.doctorId = this.item.doctorId;
      this.summaryReportData.facility = this.item.facilityId;
      this.summaryReportData.showData = true;
      this.summaryReportData.signedBy = this.item.signedBy;
      this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
      // // // this.decodeURI(this.summaryReportData.patientid, this.summaryReportData.appointmentId).then((qrresponse) => {
      // // //   qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
      // // //   qrresponse.reportId = this.jsEncode(qrresponse.reportId);
      // // //   qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
      // // //   var url = location.origin.toString() + this.mainreportviewerComponentPath + qrresponse.moduleId + "/" + qrresponse.reportId + "/" + qrresponse.tenantId;
      // // //   this.summaryReportData.jsonvalue = url;
      // // // });
      this.contentdata = undefined;
      var date = this.datepipe.transform(
        new Date(),
        this.commonmethod.datepipeFormat,
      );
      var disDate = date.toString().replace("/", "");
      var displayDate = disDate.toString().replace("/", "");
      this.item.actionType = "PREVIEW";
      this.item.userId = this.userId;
      this.item.portletId = null;
      SwalLoaderUtility.showLoader();
      if (
        this.item.portletDetails != null ||
        this.item.portletDetails != undefined
      ) {
        this.item.portletDetails = [];
      }
      if (this.visitType == "INPATIENT" && this.serialized == true) {
        this.pdfWarmupPromise
          .then(() =>
            this.patientConsultationSoapNotesService.getRoundNotePdfGenerationAPI(
              this.item,
            ),
          )
          .then(
            (htmlresponse) => {
              this.contentdata = htmlresponse.bodyHtml;
              this.pdfSrc = "data:text/html;base64," + htmlresponse.pdfBase64;
              if (this.item.isSigned) {
                this.soapNotesCommon.disabledownaloadradio = false;
                this.soapNotesCommon.disableemaildradio = false;
              } else {
                this.soapNotesCommon.disabledownaloadradio = true;
                this.soapNotesCommon.disableemaildradio = true;
              }
              this.fileNameOfPdf =
                this.item.displayCode +
                "-" +
                this.item.firstName +
                "-" +
                this.item.lastName +
                "-" +
                displayDate;
              this.ToUserMail = this.item.emailId;
              if (
                htmlresponse.bodyHtml == null ||
                htmlresponse.pdfSrc == null
              ) {
                SwalLoaderUtility.hideLoader();
              }
            },
            (rej: RejectedResponse) => {
              if (rej) {
                SwalLoaderUtility.hideLoader();
              }
            },
          )
          .then(() => {
            SwalLoaderUtility.hideLoader();
          });
      } else {
        this.pdfWarmupPromise
          .then(() =>
            this.patientConsultationSoapNotesService.getPdfGenerationAPI(
              this.item,
            ),
          )
          .then(
            (htmlresponse) => {
              this.contentdata = htmlresponse.bodyHtml;
              this.pdfSrc = "data:text/html;base64," + htmlresponse.pdfBase64;
              if (this.item.isSigned) {
                this.soapNotesCommon.disabledownaloadradio = false;
                this.soapNotesCommon.disableemaildradio = false;
              } else {
                this.soapNotesCommon.disabledownaloadradio = true;
                this.soapNotesCommon.disableemaildradio = true;
              }
              this.fileNameOfPdf =
                this.item.displayCode +
                "-" +
                this.item.firstName +
                "-" +
                this.item.lastName +
                "-" +
                displayDate;
              this.ToUserMail = this.item.emailId;
              if (
                htmlresponse.bodyHtml == null ||
                htmlresponse.pdfSrc == null
              ) {
                SwalLoaderUtility.hideLoader();
              }
            },
            (rej: RejectedResponse) => {
              if (rej) {
                SwalLoaderUtility.hideLoader();
              }
            },
          )
          .then(() => {
            SwalLoaderUtility.hideLoader();
          });
      }
      // // this.SummaryReportComponent.dataSet().then((htmlresponse) => {
      // //   var htmlheaderresponse = this.SummaryReportComponent.headerData();
      // //   this.htmlHeaderData = htmlheaderresponse;
      // //   this.contentdata = htmlresponse;
      // //   // if(this.item.id) {
      // //   //   this.isSignButton = this.item.isSigned ? this.item.isSigned : false;
      // //   //   this.generatePDFString(this.item).then(() => {
      // //   //     this.htmlHeaderData = htmlheaderresponse;
      // //   //     this.contentdata = htmlresponse;
      // //   //     resolve();
      // //   //   });

      // //   // }
      // //   // else {
      // //   //   this.htmlHeaderData = htmlheaderresponse;
      // //   //   this.contentdata = htmlresponse;
      // //   // }
      // //   if(this.item.isSigned) {
      // //     this.soapNotesCommon.disabledownaloadradio = false;
      // //     this.soapNotesCommon.disableemaildradio = false;
      // //   }
      // //   else {
      // //     this.soapNotesCommon.disabledownaloadradio = true;
      // //     this.soapNotesCommon.disableemaildradio = true;
      // //   }
      // //   this.fileNameOfPdf = this.item.displayCode + "-" + this.item.firstName + "-" + this.item.lastName + "-" + displayDate;
      // //   this.ToUserMail = this.item.emailId;
      // //   // // // this.sharedservice.getFacility(this.item.facilityId).then((facilityinfo) => {
      // //   // // //   if(facilityinfo.base64FooterHead) {
      // //   // // //     this.footerImage = this.sanitizer.bypassSecurityTrustUrl(facilityinfo.base64FooterHead);
      // //   // // //   } else {
      // //   // // //     this.footerImage = '';
      // //   // // //   }
      // //   // // // });
      // // });
    });
  }
  onCancelDiagnosis(event) { }

  onOpenSingForward(content, type, event?) {
    if (event) {
      // Disable save button to prevent double-clicks
      const button = event.event.target || event.event.srcElement;
      (button as HTMLElement).setAttribute("disabled", "true");
      let buttonElement =
        event.event.srcElement.disabled === undefined
          ? event.event.srcElement.parentElement
          : event.event.srcElement;
      buttonElement.setAttribute("disabled", true);
      this.soapNotesCommon.eventSave = event;

      this.soapNotesCommon.eventSave.event.srcElement.disabled = true;
    }
    if (this.disableAllComponent == true) {
      this.disableComponent();
      if (
        this.soapNotesCommon.eventSave &&
        this.soapNotesCommon.eventSave.event
      )
        this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
      return;
    }
    var valueBtnText = type.btnText.replace(/[^a-zA-Z ]/g, "");

    if (!this.isSigned) {
      if (!this.item.patientId || !this.item.visitNumberId) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("VitalSignRecording.SelectPatient"),
        );
        if (
          this.soapNotesCommon.eventSave &&
          this.soapNotesCommon.eventSave.event
        )
          this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
        return;
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "SAVEFORWARD".replace(/\s/g, "").toLowerCase()
      ) {
        this.isVisible = true;
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "SAVESIGN".replace(/\s/g, "").toLowerCase()
      ) {
        this.onSignSaveSelect().then((response: any) => {
          this.backToDashboard();
        });
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "SaveSoapNotes".replace(/\s/g, "").toLowerCase()
      ) {
        // Dropdown "Save Soap Notes" option - no redirect
        this.onSignSaveSelect(false, true).then((response: any) => {
          // No redirect for Save Soap Notes dropdown option
        });
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "Save".replace(/\s/g, "").toLowerCase()
      ) {
        // Main button click - redirect after save
        this.onSignSaveSelect(false, true).then((response: any) => {
          this.backToDashboard();
        });
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() !=
        "Save".replace(/\s/g, "").toLowerCase() &&
        valueBtnText.replace(/\s/g, "").toLowerCase() !=
        "SaveSoapNotes".replace(/\s/g, "").toLowerCase() &&
        valueBtnText.replace(/\s/g, "").toLowerCase() !=
        "PrintAndExport".replace(/\s/g, "").toLowerCase() &&
        valueBtnText.replace(/\s/g, "").toLowerCase() !=
        "SAVESIGN".replace(/\s/g, "").toLowerCase()
      ) {
        const modal = this.modalService.open(content, this.ngbModalOptions);
        modal.result.then(
          () => {
            this.backToDashboard();
          },
          () => {
            console.log("Modal dismissed");
          },
        );
      }
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "PrintAndExport".replace(/\s/g, "").toLowerCase()
      ) {
        this.onPreviewSelect(type.event);
      }
      // if(this.item.SignedBy == null) {
      //   this.item.SignedBy = "00000000-0000-0000-0000-000000000000";
      // }
    } else {
      if (
        valueBtnText.replace(/\s/g, "").toLowerCase() ==
        "PrintAndExport".replace(/\s/g, "").toLowerCase() &&
        this.item.patientId &&
        this.item.visitNumberId
      ) {
        this.onPreviewSelect(type.event);
        // } else if(this.isSigned) {
        //   this.formValidationService.showFailerToast(
        //     this.translationService.translate("DWB.isSignAfterMsg")
        //   );
        if (
          this.soapNotesCommon.eventSave &&
          this.soapNotesCommon.eventSave.event
        )
          this.soapNotesCommon.eventSave.event.srcElement.disabled = false;
        return;
      }
    }
  }

  SaveForward(response) {
    this.item.id = response.id;
    this.consultationSoapNotesId = response.id;
    this.patientId = response.patientId;
    this.doctorId = response.doctorId;
    this.visitTypeId = response.visitTypeId;
    this.appointmentId = response.appointmentId;
    this.visitNumberId = response.visitNumberId;
    this.isSigned = response.isSigned;
  }

  boolSet(isForward, isSave?: boolean) {
    if (isForward || isSave) {
      if (this.isSigned) this.item.isSigned = this.isSigned;
      else this.item.isSigned = this.isSigned;
    } else this.item.isSigned = true;
  }

  onPatientLanguageChanged(event: any) {
    console.log('Language changed:', event);

    // Reload the component data with new language
    this.onVisitNumberchangeData();

    // Or if you need to reload specific sections:
    this.bindSoapnoteHistory();
    this.bindAnalysisPlan();
    this.bindVital();
  }


  save(event?: string) {
    console.log("save method called with event:", event);
    // Disable save button to prevent double-clicks
    const button = (event as any).target || (event as any).srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    if (event.trim().toLowerCase() == "clearCard".trim().toLowerCase()) {
      this.clearSelection(event);
    } else if (
      event.trim().toLowerCase() == "SINGANDSUBMIT".trim().toLowerCase()
    ) {
      this.onSignSaveSelect();
    } else if (
      event.trim().toLowerCase() == "SAVEANDFORWARD".trim().toLowerCase()
    ) {
      console.log("Calling onSignSaveSelect and backToDashboard");
      this.onSignSaveSelect(true);
      this.backToDashboard();
    }
  }

  refreshPortlet() {
    this.hide = false;
    this.hideVitalRecordingLeft = false;
    this.hidePhysicalExaminationLeft = false;
    this.hideDocumentLeft = false;
    this.hideAllergyLeft = false;
    this.hideChiefComplaintLeft = false;
    this.hideHistoryLeft = false;
    this.hideMedicationLeft = false;
    this.isFullScaleWidth = false;
    this.header = "";
    this.hideDiagnosisLeft = false;
    this.hideProblemLeft = false;
    this.hideOtherOrdersLeft = false;
    this.hideReviewOfSystemLeft = false;
    this.hideAssesmentPlanLeft = false;
    this.hideFollowUpLeft = false;
    // this.hideCanvasLeft = false;
    this.hideBillingLeft = false;
    this.hideDynemicLeft = false;
    this.hideLabReportLeft = false;
    this.hideVitalRecording = true;
    this.hideDiagnosis = true;
    this.hideReviewOfSystem = true;
    this.hidePhysicalExamination = true;
    this.hideDocument = true;
    this.hideChiefComplaint = true;
    this.hideAssesmentPlan = true;
    this.hideAllergy = true;
    this.hideHistory = true;
    this.hideProblem = true;
    this.hideMedication = true;
    this.hideOtherOrders = true;
    this.hideLabReport = true;
    this.hideBilling = true;
    this.hideRefractionCorrection = true;
    this.hideRefractionCorrectionLeft = false;
    this.hideWebCamera = true;
  }

  get filteredColumns(): any[] {
    if (!this.columnSearch) return this._columns;
    const search = this.columnSearch.toLowerCase();
    return this._columns.filter(col => col.columnTitle?.toLowerCase().includes(search));
  }

  get filteredSummaryColumns(): any[] {
    if (!this.summaryColumnSearch) return this._columnsSummary;
    const search = this.summaryColumnSearch.toLowerCase();
    return this._columnsSummary.filter(col => col.columnTitle?.toLowerCase().includes(search));
  }

  isColumnVisible(col: any): boolean {
    if (!this.SelectSummaryColumns || this.SelectSummaryColumns.length === 0) return true;
    return this.SelectSummaryColumns.some((s: any) => s.id === col.id);
  }

  isColumnInSelectedItems(col: any): boolean {
    if (!this.selectedColumnItems || this.selectedColumnItems.length === 0) return true;
    return this.selectedColumnItems.some((s: any) => s.id === col.id);
  }

  showColumnSelection() {
    this._columns = this.columnData;
    this.columnSearch = '';
    this.ddlSelectColumns.open();
  }

  showColumnSummarySelection() {
    this._columnsSummary = this.columnData;
    this.summaryColumnSearch = '';
    this.ddlSelectSummaryColumns.open();
  }

  ngAfterContentInit() {
    this._columns.filter(
      (column) => column.visible === true || column.isDefaultColumn === true,
    );
    this._columnsSummary.filter(
      (column) => column.visible === true || column.isDefaultColumn === true,
    );
    this.onApplyColumn();
  }

  onSelectedApply() {
    this.selectedidslist = [];
    if (this.selectedColumnItems) {
      this.selectedColumnItems.forEach((column) => {
        this.selectedidslist.push(column["id"]);
        let customObj = new TamplateSectionBlockDetailsModel();
        customObj.customizedSectionname = column.columnTitle;
        customObj.id = column["id"];
        customObj.ismandatorySigntamplate = false;
        customObj.multipleColumninrow = false;
        customObj.sectionblockPortletname = "";
        customObj.soapnotesId = "";
        customObj.status = "false";
        this.SelectedTemplatelist.push(customObj);
      });

      var tempArray = [];
      var count = 0;
      this.columnData.forEach((element) => {
        if (
          this.defaultSelectedTemplate ||
          this.defaultSelectedTemplate.length > 0
        ) {
          var data = this.defaultSelectedTemplate.find(
            (x) => (x.id = element.id),
          );
          if (data) {
            if (tempArray.find((x) => (x.id = data.id))) {
            } else {
              tempArray.push(data);
            }
          }
        }
      });
      if (this.selectedColumnItems.length != tempArray.length) {
        this.showTemplate = true;
      } else {
        this.selectedColumnItems.forEach((element) => {
          if (tempArray.find((x) => x.displayName == element.dataValue)) {
            count++;
          }
        });
        if (count == tempArray.length) {
          this.showTemplate = false;
        }
      }
      if (
        this.item.templateId != "00000000-0000-0000-0000-000000000000" &&
        this.item.templateId != undefined &&
        this.SelectedTemplatelist.length > 0
      ) {
        this.selectNotesTemplate(
          this.item.templateId,
          this.SelectedTemplatelist,
        );
      } else {
        this.questionAnsCnt = [];
        this.summaryReportData.questionAnsCnt = [];
        this.selectedColumnIds = [];
        this.portletIds = this.portletIds.filter(
          function (item, index, inputArray) {
            return inputArray.indexOf(item) == index;
          },
        );
        if (
          this.item.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.item.patientId != undefined &&
          this.item.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.item.appointmentId != undefined
        ) {
          this.templatesectionService
            .getbytemplatelistid(
              this.selectedidslist,
              this.item.patientId,
              this.item.appointmentId,
            )
            .then((templateresponse) => {
              this.questionAnsCnt = [];
              this.summaryReportData.questionAnsCnt = [];
              this.selectedColumnIds = [];
              if (templateresponse.length > 0) {
                this.isFullScaleWidth = false;
                templateresponse.forEach((element) => {
                  this.columnData.forEach((colelement) => {
                    if (colelement.id === element.id) {
                      this.selectedColumnIds.push(colelement);
                    }
                  });
                  this.selectedColumnItems = this.selectedColumnIds;
                  this.onApplyColumn();

                  if (element.portletDetails) {
                    var list = JSON.parse(
                      element.portletDetails.dynemicPortletValue,
                    );
                    element.portletDetails.dynemicPortletValue = [];
                    list.forEach((elementPortlet) => {
                      var listQA = new DynemicModel();
                      // var qa = JSON.parse(elementPortlet);
                      var qa;
                      if (this.IsJsonString(elementPortlet)) {
                        qa = JSON.parse(elementPortlet);
                      } else {
                        qa = elementPortlet;
                      }
                      // var qa = elementPortlet;
                      listQA.question = this.questionList.find(
                        (x) => x.id === qa.question,
                      ).displayName;
                      if (
                        qa.answer === "No" ||
                        qa.answer === "Yes" ||
                        qa.answer === "True" ||
                        qa.answer === "False" ||
                        qa.answer === "Positive" ||
                        qa.answer === "Negative" ||
                        qa.answer === "Positive" ||
                        qa.answer === "Negative" ||
                        typeof qa.answer === "string"
                      ) {
                        if (moment(qa.answer).isValid()) {
                          listQA.dateAnswer = qa.answer;
                          listQA.answer = this.datepipe.transform(
                            new Date(Date.parse(qa.answer)),
                            this.commonmethod.datepipeFormat,
                          );
                        } else {
                          listQA.answer = qa.answer;
                        }
                      } else {
                        let selectedItem = qa.sentenceToAppears.filter(
                          (x) => x.checked === true,
                        );
                        this.multipleAns = [];
                        selectedItem.forEach((ans) => {
                          if (ans.sentenceToAppearChildren.length > 0) {
                            let selectedChildItem =
                              ans.sentenceToAppearChildren.filter(
                                (x) => x.checked === true,
                              );
                            if (selectedChildItem.length > 0)
                              listQA.sentenceToAppears =
                                ans.answerOrResponse +
                                " " +
                                "(" +
                                String(
                                  selectedChildItem.map(
                                    (a) => a.answerOrResponse,
                                  ),
                                ).replace(/,/g, ", ") +
                                ")";
                            else
                              listQA.sentenceToAppears = ans.answerOrResponse;
                          } else {
                            listQA.sentenceToAppears = ans.answerOrResponse;
                          }
                          this.multipleAns.push(listQA.sentenceToAppears);
                        });
                        listQA.sentenceToAppears = this.multipleAns.toString();
                        listQA.sentenceToAppears =
                          listQA.sentenceToAppears.replace(/,/g, ", ");
                        listQA.sentenceToAppearList = qa.sentenceToAppears;
                        listQA.answerList = qa.answer;
                        listQA.rowHeader = qa.rowHeader;
                      }
                      element.portletDetails.dynemicPortletValue.push(listQA);
                    });
                  }
                  if (element && element.sectionType === "QUESTIONANDANSWERS") {
                    this.hideDymeicPortlet = true;
                    this.questionAnsCnt.push(element);
                    this.summaryReportData.questionAnsCnt = this.questionAnsCnt;
                  }
                  if (element.name === this.portletDetail.vital) {
                    this.hideVitalRecording = false;
                  } else if (element.name === this.portletDetail.diagnosis) {
                    this.hideDiagnosis = false;
                  } else if (
                    element.name === this.portletDetail.riviewOfSystem
                  ) {
                    this.hideReviewOfSystem = false;
                  } else if (
                    element.name === this.portletDetail.subjectiveObjective
                  ) {
                    this.hidePhysicalExamination = false;
                  } else if (element.name === this.portletDetail.documents) {
                    this.hideDocument = false;
                  } else if (
                    element.name === this.portletDetail.chiefComplaint
                  ) {
                    this.hideChiefComplaint = false;
                  } else if (
                    element.name === this.portletDetail.assesmentPlan
                  ) {
                    this.hideAssesmentPlan = false;
                  } else if (element.name === this.portletDetail.allergy) {
                    this.hideAllergy = false;
                    if (this.item.visitNumberId) {
                    } else {
                      this.allerigiesReportData = [];
                    }
                  } else if (element.name === this.portletDetail.histories) {
                    this.hideHistory = false;
                  } else if (element.name === this.portletDetail.problems) {
                    this.hideProblem = false;
                    if (this.addProblemComponent) {
                      this.addProblemComponent.problemDetails.ngOnInit();
                    }
                  } else if (element.name === this.portletDetail.medications) {
                    this.hideMedication = false;
                  } else if (element.name === this.portletDetail.otherOrder) {
                    this.hideOtherOrders = false;
                  } else if (element.name === this.portletDetail.labReport) {
                    this.hideLabReport = false;
                  } else if (element.name === this.portletDetail.followUp) {
                    this.hideFollowUp = false;
                  }
                  // else if(element.name === this.portletDetail.drawingPad) {
                  //   this.hideCanvas = false;
                  // }
                  else if (element.name === this.portletDetail.billing) {
                    this.hideBilling = false;
                  }
                });
                this.questionAnsCnt = Array.from(new Set(this.questionAnsCnt));
              } else {
                this.refreshPortlet();
              }
            });
        }
      }
    }
  }

  onApplyColumn() {
    this.SelectedTemplatelist = [];
    this.displayedColumns = [];
    if (this.showSrNoColumn) this.displayedColumns.push("indexColumn");
    if (this.selectedColumnItems) {
      this.selectedColumnItems.forEach((column) => {
        if (column.isDetailColumn === false)
          this.displayedColumns.push(column.dataValue);
      });
    }
    if (this.ddlSelectColumns) {
      this.ddlSelectColumns.close();
    }
    this.refresh();
  }

  onApplyBtn() {
    this.onSelectedApply();
    this.onApplyColumn();
  }

  onsummaryselectapply() {
    this.removeArray = this.columnData.filter(
      (val) => !this.SelectSummaryColumns.includes(val),
    );
    this.notremoveArray = this.columnData.filter((val) =>
      this.SelectSummaryColumns.includes(val),
    );
    this.SelectSummaryColumns = this.notremoveArray;
    this.removeArray.forEach((element) => {
      if (element.dataValue == this.portletDetail.vital) {
        this.summaryReportData.vitalSummary = false;
      }
      if (element.dataValue == this.portletDetail.allergy) {
        this.summaryReportData.allergySummary = false;
      }
      if (element.dataValue == this.portletDetail.assesmentPlan) {
        this.summaryReportData.analysisSummary = false;
      }
      if (element.dataValue == this.portletDetail.chiefComplaint) {
        this.summaryReportData.chiefComplainSummary = false;
      }
      if (element.dataValue == this.portletDetail.refractionCorrection) {
        this.summaryReportData.refractionSummary = false;
      }
      if (element.dataValue == this.portletDetail.diagnosis) {
        this.summaryReportData.diagnosisSummary = false;
      }
      if (element.dataValue == this.portletDetail.histories) {
        this.summaryReportData.historySummary = false;
      }
      if (element.dataValue == this.portletDetail.labReport) {
        this.summaryReportData.labReportSummary = false;
      }
      if (element.dataValue == this.portletDetail.medications) {
        this.summaryReportData.medicationSummary = false;
      }
      if (element.dataValue == this.portletDetail.otherOrder) {
        this.summaryReportData.otherOrderSummary = false;
      }
      if (element.dataValue == this.portletDetail.problems) {
        this.summaryReportData.problemSummary = false;
      }
      if (element.dataValue == this.portletDetail.riviewOfSystem) {
        this.summaryReportData.reviewSystemSummary = false;
      }
      if (element.dataValue == this.portletDetail.subjectiveObjective) {
        this.summaryReportData.subObjSummary = false;
      }
      if (element.dataValue == this.portletDetail.followUp) {
        this.summaryReportData.followUpSummary = false;
      }
      if (element.dataValue == this.portletDetail.billing) {
        this.summaryReportData.billingSummary = false;
      }
      if (
        this.summaryReportData.questionAnsCnt != null ||
        this.summaryReportData.questionAnsCnt != undefined
      ) {
        this.summaryReportData.questionAnsCnt.forEach(
          (questionAnsCntelement) => {
            if (
              questionAnsCntelement.portletDetails === null &&
              questionAnsCntelement.portletDetailsIp != null
            ) {
              questionAnsCntelement.portletDetails =
                questionAnsCntelement.portletDetailsIp;
            }
            var x = document.getElementById(questionAnsCntelement.id);
            if (element.dataValue == questionAnsCntelement.name) {
              if (x) {
                x.style.visibility = "hidden";
                x.style.display = "none";
              }
            }
          },
        );
      }
    });

    this.notremoveArray.forEach((element) => {
      if (element.dataValue == this.portletDetail.vital) {
        this.summaryReportData.vitalSummary = true;
      }
      if (element.dataValue == this.portletDetail.allergy) {
        this.summaryReportData.allergySummary = true;
      }
      if (element.dataValue == this.portletDetail.assesmentPlan) {
        this.summaryReportData.analysisSummary = true;
      }
      if (element.dataValue == this.portletDetail.chiefComplaint) {
        this.summaryReportData.chiefComplainSummary = true;
      }
      if (element.dataValue == this.portletDetail.refractionCorrection) {
        this.summaryReportData.refractionSummary = true;
      }
      if (element.dataValue == this.portletDetail.diagnosis) {
        this.summaryReportData.diagnosisSummary = true;
      }
      if (element.dataValue == this.portletDetail.histories) {
        this.summaryReportData.historySummary = true;
      }
      if (element.dataValue == this.portletDetail.labReport) {
        this.summaryReportData.labReportSummary = true;
      }
      if (element.dataValue == this.portletDetail.medications) {
        this.summaryReportData.medicationSummary = true;
      }
      if (element.dataValue == this.portletDetail.otherOrder) {
        this.summaryReportData.otherOrderSummary = true;
      }
      if (element.dataValue == this.portletDetail.problems) {
        this.summaryReportData.problemSummary = true;
      }
      if (element.dataValue == this.portletDetail.riviewOfSystem) {
        this.summaryReportData.reviewSystemSummary = true;
      }
      if (element.dataValue == this.portletDetail.subjectiveObjective) {
        this.summaryReportData.subObjSummary = true;
      }
      if (element.dataValue == this.portletDetail.followUp) {
        this.summaryReportData.followUpSummary = true;
      }
      if (element.dataValue == this.portletDetail.billing) {
        this.summaryReportData.billingSummary = true;
      }
      if (
        this.summaryReportData.questionAnsCnt != null ||
        this.summaryReportData.questionAnsCnt != undefined
      ) {
        this.summaryReportData.questionAnsCnt.forEach(
          (questionAnsCntelement) => {
            var x = document.getElementById(questionAnsCntelement.id);
            if (element.dataValue == questionAnsCntelement.name && x != null) {
              x.style.visibility = "visible";
              x.style.display = "block";
            }
          },
        );
      }
    });
  }

  onApplySummaryBtn() {
    this.onsummaryselectapply();
    if (this.ddlSelectSummaryColumns) {
      this.ddlSelectSummaryColumns.close();
    }
  }

  public refresh() {
    this.filter.searchColumns = [];
    this.filter.searchValue = "";
  }

  onClearColumn() {
    this.selectedColumnItems = [];
    this.selectedColumnItems = this._columns.filter(
      (column) => column.visible === true || column.isDefaultColumn === true,
    );
    this.displayedColumns = [];

    if (this.selectedColumnItems) {
      this.selectedColumnItems.forEach((element) => {
        this.displayedColumns.push(element.dataValue);
      });
    }
    this.onSelectedApply();
    this.ddlSelectColumns.close();
    this.refresh();
  }

  bindLabReport() {
    this.LabReportData = [];
    this.summaryReportData.labReportData = [];
    var selectedId = "";
    var LabData = [];
    if (
      this.appointmentId != "00000000-0000-0000-0000-000000000000" &&
      this.patientId != "00000000-0000-0000-0000-000000000000"
    ) {
      this.labReportService
        .getLabReports(
          this.filter,
          selectedId,
          this.appointmentId,
          this.patientId,
          "ACTIVE",
        )
        .then((response: any) => {
          var invIds = response.body.map((k) => k.investigation);
          if (invIds.length === 0) {
            invIds = "00000000-0000-0000-0000-000000000000";
          }
          this.BindMasterLab(invIds).then(() => {
            if (response.body.length > 0) {
              response.body.forEach((element: LabReportModel) => {
                const investigation = this.investigationData.find(
                  (x) => x.id === element.investigation,
                );
                if (investigation) {
                  if (investigation.displayName)
                    element.investigationDisplay = investigation.displayName;
                  else element.investigationDisplay = investigation.name;
                }
                const uom = this.uomData.find((x) => x.id == element.uom);
                if (element.labResult && this.isGuid(element.labResult)) {
                  this.CodedDataList.forEach((element) => {
                    element.displayName = element.name;
                  });
                  var code = this.CodedDataList.find(
                    (x) => x.id == element.labResult,
                  );
                  if (code && uom) {
                    element.labResultUom = code.displayName + " " + uom.name;
                  } else if (code) {
                    element.labResultUom = code.displayName;
                  }
                } else {
                  if (uom && element.labResult) {
                    element.labResultUom = element.labResult + "  " + uom.name;
                  } else
                    element.labResultUom = element.labResult
                      ? element.labResult
                      : "";
                }

                element.dateDisplay = this.datepipe.transform(
                  element.labDate,
                  this.commonmethod.datepipeFormat,
                );
                var portletName =
                  element.investigationDisplay + ":" + element.labResultUom;
                LabData.push({
                  date: element.dateDisplay,
                  result: portletName,
                });
              });
            }
            this.LabReportData = LabData.reduce((r, { date }) => {
              if (!r.some((o) => o.date == date)) {
                r.push({
                  date,
                  groupItem: LabData.filter((v) => v.date == date),
                });
              }
              return r;
            }, []);
            this.LabReportData.sort((a, b) => (a.date < b.date ? 1 : -1));

            this.summaryReportData.labReportData = this.LabReportData;
            if (this.summaryReportData.labReportData.length > 0) {
              this.alterSummaryVarible(
                this.portletDetail.labReport,
                "labReportSummary",
              );
            }
          });
        });
    }
  }

  private BindLabOrderData(invIds?: any): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if (!invIds) {
        invIds = "00000000-0000-0000-0000-000000000000";
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
      ]).then(function (response: any) {
        current.laboratoryList = response[0].value;
        resolve();
      });
    });
  }

  private BindMasterLab(invIds?: any): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if (!invIds) {
        invIds = "00000000-0000-0000-0000-000000000000";
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
        this.sharedservice.getPreparationTimeUOMList(
          "uomTypeId eq 'LABORATORYUOM'",
          ""
        ),
        this.sharedservice.getInvestigationTypeList(
          "InvestigationResultType eq 'CODEDELEMENT'",
          "",
        ),
      ]).then(function (response: any) {
        current.investigationData = response[0].value;
        current.uomData = response[1].value;
        current.CodedDataList = response[2].value;
        resolve();
      });
    });
  }

  isGuid(stringToTest) {
    if (stringToTest[0] === "{") {
      stringToTest = stringToTest.substring(1, stringToTest.length - 1);
    }
    var regexGuid =
      /^(\{){0,1}[0-9a-fA-F]{8}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{12}(\}){0,1}$/gi;
    return regexGuid.test(stringToTest);
  }
  /* ---
  selectPortletalertMsg(node) {
    if(this.portletAlert == "") {
      this.portletAlert = node;
    } else {
      Swal.fire({
        title: this.translationService.translate("Common.Warning"),
        text: this.translationService.translate("Common.youSureWanttoAreCancel"),
        icon: "question",
        cancelButtonText: this.translationService.translate("Common.Cancel"),
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: this.translationService.translate("Common.Ok"),
      })
    }
  }
  --- */

  setEnableDisabled() {
    this.sharedservice
      .getSignForwardDetails(
        "type eq 'SAVEANDFORWARD' and isStatus eq true and patientId eq " +
        this.item.patientId +
        " and appointmentId eq " +
        this.item.appointmentId,
        "DoctorId,ForwardTo",
      )
      .then((response: any) => {
        if (response.value[0]) {
          var employee = this.commonmethod.getTokenValue("employeeId");

          if (employee == response.value[0].doctorId) {
            this.isDisabled = true;
          } else {
            this.isDisabled = false;
          }
        }
      });
  }

  private BindMasterDataVital(patientId): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getPacentList("id eq " + patientId, "dob,Gender"),
      ]).then(function (response: any) {
        current.patientData = response[0].value;
        resolve();
      });
    });
  }

  vitalHighLow(genderAgeData: any, vital: any, dobData: any): string {
    var ymd: number = dobData[0];
    if (genderAgeData) {
      var checkVitalValue = genderAgeData.find(
        (x) => ymd >= x.ageFrom && ymd <= x.ageTo,
      );
      if (checkVitalValue) {
        if (
          vital.vitalValue >= checkVitalValue.minimumValue &&
          vital.vitalValue <= checkVitalValue.maximumValue
        ) {
          return "normal";
        } else if (checkVitalValue.minimumValue > vital.vitalValue) {
          return "low";
        } else if (checkVitalValue.maximumValue < vital.vitalValue) {
          return "high";
        }
      }
    }
  }

  setFocusOnProtlet(event) {
    this.setCloseFocus = event;
  }

  defaultSaveTemplateSummaryBtn() {
    this.summaryportletIds = [];
    this.SelectSummaryColumns.forEach((column) => {
      this.summaryportletIds.push(column["id"]);
    });
    if (!this.summaryTemplate || !this.summaryTemplate.id) {
      this.summaryTemplate = new DefaultTemplateModel();
      this.summaryTemplate.code = "Auto genereted";
      this.summaryTemplate.moduleName = "Visit Summary";
      this.summaryTemplate.isDefault = true;
      this.summaryTemplate.status = "ACTIVE";
      this.summaryTemplate.templateName =
        this.summaryReportData.soapNoteTemplateName;
      this.summaryTemplate.userId = this.userId;
      this.summaryTemplate.doctorId = this.doctor;
    }
    this.summaryTemplate.templateData = JSON.stringify(this.summaryportletIds);
    this.summaryTemplate.doctorId = this.doctor;
    if (this.summaryTemplate.id) {
      this.sharedservice.updateTemplate(this.summaryTemplate).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg"),
        );
      });
    } else {
      this.sharedservice.saveTemplate(this.summaryTemplate).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg"),
        );
        this.loadSavedTemplate();
      });
    }
    if (this.ddlSelectSummaryColumns) {
      this.ddlSelectSummaryColumns.close();
    }
  }

  loadSavedTemplate() {
    this.sharedservice
      .getTemplateByModulename(this.userId, "Visit Summary", this.doctor)
      .then((response: any) => {
        if (response && response.length > 0) {
          this.summaryTemplate = response[0];
          if (this.summaryTemplate.templateData) {
            const savedIds = JSON.parse(this.summaryTemplate.templateData);
            // Restore selected columns from saved IDs
            this.SelectSummaryColumns = this.columnData.filter((col) =>
              savedIds.includes(col.id),
            );
            this.selectedColumnItems = this.columnData.filter((col) =>
              savedIds.includes(col.id),
            );
          }
        } else {
          this.summaryTemplate = new DefaultTemplateModel();
        }
      });
  }

  onSavePrintBilling(event: any) {
    this.soapNotesCommon.IsPreview = true;
    this.isPopupOpen = false;
    this.contentdata = event.contentdata;
    this.fileNameOfPdf = event.fileNameOfPdf;
    this.htmlHeaderData = event.htmlHeaderData;
    this.htmlFooterdata = event.htmlFooterdata;
  }

  onClosePrintClick(event: any) {
    this.isPopupOpen = false;
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(patientId, appointmentId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "summary";
      var reportId = patientId + ";" + appointmentId;
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice
        .getEncodeDatareportdata(
          this.modulename,
          reportId,
          this.usertenantid,
          "false",
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          resolve(this.qrcodeviewer);
        });
    });
  }
  private triggerPdfWarmup(): void {
    const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
    if (
      !this.patientId ||
      !this.appointmentId ||
      this.patientId === EMPTY_GUID ||
      this.appointmentId === EMPTY_GUID
    ) {
      this.pdfWarmupPromise = Promise.resolve();
      return;
    }
    this.pdfWarmupPromise = this.patientConsultationSoapNotesService
      .warmupSync({
        patientId: this.patientId,
        appointmentId: this.appointmentId,
        facilityId: this.item?.facilityId || "",
        doctorId: this.item?.doctorId || this.isDoctorId || "",
        signedBy: null,
      })
      .catch(() => { /* fail silent — PDF flow block nahi karni */ });
  }

  async pdfGeneretionCallAPISide(item) {
    if (
      this.item.portletDetails != null ||
      this.item.portletDetails != undefined
    ) {
      this.item.portletDetails = [];
    }
    item.portletId = null;
    await this.pdfWarmupPromise;
    this.patientConsultationSoapNotesService
      .getPdfGenerationAPI(item)
      .then((res: any) => { });
  }

  async onPreviewSelectClick(event, printModalContent?) {
    if (
      !this.item.patientId ||
      this.item.patientId === "00000000-0000-0000-0000-000000000000" ||
      !this.item.appointmentId ||
      this.item.appointmentId === "00000000-0000-0000-0000-000000000000"
    ) {
      alert("Please select a patient first");
      return;
    }

    // Auto-select vitals if nothing selected
    if (this.SelectSummaryColumns.length === 0 && this.columnData.length > 0) {
      const vitalColumn = this.columnData.find(
        (c) => c.name && c.name.toLowerCase().includes("vital"),
      );
      this.SelectSummaryColumns = vitalColumn
        ? [vitalColumn]
        : [this.columnData[0]];
    }

    // Save template without showing toast
    this.summaryportletIds = [];
    this.SelectSummaryColumns.forEach((column) => {
      this.summaryportletIds.push(column["id"]);
    });
    if (!this.summaryTemplate) {
      this.summaryTemplate = new DefaultTemplateModel();
      this.summaryTemplate.code = "Auto genereted";
      this.summaryTemplate.moduleName = "Visit Summary";
      this.summaryTemplate.isDefault = true;
      this.summaryTemplate.status = "ACTIVE";
      this.summaryTemplate.templateName =
        this.summaryReportData.soapNoteTemplateName;
      this.summaryTemplate.userId = this.userId;
      this.summaryTemplate.doctorId = this.doctor;
    }
    this.summaryTemplate.templateData = JSON.stringify(this.summaryportletIds);

    // if (this.summaryTemplate.id) {
    //   await this.sharedservice.updateTemplate(this.summaryTemplate);
    // } else {
    //   await this.sharedservice.saveTemplate(this.summaryTemplate);
    // }

    this.onsummaryselectapply();
    await new Promise((resolve) => setTimeout(resolve, 1000));

    this.item.portletsIds = JSON.stringify(this.portletIds);

    if (this.visitType == "INPATIENT" && this.serialized == true) {
      this.modalService.open(printModalContent, { size: "lg" });
    } else {
      this.isSummaryClick = true;
      this.soapNotesCommon.IsPreview = true;
      this.isPopupOpen = true;
      this.onPreviewSelect(event);
    }
  }

  aisuggetionapical(
    patientinfo,
    chiefcomplain,
    diagnosis,
    patientVitalSignRecordingAndReviewing,
    medication,
    doctorId,
    tenantId,
  ) {
    this.searchenginedata = new SearchenginedataModel();
    this.searchenginedata.patientinfo = new PatientregistrationModel();
    this.searchenginedata.patientinfo.patregi = new PatregiModel();
    this.searchenginedata.patientinfo.patientContactDetail =
      new PatientcontactdetailsModel();
    this.searchenginedata.chiefcomplain =
      new Array<SoapNoteChiefComplaintsModel>();
    this.searchenginedata.diagnosis = new Array<DiagnosisdetailModel>();
    this.searchenginedata.patientVitalSignRecordingAndReviewing =
      new PatientVitalSignRecordingAndReviewingModel();
    this.searchenginedata.medication = new Array<MedicationdetailsModel>();
    this.searchenginedata.doctorId = doctorId;
    this.searchenginedata.tenantId = tenantId;

    if (patientinfo != null)
      this.searchenginedata.patientinfo.patregi = patientinfo;
    var tempdob = moment(patientinfo.dob, "dd/MM/yyyy").utc(true);
    this.searchenginedata.patientinfo.patregi["dob"] = new Date(
      tempdob.toString(),
    );
    this.searchenginedata.patientinfo.patientContactDetail = patientinfo;
    if (chiefcomplain != null)
      this.searchenginedata.chiefcomplain = chiefcomplain;
    if (diagnosis != null) this.searchenginedata.diagnosis = diagnosis;
    for (
      var i = 0, len = this.searchenginedata.diagnosis.length;
      i < len;
      i++
    ) {
      if (this.searchenginedata.diagnosis[i]["onsetDate"] != null) {
        var test = moment(diagnosis[i].onsetDate, "DD/MM/yyyy").utc(true);
        this.searchenginedata.diagnosis[i]["onsetDate"] = moment(
          diagnosis[i].onsetDate,
          "DD/MM/yyyy",
        ).utc(true);
      } else {
        this.searchenginedata.diagnosis[i]["onsetDate"] = "0001-01-01T00:00:00";
      }
      if (this.searchenginedata.diagnosis[i]["createDate"] != null) {
        var test = moment(diagnosis[i].createDate, "DD/MM/yyyy").utc(true);
        this.searchenginedata.diagnosis[i]["createDate"] = new Date(
          test.toString(),
        );
      } else {
        this.searchenginedata.diagnosis[i]["createDate"] =
          "0001-01-01T00:00:00";
      }
      if (this.searchenginedata.diagnosis[i]["resolvedDate"] != null) {
        var test = moment(diagnosis[i].resolvedDate, "DD/MM/yyyy").utc(true);
        this.searchenginedata.diagnosis[i]["resolvedDate"] = moment(
          diagnosis[i].onsetDate,
        ).utc(true);
      } else {
        this.searchenginedata.diagnosis[i]["resolvedDate"] =
          "0001-01-01T00:00:00";
      }
    }
    if (patientVitalSignRecordingAndReviewing != null)
      this.searchenginedata.patientVitalSignRecordingAndReviewing =
        patientVitalSignRecordingAndReviewing;

    if (medication != null) {
      this.searchenginedata.medication = medication;
    }

    this.sharedservice
      .getbysearchenginedata(this.searchenginedata)
      .then((response: any) => {
        this.patientConsultationSoapNotesService.aiSugessionAllData = response;
      });
  }

  IsJsonString(str) {
    try {
      JSON.parse(str);
    } catch (e) {
      return false;
    }
    return true;
  }

  sortList(data) {
    var sortedData = data.sort((n1, n2) => {
      if (n1.srNo > n2.srNo) {
        return 1;
      }
      if (n1.srNo < n2.srNo) {
        return -1;
      }
      return 0;
    });
    return sortedData;
  }

  get sortDataAllergies() {
    return this.allerigiesReportData.sort((a, b) => {
      return <any>new Date(b.recordedDate) - <any>new Date(a.recordedDate);
    });
  }

  addNgSelect(name: any, _this: this) {
    return name;
  }

  onChange(event) {
    if (event) {
      this.templateBindName = event;
      this.openModel(this.modalContent);

      this.ChiefComplaintsJsonData = JSON.stringify(this.ChiefComplaintsData);
      this.problemJsonData = JSON.stringify(this.problemData);
      this.diagnosisJsonData = JSON.stringify(this.diagnosisReportData);
      this.analysisJsonData = JSON.stringify(this.analysisPlanData);
      this.medicationdetailsJsonData = JSON.stringify(this.medicationdetails);
      this.medicationorOrderDetails = JSON.stringify(this.medicationData);

      var DefaultTemplateForJsonData = new DefaultTemplateModel();
      DefaultTemplateForJsonData.id = "00000000-0000-0000-0000-000000000000";
      DefaultTemplateForJsonData.moduleName = "DWB";
      DefaultTemplateForJsonData.templateName = this.templateBindName;
      DefaultTemplateForJsonData.name = DefaultTemplateForJsonData.templateName;
      DefaultTemplateForJsonData.code = DefaultTemplateForJsonData.templateName;
      DefaultTemplateForJsonData.status = "ACTIVE";

      var itemListdata = new LoadTemplateModel();
      itemListdata.chiefComplain = this.ChiefComplaintsJsonData;
      itemListdata.problems = this.problemJsonData;
      itemListdata.diagnosis = this.diagnosisJsonData;
      itemListdata.analysisAndPlan = this.analysisJsonData;
      itemListdata.medicationdetails = this.medicationdetailsJsonData;
      itemListdata.OrderdetailForSaveMedication = this.medicationorOrderDetails;

      var data = this.groupByService(this.otherOrderItemDetails);
      if (data.length > 0) {
        this.otherOrderItemDetailsJsonData = JSON.stringify(data);
        itemListdata.otherOrder = this.otherOrderItemDetailsJsonData;
      }

      var toAllJson = JSON.stringify(itemListdata);
      DefaultTemplateForJsonData.templateData = toAllJson;
      var datas = this.folderGroup.filter(
        (x) => x.name.toLowerCase() === event.toLowerCase(),
      );
      if (datas.length === 0) {
        this.sharedservice.saveTemplate(DefaultTemplateForJsonData).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    }
  }
  public openModel(ModelOpen) {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "",
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { },
    );
  }

  public async getRoundNoteNoList(rountNoteNo?) {
    //var Tenantid = this.commonmethod.getTokenValue("TenantId");
    try {
      var response = await this.sharedservice.getRoundNotelist(
        "tenantId eq " + this.usertenantid,
        "*",
        false,
      );

      //this.RoundNoteTenantData = response.value.sort((a, b) => new Date(b.lastModifiedAt).getTime() - new Date(a.lastModifiedAt).getTime());

      this.RoundNoteNoData = response.value
        .filter(
          (x) =>
            x.visitNumberId === this.visitNumberId &&
            x.templateId === this.item.templateId,
        )
        .sort(
          (a, b) =>
            new Date(b.lastModifiedAt).getTime() -
            new Date(a.lastModifiedAt).getTime(),
        );

      if (
        this.RoundNoteNoData &&
        this.RoundNoteNoData?.length === 0 &&
        this.item.serialized == true
      ) {
        //this.item.isGenerateNewRoundNote = !this.item.isGenerateNewRoundNote;
        this.item.isGenerateNewRoundNote = true;
      }
      if (this.RoundNoteNoData && this.RoundNoteNoData?.length > 0) {
        this.item.isGenerateNewRoundNote = false;
      }

      if (
        this.newRoundNote &&
        this.item.serialized == true &&
        this.RoundNoteNoData
      ) {
        this.item.isGenerateNewRoundNote = true;
      }

      this.RoundNoteNoData = this.RoundNoteNoData.map((item) => {
        const date = new Date(item.lastModifiedAt);

        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = String(date.getFullYear()).slice(-2);
        const hour = date.getHours() % 12 || 12;
        const minute = String(date.getMinutes()).padStart(2, "0");
        const ampm = date.getHours() >= 12 ? "PM" : "AM";
        return {
          ...item, // Retain all other properties of the object
          displayValue:
            item.code +
            " (" +
            `${day}/${month}/${year}, ${hour}:${minute} ${ampm}` +
            ")",
        };
      });

      this.roundNoteNo =
        rountNoteNo && rountNoteNo != null && rountNoteNo != ""
          ? this.RoundNoteNoData.find((x) => x.code == rountNoteNo)?.code
          : this.RoundNoteNoData[0]?.code;
      this.roundNote =
        rountNoteNo && rountNoteNo != null && rountNoteNo != ""
          ? this.RoundNoteNoData.find((x) => x.code == rountNoteNo)
          : this.RoundNoteNoData[0];
      // if (this.RoundNoteNoData.length > 0) {
      //   //var previousRoundNote = ;
      //   this.roundNoteNo = this.RoundNoteNoData[0].code;
      // } else {
      //   this.roundNoteNo = null;  // Handle no data case
      // }

      // this.sharedservice.getRoundNote(this.usertenantid, this.visitNumberId, this.item.templateId).then((response: any) => {
      //   this.RoundNoteNoData = response.value;
      // })
    } catch (error) {
      console.log("Error For Round Note List..............", error);
    }
  }

  getSoapNoteType() {
    //var Tenantid = this.commonmethod.getTokenValue("TenantId");
    this.sharedservice
      .gettemplatetypelist("", "*", false)
      .then((response: any) => {
        this.SoapNoteTypeData = response.value;
        if (
          response.value.find((x) => x.displayName.toUpperCase() === "GENERAL")
        ) {
          this.item.soapNoteType = response.value.find(
            (x) => x.displayName.toUpperCase() === "GENERAL",
          ).id;
          // Default SoapNoteType must patch the form control too.
          this.formGroup?.get("SoapNoteType")?.patchValue(
            this.item.soapNoteType,
            { emitEvent: false },
          );
          // this.isDisableRadio = true;
        }
      });

    // this.soapnotestamplateService.fetch_Enum("SoapNoteType").then((response) => {
    //   this.SoapNoteTypeData = response;
    // });
  }

  binddata() {
    this.sharedservice
      .getTemplateData("", "id,TemplateName,ModuleName")
      .then((response: any) => {
        this.folderGroup = [];
        var getDataModuleName = response.filter((x) => x.ModuleName === "DWB");
        getDataModuleName.forEach((element) => {
          var item = new CommonDropdownModel();
          item.displayName = element.TemplateName;
          item.name = element.TemplateName;
          item.id = element.Id;
          this.folderGroup.push(item);
        });
      });
  }

  onClosePopUp(event) {
    this.modalReference.close();
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  print(data, id) {
    this.printFlag = true;
    if (id) {
      if (
        this.questionAnsCnt.find((x) => x.id == id) &&
        this.questionAnsCnt.find((x) => x.id == id).portletDetails === null &&
        this.questionAnsCnt.find((x) => x.id == id).portletDetailsIp != null
      ) {
        this.questionAnsCnt.find((x) => x.id == id).portletDetails =
          this.questionAnsCnt.find((x) => x.id == id).portletDetailsIp;
      }
      if (
        this.questionAnsCnt.find((x) => x.id == id) &&
        this.questionAnsCnt.find((x) => x.id == id).portletDetails != null
      ) {
        this.item.portletId = id;
        this.printPDF(data, "dynamic");
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      }
    } else {
      if (
        data.toLowerCase() == "histories" &&
        (this.AllHistoryData == null || this.AllHistoryData.length > 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "chief complaints" &&
        (this.ChiefComplaintsData == null ||
          this.ChiefComplaintsData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "billing" &&
        this.billingDataEdit == null
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "follow up" &&
        (this.followUpData == null || this.followUpData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "documents (soap notes / uploaded documents)" &&
        (this.documentData == null || this.documentData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "assessment and plan" &&
        (this.analysisPlanData == null || this.analysisPlanData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "review of systems" &&
        (this.reviewSystemData == null || this.reviewSystemData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "objective / physical examination" &&
        (this.subjectiveObjectiveData == null ||
          this.subjectiveObjectiveData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "other orders" &&
        (this.otherOrderItemDetails == null ||
          this.otherOrderItemDetails.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "medications" &&
        (this.medicationdetails == null || this.medicationdetails.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "lab report" &&
        (this.LabReportData == null || this.LabReportData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "problems" &&
        (this.problemData == null || this.problemData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() ==
        "diagnosis and problem list review and recording" &&
        (this.diagnosisReportData == null ||
          this.diagnosisReportData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "allergy" &&
        (this.allerigiesReportData == null ||
          this.allerigiesReportData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "vital signs review and recording" &&
        (this.vitalReportData == null || this.vitalReportData.length == 0)
      ) {
        // this.printFlag = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
      } else if (
        data.toLowerCase() == "refraction correction" &&
        (this.refractionData == null || this.refractionData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else if (
        data.toLowerCase() == "Capture" &&
        (this.captureData == null || this.captureData.length == 0)
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ValidationErrorMessage"),
        );
        // this.printFlag = false;
      } else {
        this.printPDF(data, null);
      }
    }
  }

  printPDF(data, type) {
    if (type == null || type !== "dynamic") {
      let id = this.columnData.filter(
        (x) => x.name.toLowerCase() == data.toLowerCase(),
      );
      let iddata = id[0].id;
      this.item.portletId = iddata;
    }

    var date = this.datepipe.transform(
      new Date(),
      this.commonmethod.datepipeFormat,
    );
    var disDate = date.toString().replace("/", "");
    var displayDate = disDate.toString().replace("/", "");
    SwalLoaderUtility.showLoader();
    if (
      this.item.portletDetails != null ||
      this.item.portletDetails != undefined
    ) {
      this.item.portletDetails = [];
    }
    this.pdfWarmupPromise
      .then(() =>
        this.patientConsultationSoapNotesService.getPdfGenerationAPI(this.item),
      )
      .then(
        (htmlresponse) => {
          this.contentdata = htmlresponse.bodyHtml;
          this.pdfSrc = "data:text/html;base64," + htmlresponse.pdfBase64;
          if (this.item.isSigned) {
            this.soapNotesCommon.disabledownaloadradio = false;
            this.soapNotesCommon.disableemaildradio = false;
          } else {
            this.soapNotesCommon.disabledownaloadradio = true;
            this.soapNotesCommon.disableemaildradio = true;
          }
          this.fileNameOfPdf =
            this.item.displayCode +
            "-" +
            this.item.firstName +
            "-" +
            this.item.lastName +
            "-" +
            displayDate;
          this.ToUserMail = this.item.emailId;
        },
        (rej: RejectedResponse) => {
          if (rej) {
            SwalLoaderUtility.hideLoader();
          }
        },
      )
      .then(() => {
        SwalLoaderUtility.hideLoader();
        this.printFlag = false;
      });
  }

  OnSelectTemplate(event) {
    var template = event.displayName.replace(/\s/g, "").toLowerCase();
    var dynamic = this.questionAnsCnt.find((x) => x.id === event.id);
    if (dynamic && dynamic != null) {
      template = "dy-" + event.id;
      this.header = event.displayName;
      this.OnSelectClick(this.header, template, "", "", event.id);
    } else {
      this.OnSelectClick("", template);
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalId);
  }

  private dateCache = new Set<string>(); // Track already validated dates

  isDate(value: any): boolean {
    // 1. Basic checks
    if (!value || typeof value !== "string") return false;

    // 2. Regex validation (YYYY-MM-DDTHH:mm) `
    const dateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
    if (!dateTimeRegex.test(value)) return false;

    // 3. Date  validity check
    const parsedDate = new Date(value);
    if (isNaN(parsedDate.getTime())) return false;

    // 4. Check cache to prevent duplicate API calls
    if (!this.dateCache.has(value)) {
      this.dateCache.add(value); // Add to cache first to prevent race conditions
    }

    return true;
  }

  isAnswerListEmpty(dynData): boolean {
    if (dynData && dynData.length > 0) {
      const found = dynData.filter((x) => x.rowHeader);
      if (found && found.length > 0) {
        return found.every(
          (x) =>
            x.answerList &&
            x.answerList.length > 0 &&
            x.answerList.every((x) => x == ""),
        );
      } else {
        return true;
      }
    } else {
      return true;
    }
  }

  isValidOne(i, val, portletDetails, valData): boolean {
    if (
      this.count > 0 &&
      this.id != "" &&
      (portletDetails.portletId != this.id || this.validDataCount == 1)
    ) {
      this.id = "";
      this.count = 0;
      if (this.validDataCount == 1) {
        return false;
      }
    }
    if (valData.rowHeader && valData.rowHeader.length == 1) {
      return true;
    } else {
      if (i > 0 && this.count == 0) {
        if (val[i].question == val[i - 1].question) {
          this.id = portletDetails.portletId;
          this.count = 1;
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  }

  isValidTwo(i, val, portletDetails, valData): boolean {
    if (
      this.countTwo > 0 &&
      this.idTwo != "" &&
      (portletDetails.portletId != this.id || this.validDataCount == 1)
    ) {
      this.idTwo = "";
      this.countTwo = 0;
      if (this.validDataCount == 1) {
        return false;
      }
    }
    if (valData.rowHeader && valData.rowHeader.length == 1) {
      return true;
    } else {
      if (i > 0 && this.countTwo == 0) {
        if (val[i].question == val[i - 1].question) {
          this.idTwo = portletDetails.portletId;
          this.countTwo = 1;
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  }

  isValidThree(i, val, portletDetails, valData): boolean {
    if (
      this.countThree > 0 &&
      this.idThree != "" &&
      (portletDetails.portletId != this.id || this.validDataCount == 1)
    ) {
      this.idThree = "";
      this.countThree = 0;
      if (this.validDataCount == 1) {
        return false;
      }
    }
    if (valData.rowHeader && valData.rowHeader.length == 1) {
      return true;
    } else {
      if (i > 0 && this.countThree == 0) {
        if (val[i].question == val[i - 1].question) {
          this.idThree = portletDetails.portletId;
          this.countThree = 1;
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  }

  onIPDPrintClick(event) {
    this.item.printType = event.printType;
    this.item.soapNoteTypeApi = event.soapNoteType;
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.item.roundNoteNos = event.roundNote;
    this.item.printFormat = event.event.btnText;
    this.item.selectedSections = event.selectedSections;
    this.onPreviewSelect(event);
  }

  Oncheck(event) {
    if (!this.summaryTemplate) {
      this.summaryTemplate = new DefaultTemplateModel();
      this.summaryTemplate.code = "Auto genereted";
      this.summaryTemplate.moduleName = "Visit Summary";
      this.summaryTemplate.isDefault = true;
      this.summaryTemplate.status = "ACTIVE";
      this.summaryTemplate.templateName =
        this.summaryReportData.soapNoteTemplateName;
      this.summaryTemplate.userId = this.userId;
      this.summaryTemplate.doctorId = this.doctor;
    }
    if (event.checked === true) {
      this.summaryTemplate.IsSpouse = true;
    } else {
      this.summaryTemplate.IsSpouse = false;
    }

    // Save the template to persist the IsSpouse value
    if (this.summaryTemplate.id) {
      this.sharedservice.updateTemplate(this.summaryTemplate);
    } else {
      this.sharedservice.saveTemplate(this.summaryTemplate);
    }
  }

  OpenModalPopup() {
    this.modalReference = this.modalService.open(this.roundNoteContent, {
      size: "md",
      backdrop: "static",
      keyboard: false,
    });
  }

  selectTypes(val) {
    if (val && val === "RoundNotes") {
      this.soapNoteId = "ffbcc50c-cfbe-40fe-a851-7e73675b64e7";
    } else if (val && val === "OTNotes") {
      this.soapNoteId = "f060d36d-eae8-4a72-a7a0-bef2666d7359";
    } else if (val && val === "General") {
      this.soapNoteId = "365c1d99-9547-48d9-90ba-a6e21efd1b8b";
    } else if (val && val === "New") {
      if (this.serialized === true) {
        this.isSeq();
        return;
      } else {
        this.selectNotesTemplate(this.notesTemplatelistComponent.selected);
      }
    } else if (val && val === "dischargeSummary") {
      this.noteTemp = "dischargeSummary";
      var templatesId = this.isSerialValue.find(
        (x) => x.name.replace(/\s/g, "").toLowerCase() === val.toLowerCase(),
      );
      if (templatesId) {
        this.item.templateId = templatesId.id;
        this.notesTemplatelistComponent.selected = templatesId.id;
        this.templateoldid = templatesId.id;
        this.item.soapNoteType = templatesId.soapNoteType;
      }
      this.modalReference.close();
      this.selectNotesTemplate(this.item.templateId);
      this.onSoapNoteTypeSelection(templatesId.soapNoteType);
    }
    if (
      (val && val === "RoundNotes") ||
      val === "OTNotes" ||
      val === "General"
    ) {
      this.soapnotestamplateService
        .getSoapNoteByPatient(this.pid, this.soapNoteId)
        .then((res) => {
          var data = res;
          this.notesNo = [];
          if (res && res.length === 0) {
            this.formValidationService.showFailerToast(
              "There is no records of this patient for " + val,
            );
          } else {
            res.forEach((element) => {
              var date = this.datepipe.transform(
                new Date(Date.parse(element.soapNotesDate)),
                this.common.datepipeFormat,
              );
              var time = this.formatTime(element.soapNotesTime);
              this.roundNoteNos =
                element.code + "( " + date + " " + time + " )";
              this.notesNo.push(this.roundNoteNos);
            });
            if (this.notesNo.length > 0) {
              this.OpenNoteNoModalPopup();
            }
          }
        });
    } else {
      this.modalReference.close();
    }
  }

  OpenNoteNoModalPopup() {
    this.modal = this.modalService.open(this.noteNoContent, {
      size: "lg",
      backdrop: "static",
      keyboard: false,
    });
  }

  // Function to format the time
  formatTime(timeString: string): string {
    // Split the time string into hours, minutes, and seconds
    const [hours, minutes] = timeString.split(":");

    // Convert hours to a number
    const hoursNum = +hours;

    // Determine AM/PM
    const period = hoursNum < 12 ? "AM" : "PM";

    // Convert to 12-hour format
    const formattedHours = hoursNum % 12 || 12; // Convert 0 to 12

    // Return the formatted time
    return `${formattedHours}:${minutes} ${period}`;
  }

  OnCloseEvent() {
    this.modal.close();
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.formGroup.markAsUntouched();
  }

  onSelectNo(val) {
    var no = val.split("(");
    this.onRoundNoteNumberchangeData(no[0]);
  }
}


