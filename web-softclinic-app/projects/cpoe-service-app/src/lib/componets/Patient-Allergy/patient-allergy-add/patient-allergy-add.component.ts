import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  MatTextboxComponent,
  TableComponent,
  FormValidationService,
  MaskDateInputComponent,
  CommonMethod,
  MatSelectComponent,
  Filter,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";
import { PatientAllergyModel } from "../../../models/patient-allergy-model";
import { AllergenmasterModel } from "../../../models/allergenmaster-model";
import { AllergenService } from "../../../services/allergen-service";
import { AllegrycategoryServices } from "../../../services/allergycategory-service";
import { DurationmasterService } from "../../../services/durationmaster-service";
import { PatientAllergyService } from "../../../services/patient-allergy-service";
import { ReactionmasterService } from "../../../services/reactionmaster-service";
import { SeverityService } from "../../../services/severity.service";
import { SharedService } from "../../../services/shared.service";
import momentImported from "moment";
import { DomSanitizer } from "@angular/platform-browser";
import { PatientAllergyDetailsComponent } from "../patient-allergy-details.component";
import { PatientVitalSignRecordingAndReviewingService } from "../../../services/patient-vital-sign-recording-and-reviewing-service";
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";

const moment = momentImported;
@Component({
  selector: "cpoe-patient-allergy-add",
  templateUrl: "./patient-allergy-add.component.html",
  styleUrls: ["./patient-allergy-add.component.scss"],
  animations: [
    trigger("animationOption1", [
      state(
        "close",
        style({
          visibility: "hidden",
          opacity: "0",
          height: "0px",
          transition: "opacity 1s linear",
        })
      ),
      state(
        "open",
        style({
          visibility: "visible",
          opacity: "1",
          height: "auto",
          transition: "opacity 1s linear",
        })
      ),
      transition("close <=> open", animate(1000)),
    ]),
  ],
})
export class PatientAllergyAddComponent implements OnInit, OnChanges {
  moreField: string = "ProblemDetail.Details";
  isOpen: boolean;
  itemDurationRequried: boolean = false;
  @ViewChild("allergyCategorylist", { static: true })
  public allergyCategorylistComponent: MatSelectComponent;

  @ViewChild("severitylist", { static: true })
  public severitylistComponent: MatSelectComponent;
  @ViewChild("contentReaction", { static: true }) contentReaction: ElementRef;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("dateControldob", { static: false })
  dateControldob: MaskDateInputComponent;
  @ViewChild("OnsetDateControl", { static: false })
  OnsetDateControl: MaskDateInputComponent;
  @ViewChild("resolvedDateDateControl", { static: false })
  resolvedDateDateControl: MaskDateInputComponent;
  @ViewChild("ModifiyBYDateControl", { static: false })
  ModifiyBYDateControl: MaskDateInputComponent;
  @ViewChild("RecorderBYDateControl", { static: false })
  RecorderBYDateControl: MaskDateInputComponent;
  @ViewChild("TextBoxNumberControl", { static: false })
  TextBoxNumberControl: MatTextboxComponent;

  @ViewChild("AllergyTableComponent", { static: true })
  public AllergyTableComponent: PatientAllergyDetailsComponent;

  @ViewChild("recoredbyDDL", { static: true })
  public recoredbyDDL: MatSelectComponent;
  public duplicateAllergenExist = 0;

  @Input() latestItemList: any;
  @Input() patientFormGroup: FormGroup;
  @Input() patientIdTemp: string;
  @Input() patientVisitTypeIdTemp: string;
  @Input() patientVisitNumberIdTemp: string;
  @Input() patientAppointmentIdTemp: string;
  @Input() patientDoctorIdTemp: string;
  @Input() itemEditData: PatientAllergyModel;
  @Input() allergenmasterModel: AllergenmasterModel = new AllergenmasterModel();
  @Output() ClearBasedOnCrNumber = new EventEmitter<any>();
  @Output() onAllergyEdit = new EventEmitter<any>();
  @Output() onAllergyView = new EventEmitter<any>();
  @Output() onNewRowAllergyAdd = new EventEmitter<any>();
  @Output() onCloseClick = new EventEmitter<any>();

  filter = new Filter();

  public item: PatientAllergyModel = new PatientAllergyModel();
  text: string = "CPOE";
  public patientInfoDisabled: boolean = false;
  disabled = false;
  pendingForResponse = false;
  allergyCategorylist: CommonDropdownModel[];
  terminologylist: CommonDropdownModel[];
  // severitylist: CommonDropdownModel[];
  recoredbylist: CommonDropdownModel[];
  modifiedBylist: CommonDropdownModel[];
  modifiedBylistTemp: CommonDropdownModel[];
  onsetdatetypelist: CommonDropdownModel[];
  informationSourcelist: CommonDropdownModel[];
  reactionDataList: CommonDropdownModel[];
  AllergyDataList: CommonDropdownModel[];
  onsetDateTypeData: CommonDropdownModel[];
  allergenDataList: any;
  DiagnosisStatus: CommonDropdownModel[];
  durationData: CommonDropdownModel[];
  onSetTypeDDL: CommonDropdownModel[];
  allergiestypes = [];
  selectedReactionName: string;
  selectedAllergenName: string;
  fetchedReactionName: string;
  fetchedAllergenName: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  allergenSearchFailed = false;
  allergenAlreadyExist = false;
  modalReference: NgbModalRef;
  closeResult: string;
  currentDate: Date;
  yearBool: number = 0;
  resoveDateReuired = false;
  onsetDateReuired = false;
  setAtDurationRequied = false;
  public ageyear: number;
  public agemonth: number;
  public ageday: number;
  public bthDate: Date;
  public curDate: Date;
  atData: CommonDropdownModel;
  modifiedTime: CommonDropdownModel;
  isDisabled: boolean = true;
  saveAndCloseFlag: boolean = false;
  recordlist: CommonDropdownModel[];
  isColse = false;
  isSaveNext = false;
  invalidRecordedByName: boolean = false;
  formGroup = new FormGroup({
    // Code: new FormControl("", Validators.required),
    AllergyCategory: new FormControl(null),
    // Status: new FormControl(null),
    // Name: new FormControl("", Validators.required),
    // Name: new FormControl("", Validators.required),
    // Terminology: new FormControl(),
    // TerminologyCode: new FormControl(),
    Severity: new FormControl(null),
    OnSetDateType: new FormControl(null),
    Recoredby: new FormControl(null),
    ModifiedBy: new FormControl(null),
    informationSource: new FormControl(null),
    CommentorRemarks: new FormControl(null),
    Reaction: new FormControl(null),
    Allergen: new FormControl(null),
    addedReactions: new FormControl(null),
    DiagnosisStatus: new FormControl(null),
    Duration: new FormControl(),
    RecorededByDateTime: new FormControl(null),
    ModifiedDateTime: new FormControl(null),
    ResolvedDate: new FormControl(null),
    AgeYear: new FormControl(null),
    AgeMonth: new FormControl(null),
    AgeDay: new FormControl(null),
    onsetdate: new FormControl(null),
    modifiedTime: new FormControl(null),
    OnSet: new FormControl(null),
    RecorededByTime: new FormControl(null),
    ModifiedTime: new FormControl(null),
    OnDateType: new FormControl(null),
    freetext: new FormControl(null),
  });

  private syncDiagnosisStatusControl() {
    this.formGroup.controls["DiagnosisStatus"].setValue(
      this.item?.diagnosisStatus ?? null,
      { emitEvent: false }
    );
  }
  submitted = false;
  module: string = "PATIENTALLERGYMASTER";
  @Input() reactions: PatientAllergyModel = new PatientAllergyModel();
  fGroup: any;
  OrderDetailDisabled: boolean;
  appointmentListDataByPatient: any;
  consultingdoctorData: any;
  showContent: boolean = false;
  invoiceByDisplay: any;
  userName: string;
  userId: string;
  primaryConsultantData: CommonDropdownModel[] = [];
  employeeId: string;
  disableAll: boolean = false;
  allergiesDataAll: CommonDropdownModel[] = [];
  AllergyDataListEdit: CommonDropdownModel[] = [];
  isViewEnable: boolean = false;

  constructor(
    public common: CommonMethod,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    private patientAllergyService: PatientAllergyService,
    public severityService: SeverityService,
    public allegrycategoryServices: AllegrycategoryServices,
    private sharedService: SharedService,
    public modalService: NgbModal,
    public reactionService: ReactionmasterService,
    public allergenService: AllergenService,
    public durationmasterService: DurationmasterService,
    private formValidationService: FormValidationService,
    private router: Router,
    public commonmethod: CommonMethod,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }
  ngOnChanges(changes: SimpleChanges): void {
    console.log("latestItemList : " + this.latestItemList);
    this.AllergyTableComponent.finalList = this.latestItemList;
  }
  get ReactionFormGroup() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if (value === null) {
          this.isViewEnable = false;
        } else {
          this.isViewEnable = value;
        }
      }
    );
    this.formGroup.controls["OnSet"].disable();
    this.formGroup.controls["Duration"].disable();
    this.formGroup.controls["onsetdate"].disable();
    this.formGroup.controls["ResolvedDate"].disable();
    this.formGroup.updateValueAndValidity();

    this.item.recoredby = this.commonmethod.getTokenValue("employeeId");
    this.item.modifiedBy = this.commonmethod.getTokenValue("employeeId");

    this.modelAssign();
    this.getSeveritys();
    this.getInformationSource();
    this.getAllegrycategorys();
    this.getOnSetDateType();
    this.getdiagnosisStatus();
    this.getDurationMasters();
    this.getNurseDoctorData();
    this.selectionDoctor();
    this.formGroup.controls["AgeMonth"].disable();
    this.formGroup.controls["AgeDay"].disable();
    this.formGroup.updateValueAndValidity();
    this.reactionService
      .fetchOdata("", "name,displayName,id")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.name = element.name;
        });
        this.reactionDataList = response.value;
      });
    this.allergenService
      .fetchOdata("", "name,displayName,id,allergyCategory")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.name = element.name;
        });
        this.allergenDataList = response.value;
      });
    this.bindData();
    this.item.noKnowAllergies =
      this.patientVitalSignRecordingAndReviewingService.noKnowAllergies;
    this.isDisabled =
      this.patientVitalSignRecordingAndReviewingService.isDisabled;
    this.showContent =
      this.patientVitalSignRecordingAndReviewingService.showContent;

    this.patientAllergyService.fetch_Enum("OnsetType").then((response) => {
      this.onSetTypeDDL = response;
    });
  }
  public bindData() {
    if (this.item.id) {
      //// this.selectedReactionName = this.item.reactionsName
      //// this.selectedAllergenName = this.item.allergenName
      this.syncDiagnosisStatusControl();
    } else {
      //this.item.onsetdate = "";
      this.item.resolvedDate = "";

      if (this.item.recorededByDateTime) {
      } else {
        this.item.recorededByDateTime = moment();
      }

      if (this.item.modifiedDateTime) {
      } else {
        this.item.modifiedDateTime = moment();
      }

      this.item.diagnosisStatus = "ACTIVE";
      this.syncDiagnosisStatusControl();

      if (this.item.recorededByTime) {
      } else {
        var _recorededByTime = new Date();
        this.item.recorededByTime =
          (_recorededByTime.getHours() < 10
            ? "0" + _recorededByTime.getHours()
            : _recorededByTime.getHours()) +
          ":" +
          (_recorededByTime.getMinutes() < 10
            ? "0" + _recorededByTime.getMinutes()
            : _recorededByTime.getMinutes());
      }

      if (this.item.modifiedTime) {
      } else {
        var _modifiedTime = new Date();
        this.item.modifiedTime =
          (_modifiedTime.getHours() < 10
            ? "0" + _modifiedTime.getHours()
            : _modifiedTime.getHours()) +
          ":" +
          (_modifiedTime.getMinutes() < 10
            ? "0" + _modifiedTime.getMinutes()
            : _modifiedTime.getMinutes());
      }
      this.item.status = "ACTIVE";
      // var tempRecoredby = {
      //   id: '00000000-0000-0000-0000-000000000000',
      //   name: this.invoiceByDisplay,
      //   displayName: this.invoiceByDisplay
      // }
      this.userName = this.commonmethod.getTokenValue("idp");
      this.userId = this.commonmethod.getTokenValue("UserId");
      // this.recoredbylist = this.recordlist;
      this.recoredbyDDL.selected = this.userId;
    }
  }
  selectionDoctor() {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.recoredbylist = response;
      // this.item.recoredby = this.recoredbylist[0].id;
      if (this.recoredbylist) {
        this.employeeId = this.commonmethod.getTokenValue("employeeId");
        if (
          this.employeeId != "00000000-0000-0000-0000-000000000000" &&
          this.employeeId
        ) {
          this.item.recoredby = this.employeeId;
          // this.recoredbylist.push(this.employeeId);
        }
      }
    });
  }
  onBackClick() {
    this.backToList(true);
  }
  public backToList(isClosed?: boolean, isSaveNext?: boolean) {
    if (isClosed) {
      this.onCloseClick.emit();
    } else if (isSaveNext) {
      this.onCloseClick.emit({ portletName: "allergy", saveAndNext: true });
    }

    this.formGroup.enable();
    this.formGroup.updateValueAndValidity();
    this.disableAll = false;
    this.item.id = undefined;
    // this.item.noKnowAllergies = true
    this.item.allergyCategory = "00000000-0000-0000-0000-000000000000";
    this.item.allergyCategoryName = "";
    this.item.allergen = "00000000-0000-0000-0000-000000000000";
    this.item.allergenName = "";
    this.item.reactions = "00000000-0000-0000-0000-000000000000";
    this.item.reactionsName = "";
    this.item.addedReactions = "";
    this.item.severity = "00000000-0000-0000-0000-000000000000";
    this.item.severityName = "";
    this.item.onSetDateType = "";
    this.item.onSetDateTypeName = "";
    this.item.onSet = 0;
    this.item.duration = "";
    this.item.diagnosisStatus = "ACTIVE";
    this.syncDiagnosisStatusControl();
    this.item.informationSource = undefined;
    this.item.informationSourceName = "";
    this.item.onsetdate = "";
    this.item.recorededByDateTime = moment();
    this.item.resolvedDate = "";
    this.item.modifiedDateTime = moment();
    this.item.recoredbyName = "";
    this.item.commentorRemarks = "";
    this.item.recoredby = "00000000-0000-0000-0000-000000000000";
    this.item.modifiedBy = "00000000-0000-0000-0000-000000000000";
    this.item.modifiedByName = "";
    this.item.modifiedTime = "";
    this.selectedReactionName = "";
    this.selectedAllergenName = "";
    var _recorededByTime = new Date();
    this.item.recorededByTime =
      (_recorededByTime.getHours() < 10
        ? "0" + _recorededByTime.getHours()
        : _recorededByTime.getHours()) +
      ":" +
      (_recorededByTime.getMinutes() < 10
        ? "0" + _recorededByTime.getMinutes()
        : _recorededByTime.getMinutes());
    var _modifiedTime = new Date();
    this.item.modifiedTime =
      (_modifiedTime.getHours() < 10
        ? "0" + _modifiedTime.getHours()
        : _modifiedTime.getHours()) +
      ":" +
      (_modifiedTime.getMinutes() < 10
        ? "0" + _modifiedTime.getMinutes()
        : _modifiedTime.getMinutes());
  }
  selectChange(id) {
    this.item.allergyCategory = id;
  }
  onSeveritySelection(id) {
    this.item.severity = id;
  }
  onSetDateTypeSelection(event) {
    this.item.onSetDateType = event;
    if (event == "EXACT") {
      this.onsetDateReuired = true;
      this.setAtDurationRequied = false;
      this.item.at = null;
      this.TextBoxNumberControl.setValue(this.item.at);
      this.item.duration = "";
      this.formGroup.controls["OnSet"].disable();
      this.formGroup.controls["Duration"].disable();
      this.formGroup.controls["onsetdate"].enable();
      this.formGroup.updateValueAndValidity();
    } else {
      this.onsetDateReuired = false;
      this.setAtDurationRequied = true;
      this.item.onsetdate = "";
      this.OnsetDateControl.dateValue = "";

      if (event == undefined || event == "" || event == null) {
        this.formGroup.controls["OnSet"].disable();
        this.formGroup.controls["Duration"].disable();
      } else {
        this.formGroup.controls["OnSet"].enable();
        this.formGroup.controls["Duration"].enable();
      }

      this.formGroup.controls["onsetdate"].disable();
      this.formGroup.updateValueAndValidity();
    }
  }
  onSetTypeSelection(event) {
    this.item.onSetType = event;
  }
  RecoredbySelection(event: any) {
    if (event) {
      this.item.recoredby = event;
      this.invalidRecordedByName = false;
    } else {
      this.invalidRecordedByName = true;
    }
  }
  modifiedBySelection(event: any) {
    this.item.modifiedBy = event;
  }
  informationSourceSelection(id) {
    this.item.informationSource = id;
  }

  async onnoKnowAllergies(event, item) {
    if (event) {
      if ((event.target as HTMLInputElement).checked) {
        this.item.noKnowAllergies = true;
      } else {
        this.item.noKnowAllergies = false;
      }
    } else {
      this.item.noKnowAllergies = item;
    }

    if (
      this.AllergyTableComponent.tableComponent.dataSource.data.length == 1 &&
      this.AllergyTableComponent.tableComponent.dataSource.data[0]
        .noKnowAllergies == true
    ) {
      this.getEditData(
        this.AllergyTableComponent.tableComponent.dataSource.data[0]
      );
    }

    if (item == false) {
      this.showContent = true;
      //this.item.noKnowAllergies = true;
      this.isDisabled = true;
      this.selectionDoctor();
      return;
    }
    if (item == true) {
      this.showContent = false;
      //this.item.noKnowAllergies = false;
      this.isDisabled = false;
      this.selectionDoctor();
      return;
    }

    if (this.item.noKnowAllergies == true && this.showContent) {
      this.showContent = false;
      this.selectionDoctor();
    } else {
      this.showContent = true;
      this.selectionDoctor();
    }
  }
  diagnosisStatusSelection(id) {
    this.item.diagnosisStatus = id;
    this.syncDiagnosisStatusControl();
    if (id == "RESOLVED") {
      this.resoveDateReuired = true;
      this.isOpen = true;
      this.formGroup.controls["ResolvedDate"].enable();
      this.formGroup.updateValueAndValidity();
    } else {
      this.isOpen = false;
      this.resoveDateReuired = false;
      this.formGroup.controls["ResolvedDate"].disable();
      this.formGroup.updateValueAndValidity();
    }
  }
  onduration(event: any) {
    this.item.duration = event;
  }
  // saveAndClose() {
  //   this.saveAndCloseFlag = true;
  //   this.saveAndAdd();
  // }
  // saveAndAdd() {
  //   this.item = this.item;
  //   this.item.visitNumberId = this.patientVisitNumberIdTemp;
  //   this.item.visitTypeId = this.patientVisitTypeIdTemp;
  //   this.bindData();
  async save(event: any, isColse?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute("disabled", "true");
    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);

    this.submitted = true;
    this.isColse = isColse;

    this.isSaveNext = isSaveNext;
    //  this.item = this.item;
    this.item.visitNumberId = this.latestItemList.visitNumberId;
    this.item.appointmentId = this.latestItemList.appointmentId;
    this.item.visitTypeId = this.latestItemList.visitTypeId;
    this.item.doctorId = this.latestItemList.doctorId;
    this.item.facilityId = this.latestItemList.facilityId;
    this.bindData();
    if (this.item.freeText == undefined) {
      this.item.freeText = false;
    }
    if (!this.item.noKnowAllergies) {
      if (this.item.freeText == true) {
        this.allergenmasterModel.allergyCategory = this.item.allergyCategory;
        this.allergenmasterModel.terminology = "";
        this.allergenmasterModel.terminologyCode = "";
        this.allergenmasterModel.terminologyName = "";
        this.allergenmasterModel.freeText = true;
        this.allergenmasterModel.name = this.selectedAllergenName;
        this.allergenmasterModel.status = "ACTIVE";
        this.allergenmasterModel.code = "Auto generated";
        this.allergenService.create(this.allergenmasterModel).then((data) => {
          console.log("allergenService data : " + data);
          this.item.allergen = data["id"];
          // this.validateAfterResponse();
        });
      } else {
        var allergen = this.allergenDataList.find(
          (x) => x.id == this.item.allergen
        ).displayName;

        if (!allergen) {
          const matchingControl = this.formGroup.controls["Allergen"];
          matchingControl.setErrors({ mustMatch: true });
          this.formGroup.updateValueAndValidity();
        } else {
          this.item.allergyCategory = allergen["allergyCategory"];
          this.formGroup.controls["Allergen"].setErrors(null);
          this.formGroup.updateValueAndValidity();
        }

        var reaction = this.reactionDataList.find(
          (x) =>
            x.id == this.item.reactions && x.name == this.selectedReactionName
        );
        if (!reaction) {
          const matchingControl = this.formGroup.controls["Reaction"];
          matchingControl.setErrors({ mustMatch: true });
          this.formGroup.updateValueAndValidity();
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else {
          this.item.reactionsName = reaction["Reaction"];
          this.formGroup.controls["Reaction"].setErrors(null);
          this.formGroup.updateValueAndValidity();
        }
        this.formGroup.updateValueAndValidity();
        this.formGroup.markAllAsTouched();
      }
    }
    //else {
    // this.item = new PatientAllergyModel();
    // this.item.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    // this.item.visitNumberId = this.patientVisitNumberIdTemp;
    // this.item.appointmentId = this.patientAppointmentIdTemp;
    // this.item.visitTypeId = this.patientVisitTypeIdTemp;
    // this.item.recorededByDateTime = moment();
    // this.item.modifiedDateTime = "";
    //  this.item.noKnowAllergies = false;
    // }

    if (this.item.freeText == true) {
      if (
        this.selectedAllergenName == "" &&
        this.allergenmasterModel.name == ""
      ) {
        this.formGroup.controls["Allergen"].setErrors({ required: true });
      } else {
        // this.item.allergyCategory = allergen["allergyCategory"]
        this.formGroup.controls["Allergen"].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
    } else {
      this.formGroup.controls["Allergen"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();

    if (this.item.noKnowAllergies == true) {
      var chekc = await this.getTable();
      if (chekc) {
        this.onCloseClick.emit();
        (button as HTMLElement).removeAttribute("disabled");
        return;
      } else {
        this.validateAfterResponse();
      }
    } else {
      this.validateAfterResponse();
    }
  }

  validateAfterResponse() {
    if (!this.item.noKnowAllergies) {
      var reaction = this.reactionDataList.find(
        (x) =>
          x.id == this.item.reactions && x.name == this.selectedReactionName
      );
      if (!reaction) {
        const matchingControl = this.formGroup.controls["Reaction"];
        matchingControl.setErrors({ mustMatch: true });
        this.formGroup.updateValueAndValidity();
        return;
      } else {
        this.item.reactionsName = reaction["Reaction"];
        this.formGroup.controls["Reaction"].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
    } else {
      this.formGroup.controls["Reaction"].setErrors(null);
      this.formGroup.updateValueAndValidity();
    }
    this.formGroup.updateValueAndValidity();
    this.formGroup.markAllAsTouched();

    if (
      (this.item.onSet == undefined || this.item.onSet == 0) &&
      this.formGroup.controls["OnSetDateType"].value == "APPROXIMATE"
    ) {
      this.setAtDurationRequied = true;
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "PatientAllergyMaster.InvalidDuration"
        )
      );
      return;
    } else {
      this.setAtDurationRequied = false;
    }

    if (this.invalidRecordedByName) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "PatientAllergyMaster.RequiredRecorded"
        )
      );
      return;
    }
    if (this.formGroup.invalid) {
      return;
    }
    this.item.patientId =
      this.patientVitalSignRecordingAndReviewingService.patientId;
    if (
      this.item.patientId == null ||
      this.item.patientId == "" ||
      this.item.patientId == undefined
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MsgForSelectPatient")
      );
      return;
    }
    if (this.item.id) {
      this.patientAllergyService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onNewRowAllergyAdd.emit(this.item);
          this.backToList(this.isColse, this.isSaveNext);
          this.formGroup.markAsUntouched();
          // this.formGroup.reset();
          this.formGroup.controls["Reaction"].clearValidators();
          this.formGroup.controls["Allergen"].clearValidators();
          this.formGroup.updateValueAndValidity();
          this.item = new PatientAllergyModel();
          // this.item.noKnowAllergies = true;
          this.AllergyTableComponent.tableComponent.refresh();

          if (this.isColse) {
            // this.saveAndCloseFlag = false;
            this.onCloseClick.emit();
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.patientAllergyService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.AllergyTableComponent.tableComponent.refresh();
          this.isDisabled = true;
          //   this.showContent = false;
          this.onNewRowAllergyAdd.emit(this.item);
          this.item = new PatientAllergyModel();
          // this.item.noKnowAllergies = true;
          this.backToList(this.isColse, this.isSaveNext);
          this.formGroup.markAsUntouched();
          // this.formGroup.reset();
          this.formGroup.controls["Reaction"].clearValidators();
          this.formGroup.controls["Allergen"].clearValidators();
          this.formGroup.updateValueAndValidity();

          if (this.isColse) {
            // this.saveAndCloseFlag = false;
            this.onCloseClick.emit();
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "onsetdate") {
      this.item.onsetdate = datevalue;
      //this.validtill();
    } else if (fieldName === "Onset") {
      this.item.onsetdate = datevalue;
      this.calculateage();
    } else if (fieldName === "recorededByDateTime") {
      this.item.recorededByDateTime = datevalue;
      // this.calculateage();
    } else if (fieldName === "recorededByTime") {
      this.item.recorededByTime = datevalue;
      // this.calculateage();
    } else if (fieldName === "modifiedDateTime") {
      this.item.modifiedDateTime = datevalue;
      // this.calculateage();
    } else if (fieldName === "modifiedTime") {
      this.item.modifiedTime = datevalue;
      // this.calculateage();
    } else if (fieldName === "ResolvedDate") {
      this.item.resolvedDate = datevalue;
      // this.calculateage();
    }
  }
  calculateage() {
    if (this.item.onsetdate) {
      let onsetdate = new Date(this.item.onsetdate);
      let currentDate = new Date();
      this.bthDate = new Date(
        onsetdate.getFullYear(),
        onsetdate.getMonth(),
        onsetdate.getDate()
      );
      this.curDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      );
      if (this.yearBool != 1) {
        var dobDate = this.commonmethod.CalculateAge(this.item.onsetdate);
        this.ageyear = dobDate[0]; //for Years
        this.agemonth = dobDate[1]; //For Month
        this.ageday = dobDate[2]; //For Day
      } else {
        this.agemonth = 0;
        this.ageday = 0;
        this.yearBool = 0;
      }

      if (isNaN(this.agemonth)) {
        this.agemonth = 0;
      }
      if (isNaN(this.ageday)) {
        this.ageday = 0;
      }
      if (isNaN(this.ageyear)) {
        this.ageyear = 0;
      }
    }
  }

  findLeapYear(fromdate: number, todate: number): number {
    let totalleapyear = 0;
    for (let index = fromdate; index <= todate; index++) {
      if (index % 4 == 0) {
        totalleapyear = totalleapyear + 1;
      }
    }
    return totalleapyear;
  }
  setdob(param, prmdate) {
    var date = new Date(
      new Date().setFullYear(new Date().getFullYear() - this.ageyear)
    );
    this.item.onsetdate = new Date(date.getFullYear(), 0, 1);
    this.OnsetDateControl.dateValue = moment(this.item.onsetdate).format(
      this.commonmethod.momentDateFormat
    );
    param.value = 0;
    prmdate.value = 0;
    this.agemonth = 0;
    this.ageday = 0;
    this.yearBool = 1;
    this.formGroup.controls["dob"].setValidators(null);
    this.formGroup.controls["dob"].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }
  public clearall() {
    this.dateControldob.dateValue = moment().format(
      this.commonmethod.momentDateFormat
    );
    var dobDate = this.commonmethod.CalculateAge(new Date());
    this.ageyear = dobDate[0]; //for Years
    this.agemonth = dobDate[1]; //For Month
    this.ageday = dobDate[2];
    this.ClearBasedOnCrNumber.emit(null);
  }
  modelAssign() {
    if (this.item == undefined) {
      this.item = new PatientAllergyModel();
      this.item.createdAt = new Date();
      this.item.displaycreatedAt = this.datepipe.transform(
        new Date(),
        this.commonmethod.dateTimepipeFormat
      );
    }
  }
  openfunction() {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  CallBackPatientInfo(event) {
    this.item = event;
  }
  onReactionchange(event: any) {
    this.item.reactions = event.item.id;
    this.selectedReactionName = event.item.name;
    this.item.reactionsName = event.item.name;
  }

  onReactionBlur(event: any) {
    //  this.item.reactions = event.target.value;
    this.selectedReactionName = event.target.value;
  }
  onAllergenchange(event: any) {
    this.checkAllergenAlreadyExist(event);
    // if(this.allergenAlreadyExist) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("PatientAllergyMaster.AlreadyExist")
    //   );
    //   return
    // } else {
    // }
    this.item.allergen = event.item.id;
    this.selectedAllergenName = event.item.name;
    this.item.allergyCategory = event.item.allergyCategory;
  }
  public onFreeTextChange(arg) {
    this.item.freeText = !arg.freeText;
    if (this.item.freeText) {
      this.item.allergen = "00000000-0000-0000-0000-000000000000";
      this.selectedAllergenName = "";
      this.item.allergyCategory = "00000000-0000-0000-0000-000000000000";
    }
  }
  onAllergenBlur(event: any) {
    this.checkAllergenAlreadyExist(event);
    // if(this.allergenAlreadyExist) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("PatientAllergyMaster.AlreadyExist")
    //   );
    //   return
    // } else {
    // }
    this.selectedAllergenName = event.target.value;
    this.item.name = this.selectedAllergenName;
  }
  checkAllergenAlreadyExist(event) {
    let count = 0;
    let tempName;
    if (event.target) {
      tempName = event.target.value;
    } else {
      tempName = event.item.name;
    }
    this.AllergyTableComponent.tableComponent.dataSource.data.forEach(
      (element) => {
        if (
          tempName.toLowerCase() == element.allergenName.toLowerCase() &&
          count < 2 &&
          this.AllergyTableComponent.tableComponent.dataSource.data.length > 0
        ) {
          count++;
          return;
        }
      }
    );
    if (count > 0) {
      this.allergenAlreadyExist = true;
    } else {
      this.allergenAlreadyExist = false;
    }
  }
  public openReaction() {
    this.modalReference = this.modalService.open(this.contentReaction, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }
  public openAllergen(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }
  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }
  formatterAllergen(value: any) {
    if (value.name) return value.name;
    return value;
  }
  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
            this.BindMasterData(term).then(() => {
              resolve(this.reactionDataList);
              return this.reactionDataList;
            });
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.reactionService.getReactionfilter(term)]).then(
        function (response) {
          current.reactionDataList = response[0];
          resolve();
        }
      );
    });
  }

  searchAllergen = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
            this.BindAllergyMasterData(term).then(() => {
              resolve(this.AllergyDataList);
              return this.AllergyDataList;
            });
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindAllergyMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getAllergenData(term)]).then(
        function (response) {
          current.AllergyDataList = response[0];
          resolve();
        }
      );
    });
  }

  onReactionSelect(event: any) {
    this.item.reactions = event.id;
    this.selectedReactionName = event.displayName;
    this.modalReference.close();
  }
  onAllergenSelect(event: any) {
    this.item.allergen = event.id;
    this.selectedAllergenName = event.displayName;
    this.modalReference.close();
    this.searchAllergen(event.displayName);
  }
  onCancel() {
    this.modalReference.close();
  }
  getInformationSource() {
    // this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
    //   this.ApplicableGenderData = response;
    // });
    this.patientAllergyService
      .fetch_Enum("DiagnosisOrProblemClassification")
      .then((response) => {
        this.informationSourcelist = response;
      });
  }
  getSeveritys() {
    this.severityService.fetchOdata("", "").then((response: any) => {
      // this.severitylist = response.value;
      this.severitylistComponent.setDataSource(response.value);
    });
  }
  getDurationMasters() {
    this.sharedService
      .getDurationUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        this.durationData = response.value;
      });
  }
  getAllegrycategorys() {
    this.allegrycategoryServices.fetchOdata("", "").then((response: any) => {
      this.allergyCategorylist = response.value;
      //// this.allergyCategorylistComponent.setDataSource(response.value);
    });
  }
  getdiagnosisStatus() {
    this.patientAllergyService
      .fetch_Enum("DiagnosisOrProblemStatus")
      .then((response) => {
        this.DiagnosisStatus = response;
      });
  }
  getOnSetDateType() {
    this.patientAllergyService.fetch_Enum("OnsetDateType").then((response) => {
      this.onsetDateTypeData = response;
    });
  }

  getNurseDoctorData() {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.modifiedBylistTemp = response;
    });
    this.sharedService.getNurseList().then((response: any) => {
      if (this.modifiedBylistTemp) {
        this.modifiedBylist = this.modifiedBylistTemp.concat(response);
        this.recoredbylist = this.modifiedBylistTemp.concat(response);
      }
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "onSet") {
      if (
        this.item[field.text].length > 0 &&
        this.item[field.text].value != 0
      ) {
        this.itemDurationRequried = true;
      } else {
        this.itemDurationRequried = false;
      }
    }
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }
  changeState(): void {
    this.isOpen = !this.isOpen;
    this.moreField === "ProblemDetail.Details"
      ? (this.moreField = "ProblemDetail.Hide")
      : (this.moreField = "ProblemDetail.Details");
  }
  getEditData(row) {
    this.formGroup.enable();
    this.formGroup.updateValueAndValidity();
    this.disableAll = false;
    this.item = row;
    this.syncDiagnosisStatusControl();
    if (row.onSetDateType == "EXACT") {
      this.onsetDateReuired = true;
      this.setAtDurationRequied = false;
      this.item.at = null;
      this.TextBoxNumberControl.setValue(this.item.at);
      this.item.duration = "";
      this.formGroup.controls["OnSet"].disable();
      this.formGroup.controls["Duration"].disable();
      this.formGroup.controls["onsetdate"].enable();
      this.formGroup.updateValueAndValidity();
    } else {
      if (this.item.noKnowAllergies == true) {
        this.item.onSet = 0;
      }
      this.onsetDateReuired = false;
      this.setAtDurationRequied = true;
      this.item.onsetdate = "";
      this.OnsetDateControl.dateValue = "";

      if (row.onSetDateType == "") {
        this.formGroup.controls["OnSet"].disable();
        this.formGroup.controls["Duration"].disable();
      } else {
        this.formGroup.controls["OnSet"].enable();
        this.formGroup.controls["Duration"].enable();
      }

      this.formGroup.controls["onsetdate"].disable();
      this.formGroup.updateValueAndValidity();
    }
    this.selectedReactionName = row.reactionsName;
    this.selectedAllergenName = row.allergenName;
    if (row.diagnosisStatus == "RESOLVED") {
      this.formGroup.controls["ResolvedDate"].enable();
      this.formGroup.updateValueAndValidity();
    } else {
      this.formGroup.controls["ResolvedDate"].disable();
      this.formGroup.updateValueAndValidity();
    }
  }
  disableForm(row) {
    this.formGroup.disable();
    this.formGroup.controls["onsetdate"].disable();
    this.formGroup.controls["ResolvedDate"].disable();
    this.setAtDurationRequied = true;
    this.disableAll = true;
    this.formGroup.updateValueAndValidity();
    this.item = row;
    this.syncDiagnosisStatusControl();
    this.selectedReactionName = row.reactionsName;
    this.selectedAllergenName = row.allergenName;
  }
  resolvedAction(row) {
    this.formGroup.enable();
    this.formGroup.updateValueAndValidity();
    this.disableAll = false;
    this.item = row;
    this.selectedReactionName = row.reactionsName;
    this.selectedAllergenName = row.allergenName;
    this.item.resolvedDate = moment();
    this.item.diagnosisStatus = "RESOLVED";
    this.syncDiagnosisStatusControl();
    this.formGroup.controls["ResolvedDate"].enable();
    this.formGroup.updateValueAndValidity();
  }
  deleteAction() {
    if (length > 0) {
      this.isDisabled = true;
    }
  }

  onsetFocusOut(event, fcName) {
    if (
      fcName == "onSet" &&
      (this.item.onSetDateType == "" || this.item.onSetDateType == undefined)
    ) {
      if (event.target.value.length > 0 && event.target.value != 0) {
        this.item.onSetDateType = "APPROXIMATE";
        this.itemDurationRequried = true;
      } else {
        this.itemDurationRequried = false;
        this.item.onSet = 0;
      }
    }

    if (
      fcName == "onsetdate" &&
      (this.item.onSetDateType == "" || this.item.onSetDateType == undefined)
    ) {
      this.item.onSetDateType = "EXACT";
    }

    this.onSetDateTypeSelection(this.item.onSetDateType);
  }

  getTable(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.patientAllergyService.fetchOdata(
          "patientId eq " +
          this.latestItemList.patientId +
          " and appointmentId eq " +
          this.latestItemList.appointmentId +
          "",
          "id,noKnowAllergies,name"
        ),
      ]).then(function (response: any) {
        var allegrydataList = response[0].value;
        if (allegrydataList.length > 0) {
          var checkdata = allegrydataList.find(
            (x) => x.noKnowAllergies == true
          );
          if (allegrydataList.length <= 1 && checkdata) {
            resolve(true);
          } else {
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    });
  }

  GetTableEdit(): Promise<string> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.patientAllergyService.fetchOdata(
          "patientId eq " +
          this.latestItemList.patientId +
          " and appointmentId eq " +
          this.latestItemList.appointmentId +
          "",
          "*"
        ),
      ]).then(function (response) {
        if (response[0].value) {
          var checkdataedit = response[0].value.find(
            (x) => x.noKnowAllergies == true
          );
          if (response[0].value.length == 1 && checkdataedit) {
            resolve(response[0].value);
          }
        }
        current.AllergyDataListEdit = response[0].value;
      });
    });
  }
}
