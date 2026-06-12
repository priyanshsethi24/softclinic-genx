import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  InlineEditableTableComponent,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";
import { ProblemdetailModel } from "../../../models/problemdetail-model";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { SharedService } from "../../../services/shared.service";
import momentImported from "moment";
import { DatePipe } from "@angular/common";
import jwt_decode from "jwt-decode";
import { ProblemDetailService } from "../../../services/problem-detail-service";
import { RejectedResponse } from "pck-api";
import { ActivatedRoute, Router } from "@angular/router";
import { ProblemDetailRecordingTableComponent } from "../problem-detail-recording-table/problem-detail-recording-table.component";
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { DiagnosisModel } from "../../../models/diagnosis-model";
import { DiagnosisTreeViewComponent } from "../../diagnosis/diagnosis-tree-view/diagnosis-tree-view.component";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { Guid } from "guid-typescript";
import { SoapnotechiefcomplaintsService } from "../../../services/soapnotechiefcomplaints.service";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";

const moment = momentImported;
@Component({
  selector: "cpoe-problem-detail-recording",
  templateUrl: "./problem-detail-recording.component.html",
  styleUrls: ["./problem-detail-recording.component.scss"],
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
          height: "450px",
          transition: "opacity 1s linear",
        })
      ),
      transition("close <=> open", animate(1000)),
    ]),
  ],
})
export class ProblemDetailRecordingComponent implements OnInit {
  @Input() isVisible: boolean = false;
  @Input() item: ProblemdetailModel[] = [];
  @Output() onNewRowProblemDetailAdd = new EventEmitter<any>();
  @ViewChild("problemDetailRecordingTableComponent", { static: false })
  public problemDetailRecordingTableComponent: ProblemDetailRecordingTableComponent;
  @Input() pid: string;
  @Input() vnid: string;
  @Input() vtid: string;
  @Input() appId: string;
  @Input() Latestitem: any;
  displayData: CommonDropdownModel[] = [];
  filter = new Filter();
  problemdata: any = [];

  public DiagnosisTreeViewComponent: DiagnosisTreeViewComponent;

  @Input() itemProblemDetail: ProblemdetailModel = new ProblemdetailModel();
  @Input() diagnosisModel: DiagnosisModel = new DiagnosisModel();

  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("dateControldob", { static: false })
  dateControldob: MaskDateInputComponent;
  @ViewChild("rankingComponent", { static: false })
  public rankingComponent: MatSelectComponent;
  @Output() onCancelClick = new EventEmitter<any>();

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  selectedProblemName: string = "";
  closeResult: string;
  bthDate: Date;
  curDate: Date;
  yearBool: number = 0;
  ageyear: number;
  agemonth: number;
  ageday: number;
  IsEditMode: boolean;
  IsResolve: boolean;
  edititemIndex: number = 0;
  modalReference: NgbModalRef;
  showDuration: boolean = false;
  showDuration2: boolean = false;
  showonsetnumber: boolean = false;
  showDate: boolean = false;
  showcomments: boolean = false;
  showResolvedDate: boolean = false;
  disableResolve: boolean = false;
  disableAll: boolean = false;

  problemData: any;
  @Input() data: any = [];
  srArray: CommonDropdownModel[] = [];
  lateralityData: CommonDropdownModel[] = [];
  onsetTypeData: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  rankingData: CommonDropdownModel[] = [];
  confirmationData: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  providerData: CommonDropdownModel[] = [];
  resolvedDurationData: CommonDropdownModel[] = [];
  descriptionListData: any;
  chiefcomplainsAndDiagnosisData: any;

  formGroup = new FormGroup({
    Problem: new FormControl("", Validators.required),
    DisplayAs: new FormControl(null),
    Laterality: new FormControl(null),
    OnsetDateType: new FormControl(null),
    Onsetdate: new FormControl(null),
    Duration: new FormControl(null),
    ProblemStatus: new FormControl("", Validators.required),
    Ranking: new FormControl(null),
    Confirmation: new FormControl(null),
    Classification: new FormControl(null),
    Provider: new FormControl("", Validators.required),
    Resolveddate: new FormControl(null),
    ResolvedDuration: new FormControl(null),
    OnsetNumber: new FormControl(null, Validators.maxLength(3)),
    Comments: new FormControl(null),
    ResolvedNumber: new FormControl(null, Validators.maxLength(3)),
    Display: new FormControl(null),
  });
  submitted: boolean = false;
  moreField: string = "ProblemDetail.Details";
  isOpen: boolean;
  statusdisable: boolean = false;
  visitNumId: string;
  appointmentId: string;
  doctorId: string;
  isViewEnable: boolean = false;

  constructor(
    public diagnosisService: DiagnosisService,
    public modalService: NgbModal,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    public datepipe: DatePipe,
    public problemDetailRecordingservice: ProblemDetailService,
    private formValidationService: FormValidationService,
    public router: Router,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    public route: ActivatedRoute,
    private patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }

  private syncProblemDetailControls() {
    this.formGroup.patchValue(
      {
        Duration: this.itemProblemDetail?.onsetDuration ?? null,
        ProblemStatus: this.itemProblemDetail?.problemStatus ?? "",
        Classification: this.itemProblemDetail?.classification ?? null,
        Provider: this.itemProblemDetail?.provider ?? "",
        ResolvedDuration: this.itemProblemDetail?.resolvedDuration ?? null,
        Display: this.itemProblemDetail?.display2 ?? null,
      },
      { emitEvent: false }
    );
  }

  get f() {
    return this.formGroup.controls;
  }
  addCustomUser = (term) => ({ id: term, name: term });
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
    this.itemProblemDetail.patientId = this.Latestitem.patientId;
    this.itemProblemDetail.visitTypeId = this.Latestitem.visitTypeId;
    this.itemProblemDetail.visitNumberId = this.Latestitem.visitNumberId;
    this.itemProblemDetail.appointmentId = this.Latestitem.appointmentId;
    this.itemProblemDetail.doctorId = this.Latestitem.doctorId;
    this.itemProblemDetail.provider = this.Latestitem.doctorId;

    this.sharedService
      .fetch_Enum_From_CPOEService("Laterality")
      .then((response) => {
        this.lateralityData = response;
      });

    this.sharedService
      .fetch_Enum_From_CPOEService("OnsetDateType")
      .then((response) => {
        this.onsetTypeData = response;
        //this.itemProblemDetail.onsetDateType = "APPROXIMATE";
      });

    this.sharedService
      .fetch_Enum_From_CPOEService("ProblemStatus")
      .then((response) => {
        this.statusData = response;
        this.itemProblemDetail.problemStatus = "ACTIVE";
        this.syncProblemDetailControls();
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("Confirmation")
      .then((response) => {
        this.confirmationData = response;
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("Classification")
      .then((response) => {
        this.classificationData = response;
        this.itemProblemDetail.classification = "MEDICAL";
        this.syncProblemDetailControls();
      });
    this.sharedService.getdoctorlist().then((response: any) => {
      this.providerData = response;
      this.itemProblemDetail.provider = this.Latestitem.doctorId;
      this.syncProblemDetailControls();
    });
    this.sharedService
      .getUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.durationData = response.value;
        this.resolvedDurationData = response.value;

        var dayDatadisplay = this.resolvedDurationData.find(
          (x) =>
            x.displayName.toLowerCase().toString() ==
            "Day".toLowerCase().toString()
        ).id;
        if (dayDatadisplay) {
          this.itemProblemDetail.resolvedDuration = dayDatadisplay;
          this.syncProblemDetailControls();
        }
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("DisplayPattern")
      .then((response) => {
        this.displayData = response;
        this.itemProblemDetail.display2 = "CURRENTVISITS";
        this.syncProblemDetailControls();
      });
    if (this.problemDetailRecordingTableComponent) {
      this.problemDetailRecordingTableComponent.ngOnInit();
      this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    }
    if (this.itemProblemDetail.iseditmode == true) {
      this.problemDetailRecordingservice
        .getProblemdetailrecording(this.itemProblemDetail.id)
        .then((response: any) => {
          this.itemProblemDetail = response;
          if (this.itemProblemDetail.onsetNumber == 0) {
            this.itemProblemDetail.onsetNumber = null;
          }
          if (this.itemProblemDetail.onsetDate == "0001-01-01T00:00:00") {
            this.itemProblemDetail.onsetDate = null;
          }
          if (this.itemProblemDetail.resolvedDate == "0001-01-01T00:00:00") {
            this.itemProblemDetail.resolvedDate = null;
          }
          this.selectedProblemName = this.itemProblemDetail.problemName;
          this.disableAll = false;
          this.showDate = false;
        });
    } else if (this.itemProblemDetail.isresolve == true) {
      this.problemDetailRecordingservice
        .getProblemdetailrecording(this.itemProblemDetail.id)
        .then((response: any) => {
          this.itemProblemDetail = response;
          this.selectedProblemName = this.itemProblemDetail.problemName;
          if (this.itemProblemDetail.onsetDate == "0001-01-01T00:00:00") {
            this.itemProblemDetail.onsetDate = null;
          }
          if (this.itemProblemDetail.resolvedDate == "0001-01-01T00:00:00") {
            this.itemProblemDetail.resolvedDate = null;
          }
          this.disableAll = true;
          this.showDate = true;
          //this.formGroup.controls["Onsetdate"].disable();
        });
    } else {
      this.itemProblemDetail = new ProblemdetailModel();
      this.itemProblemDetail.patientId = this.Latestitem.patientId;
      this.itemProblemDetail.visitTypeId = this.Latestitem.visitTypeId;
      this.itemProblemDetail.visitNumberId = this.Latestitem.visitNumberId;
      this.itemProblemDetail.appointmentId = this.Latestitem.appointmentId;
      this.itemProblemDetail.doctorId = this.Latestitem.doctorId;
    }

    this.problemDetailRecordingservice
      .fetchOdata("", "")
      .then((response: any) => {
        this.srArray = response.value;
        for (var i = 0; i < this.srArray.length; i++) {
          this.rankingData.push({
            id: (i + 1).toString(),
            displayName: (i + 1).toString(),
            name: (i + 1).toString(),
          });
        }
        this.rankingComponent.setDataSource(this.rankingData);
        var num = this.itemProblemDetail.ranking;
        if (num) this.rankingComponent.selected = num.toString();
      });
    // if (this.itemProblemDetail.onsetNumber.toString() === "0")
    //   this.itemProblemDetail.onsetNumber = undefined;
    if (this.itemProblemDetail.resolvedNumber.toString() === "0")
      this.itemProblemDetail.resolvedNumber = undefined;

    // if (this.itemProblemDetail.resolvedDate.toString() === "0")
    //   this.itemProblemDetail.resolvedDate = undefined;
    // this.getRanking();
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }
  // search = (text$: Observable<string>) =>
  //   text$.pipe(
  //     debounceTime(300),
  //     distinctUntilChanged(),
  //     merge(this.focus$),
  //     tap(() => this.searching = true),
  //     switchMap(term =>
  //       this.diagnosisService.search(term, "description", "description", "", this.itemProblemDetail.freeText).pipe(
  //         tap(() => {
  //           this.searchFailed = false;
  //         }),
  //         catchError(() => {
  //           this.searchFailed = true;
  //           return of([]);
  //         }))
  //     ),
  //     tap(() => this.searching = false)
  //   );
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
            this.BindMasterProblemData(term).then(() => {
              resolve(this.chiefcomplainsAndDiagnosisData);
              return this.chiefcomplainsAndDiagnosisData;
            });
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterProblemData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getproblemAndDiagnosisData(term),
      ]).then(function (response) {
        current.chiefcomplainsAndDiagnosisData = response[0];
        resolve();
      });
    });
  }

  // private BindMasterDataUOM(term): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<any>([
  //       // this.sharedService.fetchOdatasoapnotechiefcomplains("contains(tolower((name)),tolower('" + term + "'))", "id,name,code,displayName"),
  //       // this.sharedService.fetchOdatadiagnosiss("contains(tolower((description)),tolower('" + term + "'))", "id,code,name,displayName,description,freeText")
  //       this.sharedService.getproblemData(term)
  //     ]).then(function (response: any) {
  //       current.searChchiefComplaintsData = response[0];

  //       soapnotechiefcomplainsListData

  //       response[0].value.forEach(element => {
  //         if (element.displayName != null && element.name != null) {
  //           element.displayName = element.displayName;
  //           element.name = element.name;
  //           element.moduleName = "ChiefComplaint";
  //         }
  //       });
  //       current.soapnotechiefcomplainsListData = response[0].value;

  //       var data = response[1].value.filter(x => x.freeText == false)
  //       response[1].value.forEach(element => {
  //         element.displayName = element.description;
  //         element.name = element.description;
  //         element.moduleName = "Dignosis";
  //       });
  //       current.descriptionListData = data;

  //       current.descriptionListData.forEach(element => {
  //         current.soapnotechiefcomplainsListData.push(element)
  //       });

  //       resolve(current.soapnotechiefcomplainsListData);
  //     });
  //   });
  // }

  public onProblemchange(event) {
    this.selectedProblemName = event.item.name;
    this.selectedProblemName = event.item.id;
    this.itemProblemDetail.problemName = event.item.name;
    this.itemProblemDetail.diagnosisId = event.item.id;
    this.itemProblemDetail.diagnosisCode = event.item.code;
    this.itemProblemDetail.terminology = event.item.terminologyId;
    this.selectedProblemName = event.item.description;
    this.itemProblemDetail.moduleName = event.item.moduleName;

    if (event.item.sensitive == true && event.item.notifiable == true) {
      this.swalPrecautionAlert(
        this.translationService.translate("Common.swalSensitiveNotifiable")
      );
    } else if (event.item.notifiable == true) {
      this.swalPrecautionAlert(
        this.translationService.translate("Common.swalNotifiable")
      );
    } else if (event.item.sensitive == true) {
      this.swalPrecautionAlert(
        this.translationService.translate("Common.swalSensitive")
      );
    }
  }
  swalPrecautionAlert(message) {
    Swal.fire(message);
  }

  public onProblemBlur(event) {
    this.itemProblemDetail.problemName = event.target.value;
    this.itemProblemDetail.displayAs = event.target.value;
  }

  public onFreeTextChange(itemProblemDetail) {
    this.itemProblemDetail.freeText = !itemProblemDetail.freeText;
    this.itemProblemDetail.diagnosisId = "";
    this.itemProblemDetail.diagnosisCode = "";
    this.itemProblemDetail.terminology = "";
  }
  public onlateralitySelection(id) {
    this.itemProblemDetail.laterality = id;
  }
  public onOnsetTypeSelection(id) {
    this.itemProblemDetail.onsetDateType = id;

    if (this.itemProblemDetail.onsetDateType === "EXACT") {
      this.showDate = true;
      this.formGroup.get("Onsetdate").setValidators([Validators.required]);
      this.formGroup.get("Onsetdate").setErrors({ required: true });
    } else {
      this.showDate = false;
      this.formGroup.controls["Onsetdate"].setValidators(null);
    }

    if (this.itemProblemDetail.onsetDateType === "APPROXIMATE") {
      if (this.itemProblemDetail.onsetNumber === 0) {
        this.itemProblemDetail.onsetNumber = null;
      }
      this.showonsetnumber = true;
      this.formGroup.controls["Onsetdate"].disable();
      this.dateControldob.disabled = true;
      this.formGroup.get("OnsetNumber").setValidators([Validators.required]);
      this.formGroup.get("OnsetNumber").setErrors({ required: true });
    } else {
      this.showonsetnumber = false;
      this.dateControldob.disabled = false;
      this.formGroup.controls["Onsetdate"].enable();
      this.formGroup.controls["OnsetNumber"].setValidators(null);
    }

    this.formGroup.updateValueAndValidity();
  }
  public onDurationSelection(id) {
    this.itemProblemDetail.onsetDuration = id;
    this.syncProblemDetailControls();
  }
  public onstatusSelection(id) {
    this.itemProblemDetail.problemStatus = id;
    this.syncProblemDetailControls();

    if (this.itemProblemDetail.problemStatus === "RESOLVED") {
      this.isOpen = true;
      this.moreField = "ProblemDetail.Hide";
      this.showResolvedDate = true;
      this.formGroup.get("Resolveddate").setValidators([Validators.required]);
      this.formGroup.get("ResolvedNumber").setValidators([Validators.required]);
      this.formGroup.get("Comments").setValidators([Validators.required]);
    } else {
      this.isOpen = false;
      this.moreField = "ProblemDetail.Details";
      this.showResolvedDate = false;
      this.formGroup.controls["Resolveddate"].setValidators(null);
      this.formGroup.controls["ResolvedNumber"].setValidators(null);
      this.formGroup.controls["Comments"].setValidators(null);
    }

    this.formGroup.updateValueAndValidity();
  }
  public onRankingSelection(event) {
    this.itemProblemDetail.ranking = event;
  }
  public onConfirmationSelection(id) {
    this.itemProblemDetail.confirmation = id;
  }
  public onClassificationSelection(id) {
    this.itemProblemDetail.classification = id;
    this.syncProblemDetailControls();
  }
  public onProviderSelection(id) {
    this.itemProblemDetail.provider = id;
    this.syncProblemDetailControls();
  }
  public onResolvedDurationSelection(id) {
    this.itemProblemDetail.resolvedDuration = id;
    this.syncProblemDetailControls();
  }
  // public onOnsetnumberchange(id) {
  //   if(this.itemProblemDetail.onsetNumber != 0) {
  //     this.showDuration = true;
  //     this.formGroup.get("Duration").setValidators([Validators.required]);
  //     this.formGroup.get("Duration").setErrors({ 'required': true });
  //   } else {
  //     this.showDuration = false;
  //     this.formGroup.get("Duration").setValidators(null);
  //   }
  //   this.formGroup.updateValueAndValidity();
  // }
  // public onResolvednumberchange(id) {
  //   if(this.itemProblemDetail.resolvedNumber != 0) {
  //     this.showDuration2 = true;
  //     this.formGroup.get("ResolvedDuration").setValidators([Validators.required]);
  //     this.formGroup.get("ResolvedDuration").setErrors({ 'required': true })
  //   } else {
  //     this.showDuration2 = false;
  //     this.formGroup.get("ResolvedDuration").setValidators(null);
  //   }
  //   this.formGroup.updateValueAndValidity();
  // }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "Onsetdate") {
      // this.itemProblemDetail.onsetDate = moment().utc(datevalue);
      this.itemProblemDetail.onsetDate = this.datepipe.transform(datevalue);

      // this.itemProblemDetail.onsetNumber = null;
    }
    if (fieldName === "resolveddate") {
      // this.itemProblemDetail.resolvedDate = moment().utc(datevalue);
      this.itemProblemDetail.resolvedDate = this.datepipe.transform(datevalue);
      this.itemProblemDetail.resolvedNumber = 0;

      if (!this.formGroup.controls["Resolveddate"].value) {
        // this.itemProblemDetail.resolvedDate = moment().utc(datevalue);
        this.itemProblemDetail.resolvedDate =
          this.datepipe.transform(datevalue);
        this.disableResolve = false;
        this.formGroup.controls["ResolvedNumber"].setValidators([
          Validators.required,
        ]);
      } else {
        this.disableResolve = true;
        this.formGroup.controls["ResolvedNumber"].setErrors(null);
      }
      this.formGroup.updateValueAndValidity();
    }
  }
  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
      }
    } catch { }
  }

  save(event: any, isClose?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);
    this.itemProblemDetail.patientId = this.Latestitem.patientId;
    this.itemProblemDetail.visitTypeId = this.Latestitem.visitTypeId;
    this.itemProblemDetail.visitNumberId = this.Latestitem.visitNumberId;
    this.itemProblemDetail.appointmentId = this.Latestitem.appointmentId;
    this.itemProblemDetail.doctorId = this.Latestitem.doctorId;
    this.itemProblemDetail.facilityId = this.Latestitem.facilityId;
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    this.disableAll = false;
    this.showResolvedDate = false;
    this.showDuration2 = false;
    this.showonsetnumber = false;
    this.showDuration = false;
    this.showDate = false;

    if (
      this.itemProblemDetail.visitNumberId == null ||
      this.itemProblemDetail.appointmentId == undefined ||
      this.itemProblemDetail.visitTypeId == null ||
      this.itemProblemDetail.visitTypeId == undefined ||
      this.itemProblemDetail.patientId == null ||
      this.itemProblemDetail.patientId == undefined
    ) {
      {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Patientrecord")
        );
      }
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    this.ValidationFrom();
    this.itemProblemDetail.recordedDate = moment();
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.itemProblemDetail.recordedBy = decoded.idp;
    this.itemProblemDetail.lastReviewed = moment();

    this.itemProblemDetail.status = "ACTIVE";
    if (this.itemProblemDetail.freeText == undefined) {
      this.itemProblemDetail.freeText = false;
    }
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.itemProblemDetail.freeText) {
      this.diagnosisModel.description = this.itemProblemDetail.problemName;
      this.diagnosisModel.terminologyId =
        "00000000-0000-0000-0000-000000000000";
      this.diagnosisModel.hierarchyLevel = 1;
      this.diagnosisModel.property = "CHAPTER";
      this.diagnosisModel.freeText = true;
      this.diagnosisModel.status = "ACTIVE";

      if (this.itemProblemDetail.diagnosisId) {
        this.diagnosisService
          .fetchOdata("id eq " + this.itemProblemDetail.diagnosisId, "code")
          .then((response: any) => {
            this.diagnosisModel.code = response.value[0].code;
            this.diagnosisModel.id = this.itemProblemDetail.diagnosisId;
            this.diagnosisModel.tenantId = this.itemProblemDetail.tenantId;
            this.diagnosisService
              .update(this.diagnosisModel)
              .then((data: any) => {
                this.problemDetailRecordingTableComponent.problemtableComponent.refresh();

                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.UpdateMsg")
                );
                this.onclear();
              });
          });
      } else {
        this.diagnosisModel.code = "Auto generated";
        this.diagnosisModel.id = Guid.create().toString();
        this.diagnosisService.create(this.diagnosisModel).then((data: any) => {
          this.diagnosisModel = data;
          this.itemProblemDetail.diagnosisId = this.diagnosisModel.id;
          this.itemProblemDetail.diagnosisCode = this.diagnosisModel.code;
          this.itemProblemDetail.terminology =
            this.diagnosisModel.terminologyId;
          this.CreateProblem(isClose, isSaveNext);
        });
      }
    } else {
      this.itemProblemDetail.freeText = false;
      if (!this.itemProblemDetail.freeText) {
        this.diagnosisService
          .fetchOdata("id eq " + this.itemProblemDetail.diagnosisId, "")
          .then((response: any) => {
            if (response.value.length > 0) {
              const matchingControl = this.formGroup.controls["Problem"];
              matchingControl.setErrors({ mustMatch: true });
              this.formGroup.updateValueAndValidity();
              (button as HTMLElement).removeAttribute("disabled");
              return;
            }
          });
        this.CreateProblem(isClose, isSaveNext);
      }
    }
    // if (this.itemProblemDetail.onsetNumber == undefined || this.itemProblemDetail.onsetNumber == null || this.itemProblemDetail.onsetNumber.toString() == "") {
    //   this.itemProblemDetail.onsetNumber = 0;
    // }
  }

  CreateProblem(isClose, isSaveNext) {
    this.formGroup.markAsUntouched();
    this.submitted = false;
    this.showDuration = false;
    this.formGroup.controls["Duration"].setValidators(null);
    this.formGroup.controls["Onsetdate"].setValidators(null);
    this.formGroup.controls["OnsetNumber"].setValidators(null);
    this.formGroup.controls["Resolveddate"].setValidators(null);
    this.formGroup.controls["ResolvedNumber"].setValidators(null);
    this.formGroup.controls["Comments"].setValidators(null);
    this.formGroup.updateValueAndValidity();
    // this.itemProblemDetail.moduleName = "Diagnosis";

    if (this.itemProblemDetail.id) {
      this.problemDetailRecordingservice.update(this.itemProblemDetail).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onNewRowProblemDetailAdd.emit(this.itemProblemDetail);
          this.backToList();
          this.problemDetailRecordingTableComponent.prepareDataSourceProblem();
          if (isClose || isSaveNext) {
            this.onBackClick(event, isClose, isSaveNext);
          }
          this.itemProblemDetail = new ProblemdetailModel();
          this.selectedProblemName = this.itemProblemDetail.problemName;
          this.selectedProblemName = null;
          this.itemProblemDetail.problemStatus = "ACTIVE";
          this.itemProblemDetail.classification = "MEDICAL";
          this.itemProblemDetail.provider = this.Latestitem.doctorId;
          this.itemProblemDetail.resolvedNumber = 0;
          //this.itemProblemDetail.onsetDateType = "APPROXIMATE";
          this.itemProblemDetail.display2 = "CURRENTVISITS";
          //  this.itemProblemDetail.moduleName = "Diagnosis";
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.problemDetailRecordingservice.create(this.itemProblemDetail).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.item.push(this.itemProblemDetail);
          this.onNewRowProblemDetailAdd.emit(this.itemProblemDetail);
          this.backToList();
          //this.problemDetailRecordingTableComponent.prepareDataSourceProblem();
          this.problemDetailRecordingTableComponent.problemtableComponent.refresh();

          if (isClose || isSaveNext) {
            this.onBackClick(event, isClose, isSaveNext);
          }
          this.itemProblemDetail = new ProblemdetailModel();
          this.selectedProblemName = this.itemProblemDetail.displayAs;
          //  this.selectedProblemName = undefined;
          this.itemProblemDetail.problemStatus = "ACTIVE";
          this.itemProblemDetail.classification = "MEDICAL";
          //this.itemProblemDetail.onsetDateType = "APPROXIMATE";
          this.itemProblemDetail.provider = this.Latestitem.doctorId;
          this.itemProblemDetail.display2 = "CURRENTVISITS";
          //  this.itemProblemDetail.moduleName = "Diagnosis";
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  backToList() {
    this.modalService.dismissAll();
  }
  onBackClick(event, isClose, isSaveNext) {
    this.itemProblemDetail = new ProblemdetailModel();
    this.diagnosisModel = new DiagnosisModel();
    this.itemProblemDetail.problemName = "";
    this.itemProblemDetail.onsetNumber = null;
    //this.selectedProblemName = this.itemProblemDetail.problemName;
    this.selectedProblemName = undefined;
    this.itemProblemDetail.problemStatus = "ACTIVE";
    this.itemProblemDetail.classification = "MEDICAL";
    this.itemProblemDetail.provider = this.Latestitem.doctorId;
    //this.itemProblemDetail.onsetDateType = "APPROXIMATE";
    this.itemProblemDetail.display2 = "CURRENTVISITS";
    this.problemDetailRecordingTableComponent.visitNumberId =
      this.Latestitem.visitNumberId;
    this.problemDetailRecordingTableComponent.appointmentid =
      this.Latestitem.appointmentId;
    this.itemProblemDetail.appointmentId = this.Latestitem.appointmentId;
    this.formGroup.markAsUntouched();
    this.submitted = false;
    this.showResolvedDate = false;
    this.showDuration2 = false;
    this.showonsetnumber = false;
    this.showDuration = false;
    this.showDate = false;
    this.IsEditMode = false;
    this.IsResolve = false;
    if (this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
    if (!isSaveNext) {
      this.onCancelClick.emit();
    } else {
      this.onCancelClick.emit({ portletName: "problems", saveAndNext: true });
    }
  }
  openfunction(content) {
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

  public openProblem(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        this.item = [];
      },
      () => { }
    );
  }

  onProblemSelect(event: any) {
    // if(event.moduleName == "ChiefComplaint") {
    //   if(event.id) {
    //     this.itemProblemDetail.problemName = event.name;
    //     this.itemProblemDetail.diagnosisId = event.id;
    //     this.selectedProblemName = event.description;
    //     this.itemProblemDetail.diagnosisCode = event.code;
    //     this.itemProblemDetail.moduleName = event.moduleName;
    //     this.modalReference.close();
    //   }
    // }
    // else {
    //   if(event.moduleName == "Dignosis") {
    this.itemProblemDetail.problemName = event.description;
    this.itemProblemDetail.diagnosisId = event.id;
    this.selectedProblemName = event.description;
    this.itemProblemDetail.diagnosisCode = event.code;
    this.itemProblemDetail.terminology = event.terminologyId;
    this.itemProblemDetail.moduleName = this.itemProblemDetail.moduleName =
      "Dignosis";
    this.modalReference.close();
    //   }
    // }
  }

  onCancel() {
    this.modalReference.close();
    this.onCancelClick.emit();
  }

  onTextValueChange(field) {
    this.itemProblemDetail[field.text] = field.value;
    if (field.text == "onsetNumber") {
      this.onValueOnsetNumber(field);
    }
  }
  onValueOnsetNumber(field) {
    if (
      field.text == "onsetNumber" &&
      field.value != "" &&
      field.value != undefined &&
      field.value != null
    ) {
      if (this.itemProblemDetail.onsetNumber < 0 || field.value < 0)
        this.showDuration = true;
      //this.itemProblemDetail.onsetDate = null;
    } else {
      this.showDuration = false;
      this.itemProblemDetail.onsetDuration = "";
    }
    this.ValidationFrom();
  }
  onTextValueChange2(field) {
    this.itemProblemDetail[field.text] = field.value;
    if (field.text == "resolvedNumber") {
      this.onValueResolveNumber(field);
    }
    var resolve = this.resolvedDurationData.find(
      (x) =>
        x.displayName.toLowerCase().toString() ==
        "Days".toLowerCase().toString()
    ).id;
    if (resolve) {
      this.itemProblemDetail.resolvedDuration = resolve;
    }
  }
  onValueResolveNumber(field) {
    if (
      field.text == "resolvedNumber" &&
      field.value != "" &&
      field.value != undefined &&
      field.value != null
    ) {
      if (this.itemProblemDetail.resolvedNumber < 0 || field.value < 0)
        this.showDuration2 = true;
      this.itemProblemDetail.resolvedDate = null;
    } else {
      this.showDuration2 = false;
      this.itemProblemDetail.resolvedDuration = "";
    }
    this.ValidationFrom();
  }
  onTextAreaValueChange(field) {
    this.itemProblemDetail[field.text] = field.value;
  }
  ValidationFrom() {
    if (
      this.itemProblemDetail.onsetNumber != null &&
      this.itemProblemDetail.onsetNumber != undefined &&
      this.itemProblemDetail.onsetNumber.toString() != "" &&
      this.itemProblemDetail.onsetNumber !== 0
    ) {
      this.showDuration = true;

      if (
        this.itemProblemDetail.onsetDuration == null ||
        this.itemProblemDetail.onsetDuration == "" ||
        this.itemProblemDetail.onsetDuration == undefined ||
        this.itemProblemDetail.onsetDuration ==
        "00000000-0000-0000-0000-000000000000"
      )
        this.formGroup.controls["Duration"].setErrors({ required: true });
      else this.formGroup.controls["Duration"].setErrors(null);
    }

    if (
      this.itemProblemDetail.resolvedNumber != null &&
      this.itemProblemDetail.resolvedNumber != undefined &&
      this.itemProblemDetail.resolvedNumber.toString() != "" &&
      this.itemProblemDetail.resolvedNumber != 0
    ) {
      this.showDuration2 = true;

      if (
        this.itemProblemDetail.resolvedDuration == null ||
        this.itemProblemDetail.resolvedDuration == "" ||
        this.itemProblemDetail.resolvedDuration == undefined
      )
        this.formGroup.controls["ResolvedDuration"].setErrors({
          required: true,
        });
      else this.formGroup.controls["ResolvedDuration"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  // public getProblemRecordingData() {
  //   const data = this.problemDetailRecordingComponent.dataSource.data;
  //   console.log('tableComponent.dataSource.data - ', data);
  //   return data;
  // }

  changeState(): void {
    this.isOpen = !this.isOpen;
    this.moreField === "ProblemDetail.Details"
      ? (this.moreField = "ProblemDetail.Hide")
      : (this.moreField = "ProblemDetail.Details");
  }
  onDisplaySelection(currEvent) {
    this.itemProblemDetail.display2 = currEvent;
    this.syncProblemDetailControls();
    this.visitNumId = "";
    this.appointmentId = "00000000-0000-0000-0000-000000000000";
    if (currEvent === "ALLVISITS") {
      this.problemDetailRecordingTableComponent.visitNumberId = this.visitNumId;
      this.problemDetailRecordingTableComponent.appointmentid =
        this.appointmentId;
      this.problemDetailRecordingTableComponent.statusFilter = "";
      this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    } else if (currEvent === "CURRENTVISITS") {
      this.problemDetailRecordingTableComponent.visitNumberId =
        this.Latestitem.visitNumberId;
      this.problemDetailRecordingTableComponent.appointmentid =
        this.Latestitem.appointmentId;
      //this.problemDetailRecordingTableComponent.LatestitemFinal.visitNumberId = this.itemProblemDetail.visitNumberId;
      this.problemDetailRecordingTableComponent.statusFilter = "";
      this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    } else if (currEvent === "NONACTIVE") {
      this.problemDetailRecordingTableComponent.visitNumberId =
        this.Latestitem.visitNumberId;
      this.problemDetailRecordingTableComponent.appointmentid =
        this.Latestitem.appointmentId;
      this.problemDetailRecordingTableComponent.statusFilter = "NONACTIVE";
      this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    }
  }

  onProblemDetailEdit(event: any) {
    this.itemProblemDetail = event;
    this.syncProblemDetailControls();
    this.selectedProblemName = this.itemProblemDetail.problemName;
    this.disableAll = false;
    this.formGroup.controls["Onsetdate"].enable();
    this.formGroup.controls["Resolveddate"].enable();
    this.formGroup.controls["Comments"].enable();
    this.disableResolve = false;
    this.statusdisable = false;
    // if(this.itemProblemDetail.onsetNumber === 0) {
    //   this.itemProblemDetail.onsetNumber = null;
    // }
    var num = this.itemProblemDetail.ranking;
    if (num) {
      this.rankingComponent.selected = num.toString();
      this.itemProblemDetail.ranking = this.rankingComponent.selected;
    }
  }
  onProblemDetailResolve(event: any) {
    this.itemProblemDetail = event;
    this.selectedProblemName = this.itemProblemDetail.problemName;
    this.itemProblemDetail.problemStatus = "RESOLVED";
    this.syncProblemDetailControls();
    if (this.itemProblemDetail.problemStatus === "RESOLVED") {
      this.showResolvedDate = true;
      this.isOpen = true;
      this.moreField = "ProblemDetail.Hide";
      this.formGroup.get("Resolveddate").setValidators([Validators.required]);
      this.formGroup.get("ResolvedNumber").setValidators([Validators.required]);
      this.formGroup.get("Comments").setValidators([Validators.required]);
    } else {
      this.showResolvedDate = false;
      this.isOpen = false;
      this.moreField === "ProblemDetail.Details";
      this.formGroup.controls["Resolveddate"].setValidators(null);
      this.formGroup.controls["ResolvedNumber"].setValidators(null);
      this.formGroup.controls["Comments"].setValidators(null);
    }
    this.disableAll = true;
    this.formGroup.controls["Onsetdate"].disable();
    this.formGroup.controls["Resolveddate"].enable();
    this.formGroup.controls["Comments"].disable();
    this.disableResolve = false;
    this.statusdisable = false;
  }
  onView(event: any) {
    this.itemProblemDetail = event;
    this.syncProblemDetailControls();
    this.selectedProblemName = this.itemProblemDetail.problemName;
    this.disableAll = true;
    this.formGroup.controls["Onsetdate"].disable();
    this.formGroup.controls["Resolveddate"].disable();
    this.formGroup.controls["Comments"].disable();
    this.disableResolve = true;
    this.statusdisable = true;
  }
  onclear() {
    this.itemProblemDetail = new ProblemdetailModel();
    this.selectedProblemName = this.itemProblemDetail.problemName;
    this.selectedProblemName = null;
    this.disableAll = false;
    this.formGroup.controls["Onsetdate"].enable();
    this.formGroup.controls["Resolveddate"].enable();
    this.formGroup.controls["Comments"].enable();
    this.disableResolve = false;
    this.statusdisable = false;
    this.itemProblemDetail.problemStatus = "ACTIVE";
    this.itemProblemDetail.classification = "MEDICAL";
    this.itemProblemDetail.provider = this.Latestitem.doctorId;
    this.itemProblemDetail.display2 = "CURRENTVISITS";
    this.syncProblemDetailControls();
    this.formGroup.markAsUntouched();
    this.submitted = false;
  }
}

