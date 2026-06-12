import {
  animate,
  state,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from "@angular/forms";
import { throwMatDialogContentAlreadyAttachedError } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { id } from "date-fns/locale";
import jwt_decode from "jwt-decode";
import momentImported from "moment";
import { ThemeService } from "ng2-charts";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  control,
  FormValidationService,
  InlineEditableTableComponent,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
  TableComponent,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  elementAt,
  map,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { DiagnosisModel } from "../../../models/diagnosis-model";

import { DiagnosisdetailModel } from "../../../models/diagnosisdetail-model";
import { DiagnosisproblemModel } from "../../../models/diagnosisproblem-model";
import { ProblemdetailModel } from "../../../models/problemdetail-model";
import { DiagnosisDetailService } from "../../../services/diagnosis-detail-service";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { ProblemDetailService } from "../../../services/problem-detail-service";
import { SharedService } from "../../../services/shared.service";
import { DiagnosisDetailRecordingTableComponent } from "../diagnosis-detail-recording-table/diagnosis-detail-recording-table.component";
import { Guid } from "guid-typescript";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";

const moment = momentImported;

@Component({
  selector: "cpoe-diagnosis-detail-recording",
  templateUrl: "./diagnosis-detail-recording.component.html",
  styleUrls: ["./diagnosis-detail-recording.component.scss"],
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
export class DiagnosisDetailRecordingComponent implements OnInit {
  @ViewChild("rankingComponent", { static: false })
  public rankingComponent: MatSelectComponent;

  // @ViewChild('diagnosisDetailTableComponent', { static: false })
  // diagnosisDetailTableComponent: DiagnosisDetailRecordingTableComponent;

  private diagnosisDetailTableComponent: DiagnosisDetailRecordingTableComponent;

  @ViewChild("diagnosisDetailTableComponent") set vitalSignscontent(
    content: DiagnosisDetailRecordingTableComponent
  ) {
    if (content) {
      this.diagnosisDetailTableComponent = content;
    }
  }

  @Input() item: DiagnosisdetailModel[] = [];

  @Input() pid: string;
  @Input() vnid: string;
  @Input() appid: string;
  @Input() vtid: string;
  @Input() provider: string;
  @Input() latestItem: any;
  @Input() isVisible: boolean = false;

  @Output() onNewRowDiagnosisDetailAdd = new EventEmitter<any>();

  @Input() itemDiaDetail: DiagnosisdetailModel = new DiagnosisdetailModel();
  @Output() onCancelClick = new EventEmitter();

  itemDiagnosisModel: DiagnosisModel = new DiagnosisModel();

  diagnosisdata: DiagnosisdetailModel = new DiagnosisdetailModel();
  visitNumberId: string = "";
  appointmentId: string = "00000000-0000-0000-0000-000000000000";
  doctorId: string;

  // @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("dateControldob", { static: false })
  dateControldob: MaskDateInputComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("dateonset", { static: false }) dateonset: MaskDateInputComponent;
  @Output() sendTemplateData = new EventEmitter();
  sections: any;

  submitted: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  bthDate: Date;
  currDate: Date;
  yearBool: number = 0;
  ageyear: number;
  agemonth: number;
  ageday: number;
  isEditFalge: boolean = false;
  providerData: CommonDropdownModel[] = [];
  onsetTypeData: CommonDropdownModel[] = [];
  diagnosisTypeData: CommonDropdownModel[] = [];
  stageTypeData: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  terminologyData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  rankingData: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  displayData: CommonDropdownModel[] = [];
  autoSuggestionData: CommonDropdownModel[];
  terminologyIdData: CommonDropdownModel[] = [];
  PropertyTypeData: CommonDropdownModel[] = [];

  statusDisplay: string = "";
  IsEditMode: boolean;
  edititemIndex: number = 0;
  selectedDiagnosisName: string = "";
  diagnosisDataList: any = [];
  isEnableName: boolean = false;
  closeResult: string;
  modalReference: NgbModalRef;
  showDate: boolean = false;
  disabled: boolean = false;
  disabled2: boolean = false;
  showonsetnumber = false;
  showcomment: boolean = false;
  showresolvedDate: boolean = false;
  disableResolve: boolean = true;
  disableresolvedate: boolean = true;
  disableAll: boolean = false;
  disableDisplay: boolean = false;
  isViewEnable: boolean = false;
  formGroup = new FormGroup({
    Diagnosis: new FormControl("", Validators.required),
    Provider: new FormControl("", Validators.required),
    OnsetType: new FormControl(null),
    Onsetdate: new FormControl(null),
    Ranking: new FormControl(null),
    Classification: new FormControl("", Validators.required),
    ProblemStatus: new FormControl("", Validators.required),
    Resolveddate: new FormControl(null),
    DiagnosisType: new FormControl(null),
    DiagnosisStage: new FormControl("", Validators.required),
    Display: new FormControl(null),
    OnsetNumber: new FormControl(null),
    Duration: new FormControl(null),
    ResolvedNumber: new FormControl(null),
    ResolvedDuration: new FormControl(null),
    Comments: new FormControl(null),
    Display2: new FormControl(null),
  });
  moreField: string = "ProblemDetail.Details";
  isOpen: boolean;
  diagnosisFilterData: any = new Array();
  constructor(
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    public router: Router,
    public route: ActivatedRoute,
    public modalService: NgbModal,
    public diagnosisService: DiagnosisService,
    public datepipe: DatePipe,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    private formValidationService: FormValidationService,
    public problemdetailrecordingservice: ProblemDetailService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }

  private syncDiagnosisDetailControls() {
    this.formGroup.patchValue(
      {
        DiagnosisStage: this.itemDiaDetail?.diagnosisStage ?? "",
        Classification: this.itemDiaDetail?.classification ?? "",
        ProblemStatus: this.itemDiaDetail?.problemStatus ?? "",
        DiagnosisType: this.itemDiaDetail?.diagnosisType ?? null,
        OnsetType: this.itemDiaDetail?.onsetDateType ?? null,
        Duration: this.itemDiaDetail?.onsetDuration ?? null,
        Provider: this.itemDiaDetail?.provider ?? "",
        ResolvedDuration: this.itemDiaDetail?.resolvedDuration ?? null,
        Display2: this.itemDiaDetail?.display ?? null,
      },
      { emitEvent: false }
    );
  }
  get f() {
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

    if (this.latestItem) {
      this.itemDiaDetail.patientId = this.latestItem.patientId;
      this.itemDiaDetail.visitNumberId = this.latestItem.visitNumberId;
      this.itemDiaDetail.appointmentId = this.latestItem.appointmentId;
      this.itemDiaDetail.visitTypeId = this.latestItem.visitTypeId;
      this.itemDiaDetail.doctorId = this.latestItem.doctorId;
      this.itemDiaDetail.provider = this.latestItem.doctorId;
      if (this.diagnosisDetailTableComponent)
        this.diagnosisDetailTableComponent.ngOnInit();
    } else {
      this.itemDiaDetail.patientId = this.pid;
      this.itemDiaDetail.visitNumberId = this.vnid;
      this.itemDiaDetail.appointmentId = this.appid;
      this.itemDiaDetail.visitTypeId = this.vtid;
      this.itemDiaDetail.provider = this.provider;
    }
    // if(this.itemDiaDetail.onsetDateType == 'SELECT') {
    //   this.formGroup.controls["Onsetdate"].disable();
    //   this.showonsetnumber = false;
    // }
    // else {
    //   this.formGroup.controls["Onsetdate"].enable();
    //   this.showonsetnumber = true;
    // }
    //if(id == undefined) {
    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );

    this.showonsetnumber = false;
    this.formGroup.controls["Onsetdate"].disable();
    //}

    if (this.itemDiaDetail.patientId && this.itemDiaDetail.visitNumberId)
      this.disableDisplay = false;
    else this.disableDisplay = true;

    this.sharedService.getdoctorlist().then((response: any) => {
      this.providerData = response;
      this.syncDiagnosisDetailControls();
    });
    this.sharedService
      .fetch_Enum_From_CPOEService("DisplayPattern")
      .then((response) => {
        this.displayData = response;
        this.itemDiaDetail.display = "CURRENTVISITS";
        this.syncDiagnosisDetailControls();
      });

    this.sharedService
      .fetch_Enum_From_CPOEService("OnsetDateType")
      .then((response) => {
        this.onsetTypeData = response;
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("ProblemType")
      .then((response) => {
        this.diagnosisTypeData = response;
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("StageType")
      .then((response) => {
        this.stageTypeData = response;
        this.syncDiagnosisDetailControls();
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("Classification")
      .then((response) => {
        this.classificationData = response;
        this.syncDiagnosisDetailControls();
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("ProblemStatus")
      .then((response) => {
        this.statusData = response;
        this.syncDiagnosisDetailControls();
      });
    this.diagnosisService.GetAllDaignosis().then((response: any) => {
      this.formGroup.controls["Ranking"].setValidators([
        Validators.max(response.length),
      ]);
      this.formGroup.updateValueAndValidity();
    });
    this.sharedService
      .getUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.durationData = response.value;
      });

    this.diagnosisService.fetch_Enum("PropertyType").then((response: any) => {
      this.PropertyTypeData = response;
    });

    this.sharedService
      .getTerminologyNamespce("", "name,displayName,id")
      .then((response: any) => {
        this.terminologyIdData = response.value;
      });
    if (this.itemDiaDetail.iseditmode == true) {
      this.diagnosisDetailRecordingservice
        .getDiagnosisdetailrecording(this.itemDiaDetail.id)
        .then((response: any) => {
          this.itemDiaDetail = response;
          if (this.itemDiaDetail.onsetNumber == 0) {
            this.itemDiaDetail.onsetNumber = null;
          }
          if (this.itemDiaDetail.onsetDate == "0001-01-01T00:00:00") {
            this.itemDiaDetail.onsetDate = null;
          }
          if (this.itemDiaDetail.resolvedDate == "0001-01-01T00:00:00") {
            this.itemDiaDetail.resolvedDate = null;
          }
          this.selectedDiagnosisName = this.itemDiaDetail.diagnosisName;
          this.disableAll = false;
          this.showonsetnumber = false;
          this.showDate = false;
        });
    } else if (this.itemDiaDetail.isresolve == true) {
      this.diagnosisDetailRecordingservice
        .getDiagnosisdetailrecording(this.itemDiaDetail.id)
        .then((response: any) => {
          this.itemDiaDetail = response;
          this.selectedDiagnosisName = this.itemDiaDetail.diagnosisName;
          if (this.itemDiaDetail.onsetDate == "0001-01-01T00:00:00") {
            this.itemDiaDetail.onsetDate = null;
          }
          if (this.itemDiaDetail.resolvedDate == "0001-01-01T00:00:00") {
            this.itemDiaDetail.resolvedDate = null;
          }
          this.disableAll = true;
          this.showonsetnumber = true;
          this.itemDiaDetail.onsetDate = null;
          this.showDate = true;
          this.itemDiaDetail.onsetNumber = 0;
          this.formGroup.controls["Onsetdate"].disable();
          // this.itemDiaDetail.isresolve = false;
        });
    } else {
      this.itemDiaDetail = new DiagnosisdetailModel();
      if (this.latestItem) {
        this.itemDiaDetail.patientId = this.latestItem.patientId;
        this.itemDiaDetail.visitNumberId = this.latestItem.visitNumberId;
        this.itemDiaDetail.appointmentId = this.latestItem.appointmentId;
        this.itemDiaDetail.visitTypeId = this.latestItem.visitTypeId;
        this.itemDiaDetail.doctorId = this.latestItem.doctorId;
        this.itemDiaDetail.provider = this.latestItem.doctorId;
      } else {
        this.itemDiaDetail.patientId = this.pid;
        this.itemDiaDetail.visitNumberId = this.vnid;
        this.itemDiaDetail.appointmentId = this.appid;
        this.itemDiaDetail.visitTypeId = this.vtid;
        this.itemDiaDetail.provider = this.provider;
      }
      this.itemDiaDetail.problemStatus = "ACTIVE";
      this.itemDiaDetail.classification = "MEDICAL";
      this.itemDiaDetail.diagnosisStage = "PROVISIONALDIAGNOSIS";
      this.onstatusSelection(this.itemDiaDetail.problemStatus);
      this.syncDiagnosisDetailControls();
    }
    if (this.itemDiaDetail.onsetNumber.toString() === "0")
      this.itemDiaDetail.onsetNumber = undefined;
    if (this.itemDiaDetail.resolvedNumber.toString() === "0")
      this.itemDiaDetail.resolvedNumber = undefined;
  }

  checkResolvedDate(fg: any): ValidatorFn {
    return (formGroup: FormGroup) => {
      const resolveddate = formGroup.controls["Resolveddate"].value;

      if (resolveddate) {
        formGroup.controls["ResolvedNumber"].disable();
        formGroup.controls["ResolvedNumber"].clearValidators();
      } else {
        formGroup.controls["ResolvedNumber"].enable();
        formGroup.controls["ResolvedNumber"].setValidators([
          Validators.required,
        ]);
      }
      return null;
    };
    // return (group: FormGroup): {[key: string]: any} => {
    //   const target = group.controls[targetKey];
    //   const toMatch = group.controls[toMatchKey];
    //   if(target.touched && toMatch.touched) {
    //     const isMatch = target.value === toMatch.value;
    //     // set equal value error on dirty controls
    //     if(!isMatch && target.valid && toMatch.valid) {
    //       toMatch.setErrors({equalValue: targetKey});
    //       const message = targetKey + ' != ' + toMatchKey;
    //       return {'equalValue': message};
    //     }
    //     if (isMatch && toMatch.hasError('equalValue')) {
    //       toMatch.setErrors(null);
    //     }
    //   }

    //   return null;
    // };
  }

  getRanking() {
    for (let i = 1; i <= this.diagnosisDataList.length; i++) {
      this.rankingData.push({
        id: i.toString(),
        displayName: i.toString(),
        name: i.toString(),
      });
    }
  }
  formatter(value: any) {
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
              resolve(this.diagnosisFilterData);
              return this.diagnosisFilterData;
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
      Promise.all<any>([this.sharedService.getdiagnosisData(term)]).then(
        function (response) {
          current.diagnosisFilterData = response[0];
          resolve();
        }
      );
    });
  }

  // private BindMasterData(term): Promise<void> {
  //   this.diagnosisFilterData = [];
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<any>([
  //       this.diagnosisService.fetchOdata("tolower(description) eq tolower('" + term + "') or contains(tolower((code)),tolower('" + term + "'))", "id,displayName,description,code,freeText"),
  //       this.diagnosisService.fetchOdata("startswith(tolower(name),tolower('" + term + "')) or contains(tolower((code)),tolower('" + term + "'))", "id,displayName,description,code,freeText"),
  //       this.diagnosisService.fetchOdata("contains(tolower(description), '" + " " + term + " " + "')or contains(tolower((code)),tolower('" + term + "'))", "id,displayName,description,code,freeText"),
  //       this.diagnosisService.fetchOdata("contains(tolower(description),tolower('" + term + "'))or contains(tolower((code)),tolower('" + term + "'))", "id,displayName,description,code,freeText")
  //     ]).then(function (response) {
  //       var eqData = response[0].value.filter(x => x.freeText == false);
  //       var startwithData = response[1].value.filter(x => x.freeText == false);
  //       var exactdata = response[2].value.filter(x => x.freeText == false);
  //       var containsdata = response[3].value.filter(x => x.freeText == false);
  //       eqData.sort((a, b) => (a.displayName < b.displayName ? -1 : 1));
  //       startwithData.sort((a, b) => (a.displayName < b.displayName ? -1 : 1));
  //       exactdata.sort((a, b) => (a.displayName < b.displayName ? -1 : 1));
  //       containsdata.sort((a, b) => (a.displayName < b.displayName ? -1 : 1));
  //       eqData.forEach(element => {
  //         element.displayName = element.description += '  (' + (element.code) + ')'
  //         element.name = element.description
  //         current.diagnosisFilterData.push(element);
  //       });
  //       startwithData.forEach(element => {
  //         element.displayName = element.description += '  (' + (element.code) + ')'
  //         element.name = element.description
  //         if (current.diagnosisFilterData.filter(f => f.id == element.id).length == 0) {
  //           current.diagnosisFilterData.push(element);
  //         }
  //       });
  //       exactdata.forEach(element => {
  //         element.displayName = element.description += '  (' + (element.code) + ')'
  //         element.name = element.description
  //         if (current.diagnosisFilterData.filter(f => f.id == element.id).length == 0) {
  //           current.diagnosisFilterData.push(element);
  //         }
  //       });
  //       containsdata.forEach(element => {
  //         element.displayName = element.description += '  (' + (element.code) + ')'
  //         element.name = element.description
  //         if (current.diagnosisFilterData.filter(f => f.id == element.id).length == 0) {
  //           current.diagnosisFilterData.push(element);
  //         }
  //       });
  //       resolve();
  //     });
  //   });
  // }

  public onDiagnosischange(event) {
    this.itemDiaDetail.diagnosisName = event.item.name;
    this.itemDiaDetail.displayAs = event.item.name;
    this.itemDiaDetail.diagnosisId = event.item.id;
    this.itemDiaDetail.diagnosisCode = event.item.code;
    this.itemDiaDetail.terminology = event.item.terminologyId;
    this.selectedDiagnosisName = event.item.name;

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

  onDiagnosisBlur(event) {
    this.itemDiaDetail.displayAs = event.target.value;
  }

  swalPrecautionAlert(message) {
    Swal.fire(message);
  }

  public onFreeTextChange(itemDiaDetail) {
    this.itemDiaDetail.freeText = !itemDiaDetail.freeText;
  }
  public onProviderSelection(id) {
    this.itemDiaDetail.provider = id;
    this.syncDiagnosisDetailControls();
  }
  public onOnsetTypeSelection(id) {
    this.itemDiaDetail.onsetDateType = id;
    if (this.itemDiaDetail.onsetDateType === "EXACT") {
      this.showDate = true;
      this.itemDiaDetail.onsetNumber = 0;
      this.formGroup.controls["Duration"].disable();
      this.formGroup.get("Onsetdate").setValidators([Validators.required]);
    } else {
      this.showDate = false;
      this.formGroup.controls["Onsetdate"].setValidators(null);
    }

    if (this.itemDiaDetail.onsetDateType === "APPROXIMATE") {
      this.itemDiaDetail.onsetNumber = null;
      this.itemDiaDetail.onsetDuration = null;
      this.showonsetnumber = true;
      this.formGroup.controls["Duration"].enable();
      this.formGroup.controls["Onsetdate"].disable();
      // this.formGroup.controls["Duration"].enable();
      this.dateonset.disabled = true;
      this.formGroup.get("OnsetNumber").setValidators([Validators.required]);
      this.itemDiaDetail.onsetDate = null;
    } else {
      this.showonsetnumber = false;
      this.dateonset.disabled = false;
      this.formGroup.controls["Duration"].disable();
      this.formGroup.controls["Onsetdate"].enable();
      this.formGroup.controls["OnsetNumber"].setValidators(null);
      // this.formGroup.controls["Duration"].disable();
    }
    if (!id) {
      this.showonsetnumber = true;
      this.formGroup.controls["Onsetdate"].disable();
    }

    this.formGroup.updateValueAndValidity();
  }
  public onDiagnosisTypeSelection(id) {
    this.itemDiaDetail.diagnosisType = id;
    this.syncDiagnosisDetailControls();
  }
  public onDiagnosisStageTypeSelection(id) {
    this.itemDiaDetail.diagnosisStage = id;
    this.syncDiagnosisDetailControls();
  }
  public onRankingSelection(id) {
    this.itemDiaDetail.ranking = id;
  }
  public onclassificationSelection(id) {
    this.itemDiaDetail.classification = id;
    this.syncDiagnosisDetailControls();
  }
  public onstatusSelection(id) {
    this.itemDiaDetail.problemStatus = id;
    this.syncDiagnosisDetailControls();
    if (this.itemDiaDetail.problemStatus === "RESOLVED") {
      this.showresolvedDate = true;
      //// this.formGroup.controls["Comments"].enable();
      this.formGroup.controls["ResolvedNumber"].enable();
      this.formGroup.controls["Resolveddate"].enable();
      this.formGroup.controls["ProblemStatus"].enable();
      this.formGroup.controls["Resolveddate"].setValidators([
        Validators.required,
      ]);
      this.formGroup.controls["ResolvedNumber"].setValidators([
        Validators.required,
      ]);
      ////this.formGroup.controls["Comments"].setValidators([Validators.required]);
      this.changeState();
    } else if (this.itemDiaDetail.problemStatus === "ACTIVE") {
      ////  this.formGroup.controls["Comments"].disable();
      this.formGroup.controls["ResolvedNumber"].disable();
      this.formGroup.controls["Resolveddate"].disable();
      if (this.itemDiaDetail.onsetDateType == "APPROXIMATE") {
        this.formGroup.controls["Duration"].enable();
      } else {
        this.formGroup.controls["Duration"].disable();
      }

      this.changeState();
    } else {
      this.showresolvedDate = false;
      this.formGroup.controls["Resolveddate"].setValidators(null);
      this.formGroup.controls["ResolvedNumber"].setValidators(null);
      /////  this.formGroup.controls["Comments"].setValidators(null);
    }

    this.formGroup.updateValueAndValidity();
  }
  public onDurationSelection(id) {
    this.itemDiaDetail.onsetDuration = id;
    this.syncDiagnosisDetailControls();
  }
  public onResolvedDurationSelection(id) {
    this.itemDiaDetail.resolvedDuration = id;
    this.syncDiagnosisDetailControls();
  }
  // public onOnsetnumberchange(id) {
  //   if(this.itemDiaDetail.onsetNumber != 0) {
  //     this.disabled = true;
  //     this.formGroup.get("Duration").setValidators([Validators.required]);
  //   } else {
  //     this.disabled = false;
  //     this.formGroup.get("Duration").setValidators(null);
  //   }
  //   this.formGroup.updateValueAndValidity();
  // }
  public onResolvednumberchange(id) {
    if (this.itemDiaDetail.resolvedNumber != 0) {
      this.disabled2 = true;
      this.formGroup
        .get("ResolvedDuration")
        .setValidators([Validators.required]);
    } else {
      this.disabled2 = false;
      this.formGroup.get("ResolvedDuration").setValidators(null);
    }
    this.formGroup.updateValueAndValidity();
  }
  onDateChange(datevalue, fieldName) {
    if (fieldName === "date") {
      this.itemDiaDetail.createDate = datevalue;
    }
    if (fieldName === "Onsetdate") {
      //this.itemDiaDetail.onsetDate = moment().utc(datevalue);
      this.itemDiaDetail.onsetDate = this.datepipe.transform(datevalue);
    }
    if (fieldName === "Resolveddate") {
      //this.itemDiaDetail.resolvedDate = moment().utc(datevalue);
      this.itemDiaDetail.resolvedDate = this.datepipe.transform(datevalue);
      if (!this.formGroup.controls["Resolveddate"].value) {
        // this.itemDiaDetail.resolvedDate = moment().utc(datevalue);
        this.itemDiaDetail.resolvedDate = this.datepipe.transform(datevalue);
        this.disableResolve = false;
        this.formGroup.controls["ResolvedNumber"].setValidators([
          Validators.required,
        ]);
      } else {
        this.disableResolve = true;
        this.formGroup.controls["ResolvedNumber"].setErrors(null);
      }
      this.formGroup.updateValueAndValidity();
      // this.itemDiaDetail.resolvedDate = datevalue;
      // if(this.itemDiaDetail.resolvedDate) {
      //   //this.itemDiaDetail.resolvedDate = datevalue;
      //   this.disableResolve = true;
      //   this.formGroup.controls["ResolvedNumber"].clearValidators();
      //   //this.formGroup.controls["ResolvedNumber"].disable();
      // } else {
      //   this.formGroup.controls["ResolvedNumber"].setValidators([Validators.required]);
      //   //this.formGroup.controls["ResolvedNumber"].enable();
      //   this.disableResolve = false;
      // }
      // this.formGroup.updateValueAndValidity();
    }
  }
  ConditionalValidation() {
    if (
      this.itemDiaDetail.resolvedDate == null ||
      this.itemDiaDetail.resolvedDate == undefined
    ) {
      this.disableResolve = false;
      this.formGroup.controls["ResolvedNumber"].setValidators([
        Validators.required,
      ]);
    } else {
      this.disableResolve = true;
      this.formGroup.controls["ResolvedNumber"].clearValidators();
    }
    this.formGroup.updateValueAndValidity();
  }

  IsValidDate(inputDate, fcName) {
    var currDate = moment();
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
      }
      if (dateobj >= currDate && dateobj.isValid() === true && inputDate) {
        this.formGroup.controls[fcName].setErrors({ CustomError: true });
      }
    } catch { }
  }

  save(event: any, isClose?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);
    this.ValidationFrom();
    this.formGroup.markAllAsTouched();
    if (this.itemDiaDetail.onsetNumber == 0) {
      this.formGroup.controls["OnsetNumber"].setErrors(null);
      this.formGroup.updateValueAndValidity();
    }
    if (!this.latestItem && !this.itemDiaDetail.patientId) {
      {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Patientrecord")
        );
      }
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    this.submitted = true;
    this.itemDiaDetail.createDate = moment();
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.itemDiaDetail.recordedBy = decoded.idp;
    this.itemDiaDetail.lastReviewed = moment();
    if (this.itemDiaDetail.onsetDate)
      this.IsValidDate(this.itemDiaDetail.onsetDate, "Onsetdate");
    if (this.itemDiaDetail.resolvedDate)
      this.IsValidDate(this.itemDiaDetail.resolvedDate, "Resolved");
    if (this.latestItem) {
      this.itemDiaDetail.patientId = this.latestItem.patientId;
      this.itemDiaDetail.visitNumberId = this.latestItem.visitNumberId;
      this.itemDiaDetail.appointmentId = this.latestItem.appointmentId;
      this.itemDiaDetail.visitTypeId = this.latestItem.visitTypeId;
      this.itemDiaDetail.doctorId = this.latestItem.doctorId;
      this.itemDiaDetail.facilityId = this.latestItem.facilityId;
    }
    // if(!this.itemDiaDetail.diagnosisId) {
    //   this.formGroup.controls["Diagnosis"].setErrors({ 'required': true });
    //   this.formGroup.updateValueAndValidity();

    // }
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (this.itemDiaDetail.freeText) {
      this.itemDiagnosisModel.freeText = true;
      this.itemDiagnosisModel.terminologyId = this.terminologyIdData[0].id;
      this.itemDiagnosisModel.property = this.PropertyTypeData[0].id;
      this.itemDiagnosisModel.hierarchyLevel = 1;
      this.itemDiagnosisModel.description = this.itemDiaDetail.diagnosisName;

      this.itemDiagnosisModel.description = this.itemDiaDetail.displayAs;
      this.itemDiagnosisModel.status = "ACTIVE";

      if (this.itemDiaDetail.diagnosisId) {
        this.diagnosisService
          .fetchOdata("id eq " + this.itemDiaDetail.diagnosisId, "code")
          .then((response: any) => {
            this.itemDiagnosisModel.id = this.itemDiaDetail.diagnosisId;
            this.itemDiagnosisModel.code = response.value[0].code;
            this.itemDiagnosisModel.terminologyId =
              this.terminologyIdData[0].id;
            this.itemDiagnosisModel.tenantId = this.itemDiaDetail.tenantId;
            this.diagnosisService.update(this.itemDiagnosisModel).then(() => {
              this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
              this.createitemDiaDetail(isClose, isSaveNext);
              this.formGroup.markAsUntouched();
              if (isClose || isSaveNext) {
                setTimeout(() => {
                  this.clear();
                  this.onBackClick(null, isClose, isSaveNext);
                }, 100);
              }
              // this.formValidationService.showSuccessToast(
              //   this.translationService.translate("Common.UpdateMsg")
              // );
              // this.clear();
            });
          });
      } else {
        this.itemDiagnosisModel.code = "Auto generated";
        this.itemDiagnosisModel.id = Guid.create().toString();
        this.diagnosisService
          .create(this.itemDiagnosisModel)
          .then(async (data: any) => {
            this.itemDiagnosisModel = data;
            // this.itemDiaDetail.diagnosisId = data.id;
            this.itemDiaDetail.diagnosisId = this.itemDiagnosisModel.id;
            this.itemDiaDetail.diagnosisCode = this.itemDiagnosisModel.code;
            this.itemDiaDetail.terminology =
              this.itemDiagnosisModel.terminologyId;
            this.createitemDiaDetail(isClose, isSaveNext);
          });
      }
    } else {
      this.itemDiaDetail.freeText = false;

      if (!this.itemDiagnosisModel.freeText) {
        this.diagnosisService
          .fetchOdata("id eq " + this.itemDiaDetail.diagnosisId, "")
          .then((response: any) => {
            if (response.value.length > 0) {
              const matchingControl = this.formGroup.controls["Problem"];
              matchingControl.setErrors({ mustMatch: true });
              this.formGroup.updateValueAndValidity();
              (button as HTMLElement).removeAttribute("disabled");
              return;
            }
          });
        this.createitemDiaDetail(isClose, isSaveNext);
      } else {
        this.createitemDiaDetail(isClose, isSaveNext);
      }
    }
  }

  createitemDiaDetail(isClose, isSaveNext) {
    if (
      this.itemDiaDetail.onsetNumber == undefined ||
      this.itemDiaDetail.onsetNumber == null ||
      this.itemDiaDetail.onsetNumber.toString() == ""
    ) {
      this.itemDiaDetail.onsetNumber = 0;
    }

    if (this.itemDiaDetail.id) {
      this.diagnosisDetailRecordingservice.update(this.itemDiaDetail).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onNewRowDiagnosisDetailAdd.emit(this.itemDiaDetail);
          if (this.latestItem) {
            this.clear();
          }
          // if(isColse || isSaveNext) {
          //   this.onBackClick(null, isColse, isSaveNext);
          // }
          if (isClose || isSaveNext) {
            this.onBackClick(event, isClose, isSaveNext);
          }
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.itemDiagnosisModel.id = this.itemDiaDetail.diagnosisId;
      this.diagnosisDetailRecordingservice.create(this.itemDiaDetail).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.item.push(this.itemDiaDetail);
          this.onNewRowDiagnosisDetailAdd.emit(this.itemDiaDetail);
          if (this.latestItem) {
            this.clear();
          }
          if (isClose || isSaveNext) {
            this.onBackClick(null, isClose, isSaveNext);
          }
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
    // });
  }

  clear() {
    this.selectedDiagnosisName = "";
    this.itemDiagnosisModel.description = "";
    this.itemDiaDetail.displayAs = "";
    this.itemDiaDetail.name = "";
    this.itemDiaDetail.diagnosisName = "";
    this.itemDiaDetail.displayName = "";
    this.itemDiaDetail = new DiagnosisdetailModel();
    this.itemDiaDetail.problemStatus = "ACTIVE";
    this.itemDiaDetail.classification = "MEDICAL";
    this.itemDiaDetail.diagnosisStage = "PROVISIONALDIAGNOSIS";
    this.itemDiaDetail.provider = this.latestItem.doctorId;
    this.itemDiaDetail.diagnosisId = "";
    this.disabled = false;
    this.disabled2 = false;
    this.isOpen = false;
    this.showDate = false;
    this.showonsetnumber = true;
    this.formGroup.controls["Onsetdate"].setValidators(null);
    this.formGroup.controls["Diagnosis"].setValidators(null);
    this.formGroup.controls["Diagnosis"].setErrors(null);
    this.formGroup.controls["ResolvedDuration"].setErrors(null);
    this.formGroup.controls["ResolvedDuration"].setValidators(null);
    this.disableresolvedate = true;
    this.formGroup.enable();
    //// this.formGroup.controls["Comments"].disable();
    this.formGroup.controls["ResolvedNumber"].disable();
    this.formGroup.controls["Resolveddate"].disable();
    this.formGroup.controls["Onsetdate"].disable();
    this.formGroup.controls["Diagnosis"].setValue("");
    this.onstatusSelection(this.itemDiaDetail.problemStatus);
    this.syncDiagnosisDetailControls();
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
    this.diagnosisDetailTableComponent.ngOnInit();
  }

  backToList() {
    this.modalService.dismissAll();
  }

  onBackClick(event, isColse, isSaveNext) {
    // this.itemDiaDetail = new DiagnosisdetailModel();
    this.IsEditMode = false;
    if (this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
      this.item[this.edititemIndex].isView = false;
    }
    this.modalService.dismissAll();
    this.clear();
    if (!isSaveNext) {
      this.onCancelClick.emit("diagnosisandproblemlistreviewandrecording");
    } else {
      this.onCancelClick.emit({
        portletName: "diagnosisandproblemlistreviewandrecording",
        saveAndNext: true,
      });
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
  public openDiagnosis(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
        this.item = [];
      },
      () => { }
    );
  }

  onDiagnosisSelect(event: any) {
    this.diagnosisService.getDiagnosis(event.id).then((response) => {
      this.itemDiaDetail.diagnosisName = response.description;
      this.itemDiaDetail.diagnosisId = response.id;
      this.selectedDiagnosisName =
        response.description + " (" + response.code + ")";
      this.itemDiaDetail.diagnosisCode = response.code;
      this.itemDiaDetail.terminology = response.terminologyId;
      this.itemDiaDetail.displayAs =
        response.description + " (" + response.code + ")";
      this.modalReference.close();
      this.search(event.description);
    });
  }

  getdiagnosis(name) {
    this.diagnosisService.getDiagnosis(name).then((response) => {
      this.itemDiaDetail.diagnosisName = response.description;
    });
  }
  onCancel() {
    this.modalReference.close();
  }

  onTextValueChange(field) {
    this.itemDiaDetail[field.text] = field.value;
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
      //if (this.itemDiaDetail.onsetNumber != 0)
      if (this.itemDiaDetail.onsetNumber < 0 || field.value < 0)
        this.disabled = true;
    } else {
      this.disabled = false;
      this.itemDiaDetail.onsetDuration = "";
    }
    this.ValidationFrom();
  }

  onTextValueChange2(field) {
    this.itemDiaDetail[field.text] = field.value;
    if (field.text == "resolvednumber") {
      this.onValueResolvedNumber(field);
    }
  }
  onValueResolvedNumber(field) {
    this.itemDiaDetail.resolvedNumber = field.value;
    if (
      field.text == "resolvednumber" &&
      field.value != "" &&
      field.value != undefined &&
      field.value != null
    ) {
      if (this.itemDiaDetail.resolvedNumber != 0) {
        this.disableResolve = true;
        this.disabled2 = false;
        this.formGroup.controls["ResolvedDuration"].enable();
      } else {
        this.disabled2 = true;
        this.disableResolve = false;
        this.formGroup.controls["ResolvedDuration"].disable();
      }
    } else {
      this.disabled2 = true;
      this.itemDiaDetail.resolvedDuration = "";
    }
    this.ValidationFrom();
  }
  onTextAreaValueChange(field) {
    this.itemDiaDetail[field.text] = field.value;
  }

  ValidationFrom() {
    if (
      this.itemDiaDetail.onsetNumber != null &&
      this.itemDiaDetail.onsetNumber != undefined &&
      this.itemDiaDetail.onsetNumber !== 0
    ) {
      this.disabled = true;
      if (
        this.itemDiaDetail.onsetDuration == null ||
        this.itemDiaDetail.onsetDuration == "" ||
        this.itemDiaDetail.onsetDuration == undefined
      )
        this.formGroup.controls["Duration"].setErrors({ required: true });
      else this.formGroup.controls["Duration"].setErrors(null);
    }

    if (this.itemDiaDetail.resolvedNumber) {
      this.disabled2 = true;

      if (
        this.itemDiaDetail.resolvedDuration &&
        this.itemDiaDetail.resolvedDuration ==
        "00000000-0000-0000-0000-000000000000"
      )
        this.formGroup.controls["ResolvedDuration"].setErrors({
          required: true,
        });
      else this.formGroup.controls["ResolvedDuration"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }
  onResolve(event) {
    this.itemDiaDetail.resolvedDate = event;
    if (this.itemDiaDetail.resolvedDate) {
      this.disableResolve = true;
      this.formGroup.controls["ResolvedNumber"].clearValidators();
    } else {
      this.formGroup.controls["ResolvedNumber"].setValidators([
        Validators.required,
      ]);
      this.disableResolve = false;
    }
    this.formGroup.updateValueAndValidity();
  }

  changeState(): void {
    this.isOpen = !this.isOpen;
    this.moreField === "ProblemDetail.Details"
      ? (this.moreField = "ProblemDetail.Hide")
      : (this.moreField = "ProblemDetail.Details");
  }
  onDiagnosisDetailEdit(event: any) {
    this.itemDiaDetail = event;
    this.syncDiagnosisDetailControls();
    this.diagnosisService.getDiagnosis(event.diagnosisId).then((response) => {
      if (response.freeText == false) {
        this.itemDiaDetail.diagnosisName = response.description +=
          "  (" + response.code + ")";
        this.itemDiaDetail.diagnosisId = response.id;
        this.selectedDiagnosisName = response.description;
        this.itemDiaDetail.terminology = response.terminologyId;
      } else {
        this.itemDiaDetail.diagnosisName = response.description;
        this.itemDiaDetail.diagnosisId = response.id;
        this.selectedDiagnosisName = response.description;
        this.itemDiaDetail.terminology = response.terminologyId;
      }
    });

    if (this.itemDiaDetail.isView) {
      this.formGroup.disable();
      this.formGroup.disabled;
      this.disableAll = true;
      this.disableresolvedate = true;
      this.showonsetnumber = true;
      this.itemDiaDetail.onsetDate = null;
    } else if (this.itemDiaDetail.isresolve) {
      this.disableresolvedate = false;
      this.formGroup.disable();
      this.changeState();
      this.itemDiaDetail.resolvedDate = moment();
      if (this.itemDiaDetail.resolvedNumber == 0)
        this.itemDiaDetail.resolvedNumber = 1;

      this.onstatusSelection("RESOLVED");
      this.syncDiagnosisDetailControls();
      this.formGroup.controls["Comments"].enable();
      this.formGroup.controls["ResolvedNumber"].enable();
      this.formGroup.controls["Resolveddate"].enable();
      this.formGroup.controls["ProblemStatus"].enable();
    } else {
      this.disableAll = false;
      this.disableresolvedate = true;
      this.formGroup.enable();
      /////this.formGroup.controls["Comments"].disable();
      this.formGroup.controls["ResolvedNumber"].disable();
      this.formGroup.controls["Resolveddate"].disable();
      this.formGroup.controls["Duration"].disable();

      this.onstatusSelection(this.itemDiaDetail.problemStatus);
      this.syncDiagnosisDetailControls();
    }

    this.formGroup.updateValueAndValidity();
  }
  ConditionalValidationFromControll() {
    if (this.isOpen) {
      this.formGroup.controls["Provider"].setValidators([Validators.required]);
      this.formGroup.controls["DiagnosisType"].setValidators([
        Validators.required,
      ]);
    } else {
      this.formGroup.controls["Provider"].setValidators(null);
      this.formGroup.controls["DiagnosisType"].setValidators(null);
    }
    this.formGroup.updateValueAndValidity();
  }
  public ondisplaySelection(id) {
    this.itemDiaDetail.display = id;
    this.syncDiagnosisDetailControls();
    this.visitNumberId = this.itemDiaDetail.visitNumberId;
    this.appointmentId = this.itemDiaDetail.appointmentId;
    if (this.itemDiaDetail.display === "ALLVISITS") {
      this.diagnosisDetailTableComponent.visitNumberId = "";
      this.diagnosisDetailTableComponent.appointmentId =
        "00000000-0000-0000-0000-000000000000";
      this.diagnosisDetailTableComponent.latestItem.statusDisplay = "";
      this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
    } else if (this.itemDiaDetail.display === "CURRENTVISITS") {
      this.diagnosisDetailTableComponent.latestItem.statusDisplay = "";
      this.diagnosisDetailTableComponent.visitNumberId =
        this.latestItem.visitNumberId;
      this.diagnosisDetailTableComponent.appointmentId =
        this.latestItem.appointmentId;
      this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
    } else {
      this.diagnosisDetailTableComponent.latestItem.statusDisplay = "NONACTIVE";
      this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
    }
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}

