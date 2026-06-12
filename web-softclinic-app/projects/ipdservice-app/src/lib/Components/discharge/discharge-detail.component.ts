import {
  Component,
  EventEmitter,
  HostListener,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  AbstractControl,
  ValidationErrors,
} from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  RegexModel,
  ResourceTranslationService,
} from "pck-general-components";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/SharedService";
import {
  Discharge,
  DischargeBillClearanceDetailModel,
  DischargeDeathDetailModel,
  DischargeDetailModel,
  DischargePhysicalDischargeDetailModel,
  DischargeRemarksModel,
} from "../../models/discharge-model";
import { DischargeService } from "../../services/discharge-service";
import jwt_decode from "jwt-decode";
import { DatePipe } from "@angular/common";
import { RejectedResponse } from "pck-api";
import { DirectAdmissionService } from "../../services/directadmission-service";
import { DomSanitizer } from "@angular/platform-browser";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  map,
  filter,
} from "rxjs/operators";
import { DischargeRemarksComponent } from "./discharge-remarks/discharge-remarks.component";
import { DischargeDeathComponent } from "./discharge-death/discharge-death.component";
import moment from "moment";
import { Location } from "@angular/common";

@Component({
  selector: "ipd-discharge-detail",
  templateUrl: "./discharge-detail.component.html",
  styleUrls: ["./discharge-detail.component.scss"],
})
export class DischargeDetailComponent implements OnInit {
  @ViewChild("dischargeType", { static: true })
  private dischargeType: MatSelectComponent;
  @ViewChild("ipdDischargeRemarks", { static: true })
  private ipdDischargeRemarks: DischargeRemarksComponent;
  @ViewChild("ipdDeath", { static: true })
  private ipdDeath: DischargeDeathComponent;
  formGroup: FormGroup;
  item: Discharge = new Discharge();
  submitted = false;
  dischargeremark: string;
  document: string;
  deathdetail: string;
  pharmacy: string;
  billclearance: string;
  physicaldischarge: string;
  referredByName: string;
  searchFailed = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  isEnableName: boolean = false;
  isDischargeType: string = "Normal";
  modalReference: NgbModalRef;
  ptrn: RegexModel = new RegexModel();
  isRemoveInvioce: boolean = false;

  patientData: any[] = [];
  ReferredBData: CommonDropdownModel[] = [];
  wardData: CommonDropdownModel[] = [];
  gemderData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  dischargeTypeData: CommonDropdownModel[] = [];
  patientListData: any;
  public disDate: Date;
  public admDate: Date;
  patientId: any;
  itemPatient: Discharge = new Discharge();
  patientstagedate: CommonDropdownModel[];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public sharedservice: SharedService,
    private modalService: NgbModal,
    private dischargeService: DischargeService,
    private directAdmissionService: DirectAdmissionService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService,
    private location: Location,
  ) { }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector(
        "button.btn-add.professional-btn",
      ) as HTMLElement;
      if (saveButton) saveButton.click();
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toLowerCase() === "x"
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
  }

  ngOnInit(): void {
    this.dischargeService
      .fetch_Enum("PatientDischargeStages")
      .then((response) => {
        this.patientstagedate = response;
      });
    this.route.params.subscribe((params) => {
      console.log(params);
      var id = params["id"];
      this.patientId = params["patientId"];
      if (id) {
        this.dischargeService.getDischargeById(id).then((response) => {
          this.isEnableName = true;
          this.itemPatient = response;
          this.editItemResponse(response, "edit");
          if (this.item.dischargeDate) {
            var _date = new Date(this.item.dischargeDate);
            this.item.dischargeTime =
              ("0" + _date.getHours()).slice(-2) +
              ":" +
              ("0" + _date.getMinutes()).slice(-2);
          }

          this.ipdDischargeRemarks.visibleLamaDamaAbscond(
            this.item.dischargeType,
          );
        });
      } else {
        this.AssignBlankModel();
        this.BindDischargeDetail();
        this.item.dischargeType = "NORMAL";
        this.item.dischargeDate = new Date();
        var _time = new Date();
        this.item.dischargeTime =
          (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
          ":" +
          (_time.getMinutes() < 10
            ? "0" + _time.getMinutes()
            : _time.getMinutes());
        this.patchDischargeHeaderFromItem();
        if (this.item.dischargeType) {
          this.selectChangeHandler(this.item.dischargeType);
        }
      }
    });

    this.Bindformgroup();
    this.dischargeremark = this.translationService.translate(
      "PatientDischarge.DischargeRemark",
    );
    this.deathdetail = this.translationService.translate(
      "PatientDischarge.DeathDischarge",
    );
    this.pharmacy = this.translationService.translate(
      "PatientDischarge.PharmacyServices",
    );
    this.billclearance = this.translationService.translate(
      "PatientDischarge.BillClearance",
    );
    this.physicaldischarge = this.translationService.translate(
      "PatientDischarge.PhysicalDischarge",
    );
    this.document = this.translationService.translate(
      "AdmissionList.Documents",
    );

    this.sharedservice
      .getReferralss("", "name,displayName,id,referredBy")
      .then((response: any) => {
        this.ReferredBData = response.value;
      });

    this.dischargeService
      .fetch_Enum("PatientDischargeTypes")
      .then((response) => {
        this.dischargeTypeData = response;
        this.dischargeType.setDataSource(response);
        this.patchDischargeHeaderFromItem();
        if (this.item?.dischargeType) {
          this.selectChangeHandler(this.item.dischargeType);
        }
      });

    this.dischargeService
      .fetch_Enum("PatientDischargeStages")
      .then((response) => {
        this.patientstagedate = response;
      });

    this.dischargeService.getAdmittedPatientList().then((response: any) => {
      var pateintIds = response.map((x) => x.patientId);
      this.getPatientData(pateintIds).then(() => {
        this.patientListData = [];
        response.forEach((element: Discharge) => {
          const patientinfo = this.patientData.find(
            (x) => x.id === element.patientId,
          );
          patientinfo.dob = this.common.CalculateAgeGender(
            patientinfo.dob,
            patientinfo.gender,
            false,
          );
          if (patientinfo) {
            element.patientName = patientinfo.displayName;
            element.patientCRcode = patientinfo.code;
            element.mobileNo = patientinfo.patientContactDetails[0]["mobileNo"];
            element.dob = patientinfo.dob;
            element.gender = patientinfo.gender;
            element.pcode = patientinfo.code;
          }
          this.patientListData.push(response);
        });
      });
    });
  }

  BindDischargeDetail() {
    this.dischargeService
      .fetch_Enum("PatientDischargeStages")
      .then((response) => {
        var i = 0;
        response.forEach((res) => {
          var dischargeDetailModel: DischargeDetailModel =
            new DischargeDetailModel();
          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          dischargeDetailModel.isChecked = false;
          dischargeDetailModel.keyIndex = i + 1;
          dischargeDetailModel.detailKey = res.id;
          dischargeDetailModel.detailkeyId = res.displayName;
          dischargeDetailModel.dischageDatetime = moment(new Date()).utc(true);
          dischargeDetailModel.dischagedisplayDatetime =
            this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
          dischargeDetailModel.dischageInitiatedByName = decoded.idp;
          dischargeDetailModel.dischageInitiatedBy =
            this.common.getTokenValue("UserId");
          this.item.dischargeDetailModel.push(dischargeDetailModel);
          i = i + 1;
        });
      });
  }

  editItemResponse(response: any, type: any) {
    this.item = response;
    this.item.dischargeDetailModel.sort((a, b) => a.keyIndex - b.keyIndex);
    if (this.item.dischargeType) {
      this.selectChangeHandler(this.item.dischargeType);
    }

    if (this.item.patientId) {
      this.GetPatientDetail(this.item.patientId);
    }
    this.CallBackGetSelectPatientId(this.item.id);
    if (!this.item.dischargeDetailModel) {
      this.item.dischargeDetailModel = [];
    }
    if (!this.item.dischargeDeathDetailModel) {
      this.item.dischargeDeathDetailModel = new DischargeDeathDetailModel();
    }
    if (!this.item.dischargeBillClearanceDetailModel) {
      this.item.dischargeBillClearanceDetailModel =
        new DischargeBillClearanceDetailModel();
    }
    if (!this.item.dischargePhysicalDischargeDetailModel) {
      this.item.dischargePhysicalDischargeDetailModel =
        new DischargePhysicalDischargeDetailModel();
    }
    if (!this.item.dischargeRemarksModel) {
      this.item.dischargeRemarksModel = new DischargeRemarksModel();
    }
    if (!this.item.dischargeDocument) {
      this.item.dischargeDocument = [];
    }
    if (this.item.dischargeDate == "0001-01-01T00:00:00") {
      this.item.dischargeDate = new Date();
      var _time = new Date();
      this.item.dischargeTime =
        (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
        ":" +
        (_time.getMinutes() < 10
          ? "0" + _time.getMinutes()
          : _time.getMinutes());
    }

    if (this.item.dischargeDate) {
      var _date = new Date(this.item.dischargeDate);
      this.item.dischargeTime =
        (_date.getHours() < 10 ? "0" + _date.getHours() : _date.getHours()) +
        ":" +
        (_date.getMinutes() < 10
          ? "0" + _date.getMinutes()
          : _date.getMinutes());
      //this.item.dischargeTime = ("0" + _date.getHours()).slice(-2) + ':' + ("0" + _date.getMinutes()).slice(-2);
    }

    if (this.item.dischargeType == null) {
      this.item.dischargeType = "NORMAL";
    }

    if (
      this.item.dischargeDeathDetailModel &&
      this.item.dischargeDeathDetailModel.declarationDate !=
      "0001-01-01T00:00:00"
    ) {
      if (this.item.dischargeDeathDetailModel.declarationDate) {
        var _date = new Date(
          this.item.dischargeDeathDetailModel.declarationDate,
        );
        this.item.dischargeDeathDetailModel.declarationTime =
          (_date.getHours() < 10 ? "0" + _date.getHours() : _date.getHours()) +
          ":" +
          (_date.getMinutes() < 10
            ? "0" + _date.getMinutes()
            : _date.getMinutes());
      }
    } else {
      this.item.dischargeDeathDetailModel.declarationDate = "";
    }

    if (
      this.item.dischargePhysicalDischargeDetailModel.folloupDate ==
      "0001-01-01T00:00:00"
    ) {
      this.item.dischargePhysicalDischargeDetailModel.folloupDate = "";
    }

    if (
      this.item.dischargeRemarksModel &&
      this.item.dischargeRemarksModel.reportedDate != "0001-01-01T00:00:00"
    ) {
      if (this.item.dischargeRemarksModel.reportedDate) {
        var _date = new Date(this.item.dischargeRemarksModel.reportedDate);
        this.item.dischargeRemarksModel.reportedTime =
          (_date.getHours() < 10 ? "0" + _date.getHours() : _date.getHours()) +
          ":" +
          (_date.getMinutes() < 10
            ? "0" + _date.getMinutes()
            : _date.getMinutes());
      }
    } else {
      this.item.dischargeRemarksModel.reportedDate = "";
    }

    if (
      this.item.dischargeDetailModel &&
      this.item.dischargeDetailModel.length > 0
    ) {
      var p = 0;
      this.item.dischargeDetailModel.forEach((res) => {
        var token, decoded;
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        res.keyIndex = p + 1;
        if (res.isChecked) {
          res.dischagedisplayDatetime = this.datepipe.transform(
            res.dischageDatetime,
            this.common.dateTimepipeFormat,
          );
        } else {
          res.dischagedisplayDatetime = this.datepipe.transform(
            new Date(),
            this.common.dateTimepipeFormat,
          );
          res.dischageDatetime = moment(new Date()).utc(true);
        }
        res.dischageInitiatedByName = decoded.idp; //res.dischageInitiatedByName;
        p = p + 1;

        const detailid = this.patientstagedate.find(
          (x) => x.id === res.detailKey,
        );
        if (detailid) {
          res.detailkeyId = detailid.displayName;
        } else {
          this.dischargeService
            .fetch_Enum("PatientDischargeStages")
            .then((response) => {
              this.patientstagedate = response;
            });
        }
      });
    } else {
      this.BindDischargeDetail();
    }

    this.patchDischargeHeaderFromItem();
  }

  /**
   * Discharge date / time / type are bound on `item` for display helpers, but
   * `gc-mask-date-input`, `gc-mat-time`, and `gc-mat-select` also use `fControl`.
   * On add, defaults were only on `item`, so the form stayed empty until patched.
   * After discharge-type options load, patch again so the select can match the value.
   */
  private patchDischargeHeaderFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const dtype = this.item.dischargeType ?? "";
    const ddate = this.toMaskDateString(this.item.dischargeDate);
    const dtime = this.item.dischargeTime ?? "";
    this.formGroup.patchValue(
      {
        dischargeDate: ddate,
        dischargeTime: dtime,
        dischargeType: dtype,
      },
      { emitEvent: false },
    );
  }

  /** gc-mask-date-input expects yyyy-MM-dd string, not a Date object (avoids raw GMT string in the field). */
  private toMaskDateString(value: any): string {
    if (value == null || value === "") {
      return "";
    }
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value.slice(0, 10);
    }
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) {
      return "";
    }
    return this.datepipe.transform(d, "yyyy-MM-dd") ?? "";
  }

  private getPatientData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintIds),
      ]).then(function (response: any) {
        current.patientData = response[0];
        resolve();
      });
    });
  }

  public AssignBlankModel() {
    this.item = new Discharge();
    this.item.dischargeRemarksModel = new DischargeRemarksModel();
    this.item.dischargeDeathDetailModel = new DischargeDeathDetailModel();
    this.item.dischargeBillClearanceDetailModel =
      new DischargeBillClearanceDetailModel();
    this.item.dischargePhysicalDischargeDetailModel =
      new DischargePhysicalDischargeDetailModel();
    this.item.dischargeDetailModel = [];
    this.item.dischargeDocument = [];
  }

  Bindformgroup() {
    this.formGroup = new FormGroup({
      code: new FormControl(null),
      patientId: new FormControl(null),
      dischargeDate: new FormControl("", Validators.required),
      dischargeTime: new FormControl("", Validators.required),
      dischargeType: new FormControl("", Validators.required),
      admissionInformation: new FormGroup({
        code: new FormControl(null),
        admissionNo: new FormControl(null),
        admissionType: new FormControl("", Validators.required),
        admittingConsultantId: new FormControl("", Validators.required),
        admissionDate: new FormControl("", Validators.required),
        admissionTime: new FormControl("", Validators.required),
        expectedLengthOfDays: new FormControl(null),
        facilityId: new FormControl("", Validators.required),
        wardId: new FormControl("", Validators.required),
        roomId: new FormControl("", Validators.required),
        bedClassId: new FormControl("", Validators.required),
        bedId: new FormControl("", Validators.required),
        patientCondition: new FormControl("", Validators.required),
      }),
      dischargeRemarks: new FormGroup({
        remarks: new FormControl(null),
        isAuthorizationFromPatient: new FormControl(null),
        approvedConsultant: new FormControl(null),
        reportedDate: new FormControl(null),
        reportedTime: new FormControl(null),
      }),
      deathDetails: new FormGroup({
        declarationDate: new FormControl(null),
        declarationTime: new FormControl(null),
        declaredBy: new FormControl(null),
        isDeathCertificateIssued: new FormControl(null),
        isMortuary: new FormControl(null),
        reasonForDeath: new FormControl(null),
        remarks: new FormControl(null),
      }),
      dischargeBill: new FormGroup({
        isClearanceWithAuthorization: new FormControl(null),
        authoriserBy: new FormControl(null),
        remarks: new FormControl(null),
      }),
      physicalDischargeDetails: new FormGroup({
        IsDischargeSummaryPrepared: new FormControl(null),
        folloupDate: new FormControl(null),
        referredBy: new FormControl(null),
      }),
    });
    this.formGroup.controls["admissionInformation"].disable();
  }

  private BindMasterData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getfacilitylist("", ""),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.getLocationList("locationtypeId  eq 'WARD'", ""),
        this.sharedservice.getLocationList("locationtypeId  eq 'ROOM'", ""),
        this.sharedservice.getPatientListDistinct(pateintIds),
      ]).then(function (response: any) {
        current.facilityData = response[0].value;
        current.doctorData = response[1];
        current.wardData = response[2].value;
        current.roomData = response[3].value;
        current.patientData = response[4];
        resolve();
      });
    });
  }

  private checkboxRequiredValidator(
    control: AbstractControl,
  ): ValidationErrors | null {
    return control.value === true ? null : { required: true };
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    // this.router.navigate(["ipdservice/discharge"]);
    this.location.back();
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  openfunction(modalContent) {
    this.modalReference = this.modalService.open(modalContent, {
      size: "lg",
      windowClass: "centre-popup-custom",
      centered: true,
    });
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
  }

  CallBackOnSubmit(event) {
    this.modalReference.close();
  }

  CallBackOnCancel(event) {
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg"),
    );
    this.modalReference.close();
  }

  onCancel() {
    this.modalReference.close();
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      if (!this.item.patientId) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.MsgForSelectPatient"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (this.item.admissionInfoType) {
        this.item.admissionInfoType = JSON.stringify(
          this.item.admissionInfoType,
        );
      }
      this.isValidDate(this.item);
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.dischargeDate && this.item.dischargeTime && this.item.id) {
        var _date = new Date(this.item.dischargeDate);
        var _time = new Date(
          1900,
          1,
          1,
          this.item.dischargeTime.split(":")[0],
          this.item.dischargeTime.split(":")[1],
        );
        this.item.dischargeDate = new Date(
          _date.getFullYear(),
          _date.getMonth(),
          _date.getDate(),
          _time.getHours(),
          _time.getMinutes(),
          _time.getSeconds(),
        );
        this.item.dischargeDate = moment(new Date(this.item.dischargeDate)).utc(
          true,
        );
      }

      if (this.item.dischargeDeathDetailModel) {
        if (
          this.item.dischargeDeathDetailModel.declarationDate &&
          this.item.dischargeDeathDetailModel.declarationTime
        ) {
          var _date = new Date(
            this.item.dischargeDeathDetailModel.declarationDate,
          );
          var _time = new Date(
            1900,
            1,
            1,
            this.item.dischargeDeathDetailModel.declarationTime.split(":")[0],
            this.item.dischargeDeathDetailModel.declarationTime.split(":")[1],
          );
          this.item.dischargeDeathDetailModel.declarationDate = new Date(
            _date.getFullYear(),
            _date.getMonth(),
            _date.getDate(),
            _time.getHours(),
            _time.getMinutes(),
            _time.getSeconds(),
          );
          this.item.dischargeDeathDetailModel.declarationDate = moment
            .utc(this.item.dischargeDeathDetailModel.declarationDate)
            .local()
            .format();
        }
      }

      if (this.item.dischargeRemarksModel) {
        if (
          this.item.dischargeRemarksModel.reportedDate &&
          this.item.dischargeRemarksModel.reportedTime
        ) {
          var _date1 = new Date(this.item.dischargeRemarksModel.reportedDate);
          var _time1 = new Date(
            1900,
            1,
            1,
            this.item.dischargeRemarksModel.reportedTime.split(":")[0],
            this.item.dischargeRemarksModel.reportedTime.split(":")[1],
          );
          this.item.dischargeRemarksModel.reportedDate = new Date(
            _date1.getFullYear(),
            _date1.getMonth(),
            _date1.getDate(),
            _time1.getHours(),
            _time1.getMinutes(),
            _time1.getSeconds(),
          );
          this.item.dischargeRemarksModel.reportedDate = moment
            .utc(this.item.dischargeRemarksModel.reportedDate)
            .local()
            .format();
        }
      }

      if (this.item.dischargePhysicalDischargeDetailModel) {
        if (this.item.dischargePhysicalDischargeDetailModel.folloupDate) {
          var _date1 = new Date(
            this.item.dischargePhysicalDischargeDetailModel.folloupDate,
          );
          this.item.dischargePhysicalDischargeDetailModel.folloupDate =
            new Date(_date1.getFullYear(), _date1.getMonth(), _date1.getDate());
        }
      }

      if (this.item.id) {
        if (this.item.dischargeType == "EXPIREDDEAD") {
          if (!this.item.dischargeDeathDetailModel.declarationDate) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.DeclarationDate"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute("disabled");
            return;
          } else if (!this.item.dischargeDeathDetailModel.declarationTime) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.DeclarationTime"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute("disabled");
            return;
          } else if (!this.item.dischargeDeathDetailModel.declaredBy) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.DeclaredBy"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute("disabled");
            return;
          } else if (
            !this.item.dischargeDeathDetailModel.isDeathCertificateIssued
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "Common.IsDeathCertificateIssued",
              ),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute("disabled");
            return;
          } else {
            this.dischargeService.update(this.item).then(
              (response) => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.SaveMsg"),
                );
                (buttonElement as HTMLElement).removeAttribute("disabled");
                this.onBackClick();
              },
              (rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected,
                );
                (buttonElement as HTMLElement).removeAttribute("disabled");
                (buttonElement as HTMLElement).removeAttribute("disabled");
                return;
              },
            );
          }
        } else {
          this.dischargeService.update(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg"),
              );
              (buttonElement as HTMLElement).removeAttribute("disabled");
              this.onBackClick();
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected,
              );
              (buttonElement as HTMLElement).removeAttribute("disabled");
              (buttonElement as HTMLElement).removeAttribute("disabled");
              return;
            },
          );
        }
      }
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "dischargeDate") {
      this.item.dischargeDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  selectChangeHandler(event) {
    this.item.dischargeType = event;
    this.isDischargeType = event;
    if (this.ipdDischargeRemarks) {
      this.ipdDischargeRemarks.visibleLamaDamaAbscond(event);
    }

    if (this.item.dischargeType == "EXPIREDDEAD") {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DeathDischargeDetail"),
      );
      this.formGroup
        .get("deathDetails")
        .get("declarationDate")
        .setValidators([Validators.required]);
      this.formGroup
        .get("deathDetails")
        .get("declarationDate")
        .updateValueAndValidity();

      this.formGroup
        .get("deathDetails")
        .get("declarationTime")
        .setValidators([Validators.required]);
      this.formGroup
        .get("deathDetails")
        .get("declarationTime")
        .updateValueAndValidity();

      this.formGroup
        .get("deathDetails")
        .get("declaredBy")
        .setValidators([Validators.required]);
      this.formGroup
        .get("deathDetails")
        .get("declaredBy")
        .updateValueAndValidity();

      this.formGroup
        .get("deathDetails")
        .get("isDeathCertificateIssued")
        .setValidators([this.checkboxRequiredValidator]);
      this.formGroup
        .get("deathDetails")
        .get("isDeathCertificateIssued")
        .updateValueAndValidity();
    }
  }

  onIsFacilityChange(item) {
    this.item.checked = !item.checked;
  }

  onIsRequisonChange(event) {
    if (event.isChecked == true) {
      event.isChecked = false;
    } else {
      event.isChecked = true;
    }
  }

  CallBackGetSelectPatientId(event) {
    if (this.item.id) {
      this.directAdmissionService
        .getDirectAdmissionById(this.item.id)
        .then((response) => {
          this.item.admittingConsultantId = response.admittingConsultantId;
          this.item.code = response.code;
          this.item.admissionDate = response.admissionDate;
          if (this.item.admissionDate) {
            var _date = new Date(this.item.admissionDate);
            this.item.admissionTime =
              ("0" + _date.getHours()).slice(-2) +
              ":" +
              ("0" + _date.getMinutes()).slice(-2);
          }
          this.item.facilityId = response.facilityId;
          this.item.bedClassId = response.bedClassId;
          this.item.wardId = response.wardId;
          this.item.roomId = response.roomId;
          this.item.bedId = response.bedId;
          this.item.expectedLengthOfDays = response.expectedLengthOfDays;
        });
    }
  }

  GetPatientDetail(patientId: string) {
    this.sharedservice.getPatientregistration(patientId).then((response) => {
      var country = "";
      var state = "";
      var city = "";
      var street = response["patientContactDetail"].street
        ? response["patientContactDetail"].street
        : "";
      var houseNumber = response["patientContactDetail"].houseNumber
        ? response["patientContactDetail"].houseNumber
        : "";
      var location = response["patientContactDetail"].location
        ? response["patientContactDetail"].location
        : "";
      var address = "";
      var add = "";

      this.sharedservice
        .getCountryList(
          " Id eq '" + response["patientContactDetail"].countryId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            country = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = this.item.mobileNo + " ," + add;
        });

      this.sharedservice
        .getStateList(
          " Id eq '" + response["patientContactDetail"].countryId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            state = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = this.item.mobileNo + " ," + add;
        });

      this.sharedservice
        .getStatetViseCityList(
          " Id eq '" + response["patientContactDetail"].countryId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            city = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = this.item.mobileNo + "," + add;
        });

      this.item.firstName = response["patregi"].firstName;
      this.item.lastName = response["patregi"].lastName;
      this.item.middleName = response["patregi"].middleName;
      this.item.displayName =
        response["patregi"].displayName ||
        (
          response["patregi"].firstName +
          " " +
          (response["patregi"].middleName || "") +
          " " +
          (response["patregi"].lastName || "")
        ).trim();
      this.item.dob = response["patregi"].dob;
      this.item.gender = response["patregi"].gender;
      this.item.ageGender = this.common.CalculateAgeGender(
        this.item.dob,
        this.item.gender,
        true,
      );
      // Patient search input binds to `motherCrNo`; show the patient name (matches Add flow), not the UHID code.
      this.item.displayCode = response["patregi"].code;
      this.item.motherCrNo = this.item.displayName;
      this.item.mobileNo = response["patientContactDetail"].mobileNo;
      //this.item.AgeCalculate = response["patregi"].age;
      add = street + "," + houseNumber + "," + location + "," + address;

      this.item.address = this.item.mobileNo + " ," + add;

      if (
        event &&
        event["patientPhotographDetail"] &&
        event["patientPhotographDetail"].imagePath != null &&
        event["patientPhotographDetail"].imagePath != "" &&
        event["patientPhotographDetail"].imagePath != undefined
      )
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          event["patientPhotographDetail"].imagePath,
        );
      else if (this.item.gender == "Female")
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          "./assets/images/avatars/female-shape.png",
        );
      else
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          "./assets/images/avatars/man-shape.png",
        );
      //  this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  public onPatientChange(event) {
    console.log(event);
    this.item.id = event.item.id;
    this.item.patientId = event.item.patientId;
    this.item.code = event.item.code;
    this.itemPatient = event.item;
    this.item.patientName = event.item.patientName;

    this.dischargeService.getDischargeById(event.item.id).then((response) => {
      this.editItemResponse(response, "select");
    });
  }

  formatter(value: any) {
    console.log(value);
    if (value.patientName) return value.patientName;
    else return "";
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.patientListData[0]
            .filter(
              (v) =>
                v.patientName.toLowerCase().includes(term.toLowerCase()) ||
                v.code.includes(term.toLowerCase()) ||
                v.patientCRcode.toLowerCase().includes(term.toLowerCase()),
            )
            .slice(0, 10),
      ),
      //this.patientListData[0].filter(v => v.patientName.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),

      catchError(() => {
        this.searchFailed = true;
        return of([]);
      }),
    );
  };

  isValidDate(item) {
    let date = new Date(this.item.dischargeDate);
    let date1 = new Date(this.item.admissionDate);

    this.disDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );
    this.admDate = new Date(
      date1.getFullYear(),
      date1.getMonth(),
      date1.getDate(),
    );
    // // this.admDate >= this.disDate
    if (this.disDate == this.admDate) {
      this.formGroup.controls["dischargeDate"].setErrors({ incorrect: true });
      this.formGroup.updateValueAndValidity();
    } else if (this.disDate < this.admDate) {
      this.formGroup.controls["dischargeDate"].setErrors({ incorrect: true });
      this.formGroup.updateValueAndValidity();
    } else {
      this.formGroup.controls["dischargeDate"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }
}
