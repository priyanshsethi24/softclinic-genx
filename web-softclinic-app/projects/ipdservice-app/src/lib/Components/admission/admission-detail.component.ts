import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  AfterViewInit,
  Output,
  TemplateRef,
  ViewChild,
  ChangeDetectorRef,
} from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
} from "@angular/forms";
import {
  visitHistoryModel,
  AdmissionAccompaniedDetailsModel,
  AdmissionReferralDetailsModel,
  DirectAdmission,
  AdmissionNotesModel,
  AdmissionConsultantModel,
  AdmissionEligibilityModel,
  AdmissionPackageModel,
  AdmissionMLCDetailsModel,
} from "../../models/directadmission-model";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  MaskDateInputComponent,
  MatSelectComponent,
  RegexModel,
  ResourceTranslationService,
} from "pck-general-components";
import { FileManagerComponent } from "patient-service-app";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/SharedService";
import { AdmissionDraftStorageService } from "../../services/admission-draft-storage.service";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { DirectAdmissionService } from "../../services/directadmission-service";
import { RejectedResponse } from "pck-api";
import { DomSanitizer } from "@angular/platform-browser";
import { AdmissionConsultantComponent } from "./admission-consultant/admission-consultant.component";
import { AdmissionAccompaniedComponent } from "./admission-accompanied/admission-accompanied.component";
import moment from "moment";
import { DatePipe } from "@angular/common";
import { de } from 'date-fns/locale';
@Component({
  selector: "ipd-admission-detail",
  templateUrl: "./admission-detail.component.html",
  styleUrls: ["./admission-detail.component.scss"],
})
export class AdmissionDetailComponent implements OnInit, AfterViewInit {
  // private fileManagerComponent: FileManagerComponent;
  // @ViewChild('fileManagerComponent') set fileManagercontent(content: FileManagerComponent) {
  //   if(content && !this.fileManagerComponent) {
  //     this.fileManagerComponent = content;
  //   }
  // }
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("admissionConsultant", { static: false })
  public admissionConsultant: AdmissionConsultantComponent;
  @ViewChild("admissionAccompanied", { static: false })
  public admissionAccompanied: AdmissionAccompaniedComponent;
  @ViewChild("mlcDetailsComponent", { static: false })
  public mlcDetailsComponent: any;

  item: DirectAdmission = new DirectAdmission();
  visitHistory = new visitHistoryModel();
  formGroup: FormGroup = new FormGroup({
    Code: new FormControl(null),
    admissionMode: new FormControl(''),
    admissionType: new FormControl('', Validators.required),
    doctorId: new FormControl('', Validators.required),
    admittingConsultantId: new FormControl('', Validators.required),
    admissionDate: new FormControl('', Validators.required),
    admissionTime: new FormControl('', Validators.required),
    expectedLengthOfDays: new FormControl(null, Validators.pattern('^[0-9]+$')),
    facilityId: new FormControl('', Validators.required),
    wardId: new FormControl('', Validators.required),
    roomId: new FormControl('', Validators.required),
    bedClassId: new FormControl('', Validators.required),
    bedId: new FormControl('', Validators.required),
    patientCondition: new FormControl('', Validators.required),
    referredBy: new FormControl(null),
    notesDetail: new FormGroup({ notes: new FormControl(null) }),
    referralDetail: new FormGroup({}),
    mlcDetails: new FormGroup({
      Code: new FormControl(null),
      mlcCode: new FormControl(null),
      mlcNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
      noticeDate: new FormControl(null),
      noticeTime: new FormControl(null),
      firNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
      esicInsuranceNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
      absentDays: new FormControl(null, Validators.pattern('^[0-9]+$')),
      returnJoiningDate: new FormControl(null),
      place: new FormControl(null),
      examinationDate: new FormControl(null),
      examinationTime: new FormControl(null),
      causeOfAccident: new FormControl(null),
      natureOfInjury: new FormControl(null),
      policeStation: new FormControl(null),
      broughtBy: new FormControl(null),
      informedToPolice: new FormControl(null),
      declarationRequired: new FormControl(null),
      policeDetails: new FormControl(null),
      accompaniedByPC: new FormControl(null),
    }),
  });
  ReferredBData: CommonDropdownModel[] = [];
  admissionInfoTypeData: CommonDropdownModel[] = [];
  dropdownSettings: IDropdownSettings = {};

  submitted = false;
  package: string;
  accompanied: string;
  consultant: string;
  eligibility: string;
  referral: string;
  document: string;
  notes: string;
  mlcDetails: string;
  patientConsent: string;
  summary: string;
  referredByName: string;
  showAll = true;
  ShowFilter = true;
  modalReference: NgbModalRef;
  ptrn: RegexModel = new RegexModel();
  oneditDisabled: boolean = false;
  /** Admission number for MLC mask when `mlcDetail.code` is empty (common on edit — only create flow synced it before). */
  get admissionCodeForMlcMask(): string | null {
    const i = this.item as any;
    const c = i?.code ?? i?.Code;
    return c != null && c !== "" ? c : null;
  }
  insured = ["Insurance Approved", "Pregnant"];
  saveButtonHighlight = false;
  isPatientConditionMandatory: boolean = true; // Default to true

  /** Form values from session draft; applied after Bindformgroup(). */
  private pendingFormDraftValue: any = null;
  selectedTabIndex = 0;
  showMLCButton = false;
  showmlcdetailsTab = false;

  constructor(
    private router: Router,
    private admissionDraftStorage: AdmissionDraftStorageService,
    public sharedservice: SharedService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private directAdmissionService: DirectAdmissionService,
    public sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
    private cdr: ChangeDetectorRef,
  ) { }

  @HostListener("document:keydown", ["$event"])
  onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      this.saveButtonHighlight = true;
      setTimeout(() => (this.saveButtonHighlight = false), 300);
      this.save(event);
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "x") {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "f") {
      event.preventDefault();
      event.stopPropagation();
      setTimeout(() => {
        const searchInput = document.querySelector('psa-patientinfo-search input[type="search"]') as HTMLInputElement ||
          document.querySelector('psa-patientinfo-search input[type="text"]') as HTMLInputElement ||
          document.querySelector('#CRNumber') as HTMLInputElement;
        if (searchInput) {
          const currentValue = searchInput.value;
          searchInput.value = '';
          searchInput.focus();
          if (currentValue) {
            searchInput.value = currentValue;
            searchInput.select();
          }
        }
      }, 100);
    }
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.item.visitTypeId = "INPATIENT";
      var id = params["id"];
      if (id) {
        this.admissionDraftStorage.clearDraft();
        this.oneditDisabled = true;
        this.directAdmissionService
          .getDirectAdmissionById(id)
          .then((response) => {
            this.item = response;
            this.formGroup.patchValue({
              referredBy: response.referralDetail?.referredBy,
            });
            const rootAdm = this.item as any;
            if (
              (rootAdm.code == null || rootAdm.code === "") &&
              rootAdm.Code
            ) {
              this.item.code = rootAdm.Code;
            }
            const r = response as any;
            const requireMLC =
              r.requireMLCDetails === true || r.RequireMLCDetails === true;
            this.item.requireMLCDetails = requireMLC;

            const mlcFromApi = r.mlcDetail ?? r.MlcDetail;
            if (mlcFromApi) {
              this.item.mlcDetail = Object.assign(
                new AdmissionMLCDetailsModel(),
                mlcFromApi,
              );
              const m = this.item.mlcDetail as any;
              if ((m.code == null || m.code === "") && m.Code) {
                m.code = m.Code;
              }
            } else if (requireMLC) {
              this.item.mlcDetail = new AdmissionMLCDetailsModel();
            }

            this.showMLCButton = requireMLC;
            this.showmlcdetailsTab = requireMLC;

            if (response.packageDetails?.length > 0) {
              this.item.packageDetails = response.packageDetails;
            }
            if (this.admissionAccompanied) {
              this.admissionAccompanied.item = response.accompaninedDetail;
              this.admissionAccompanied.tableComponent.refresh();
            }
            this.admissionConsultant.item = response.otherConsultant;
            this.admissionConsultant.consultantList.refresh();
            if (this.isValidPatientId(this.item.patientId)) {
              this.GetPatientDetail(this.item.patientId);
            }
            if (!this.item.accompaninedDetail) {
              this.item.accompaninedDetail = [];
            }
            if (this.item.admissionInfoType) {
              this.item.admissionInfoType = JSON.parse(
                this.item.admissionInfoType,
              );
            }

            // Normalize MLC date fields to plain Date objects (strip time/timezone)
            if (this.item.mlcDetail) {
              const mlc = this.item.mlcDetail;
              this.normalizeMlcDetailCamelCase(mlc);
              const toLocalDate = (val: any): Date | null => {
                if (!val) { return null; }
                const ms = Date.parse(val);
                if (isNaN(ms)) { return null; }
                const tmp = new Date(ms);
                return new Date(tmp.getFullYear(), tmp.getMonth(), tmp.getDate());
              };
              mlc.noticeDate = toLocalDate(mlc.noticeDate);
              mlc.examinationDate = toLocalDate(mlc.examinationDate);
              mlc.returnJoiningDate = toLocalDate(mlc.returnJoiningDate);
              // MLC ID mask reads `mlcDetail.code`; if DB/API has no code yet, show same as admission number
              const adm = this.item as any;
              const admCode = adm?.code ?? adm?.Code;
              if (requireMLC && admCode && (mlc.code == null || mlc.code === "")) {
                mlc.code = admCode;
              }
            } else {
              this.item.mlcDetail = new AdmissionMLCDetailsModel();
            }

            const admCodeForForm = (this.item as any)?.code ?? (this.item as any)?.Code;
            if (admCodeForForm) {
              this.formGroup
                .get("Code")
                ?.setValue(admCodeForForm, { emitEvent: false });
            }

            // Enable MLC controls if MLC is required
            if (requireMLC) {
              this.cdr.detectChanges();
              queueMicrotask(() => this.mlcDetailsComponent?.refreshForm?.());
            }
            if (this.item.admissionDate) {
              var _date = new Date(this.item.admissionDate);
              this.item.admissionTime =
                ("0" + _date.getHours()).slice(-2) +
                ":" +
                ("0" + _date.getMinutes()).slice(-2);
              // Bindformgroup() runs before this async callback; sync reactive control so gc-mat-time shows the value.
              this.formGroup
                .get("admissionTime")
                ?.setValue(this.item.admissionTime, { emitEvent: false });
            }
            this.cdr.detectChanges();
          });
      } else {
        const draft = this.admissionDraftStorage.consumeDraft();
        if (draft) {
          this.AssignBlankModel();
          this.applyDraftItem(draft.item);
          this.pendingFormDraftValue = draft.formValue;
        } else {
          this.AssignBlankModel();
          this.item.admissionDate = new Date();
          var _time = new Date();
          this.item.admissionTime =
            (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
            ":" +
            (_time.getMinutes() < 10
              ? "0" + _time.getMinutes()
              : _time.getMinutes());
        }
      }
    });

    this.Bindformgroup();

    if (this.pendingFormDraftValue) {
      this.formGroup.patchValue(this.pendingFormDraftValue);
      this.pendingFormDraftValue = null;
    }

    this.package = this.translationService.translate(
      "AdmissionList.PackageDetails",
    );
    this.accompanied = this.translationService.translate(
      "AdmissionList.AccompaniedDetails",
    );
    this.consultant = this.translationService.translate(
      "AdmissionList.OtherConsultant",
    );
    this.eligibility = this.translationService.translate(
      "AdmissionList.EligibilityDetails",
    );
    this.referral = this.translationService.translate(
      "AdmissionList.ReferralDetails",
    );
    this.document = this.translationService.translate(
      "AdmissionList.Documents",
    );
    this.notes = this.translationService.translate(
      "AdmissionList.AdmissionNotes",
    );
    this.mlcDetails = this.translationService.translate(
      "AdmissionList.MLCDetails",
    );
    this.patientConsent = this.translationService.translate(
      "AdmissionList.PatientConsent",
    );
    this.summary = this.translationService.translate(
      "AdmissionList.PatientVisitHistory",
    );

    this.sharedservice
      .getReferralss("", "name,displayName,id,referredBy")
      .then((response: any) => {
        this.ReferredBData = response.value;
      });

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.admissionInfoTypeData = response;
    });

    this.dropdownSettings = {
      singleSelection: true,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 15,
      allowSearchFilter: this.ShowFilter,
    };
  }

  ngAfterViewInit(): void {
    if (this.admissionAccompanied && this.item.accompaninedDetail) {
      this.admissionAccompanied.item = this.item.accompaninedDetail;
    }
    if (this.admissionConsultant && this.item.otherConsultant) {
      this.admissionConsultant.item = this.item.otherConsultant;
    }
    this.cdr.detectChanges();
  }

  /** True when MLC block is required (handles API PascalCase / string edge cases). */
  private isMlcRequired(): boolean {
    const v = this.item?.requireMLCDetails as any;
    return v === true || v === "true";
  }

  /**
   * IPD API uses Newtonsoft with PascalCase JSON; Angular models use camelCase.
   * Without this, `mlcNo` stays empty on the model while `MlcNo` holds the value — reactive validators fail on save.
   */
  private normalizeMlcDetailCamelCase(mlc: any): void {
    if (!mlc) {
      return;
    }
    const pick = (camel: string, pascal: string) => {
      if ((mlc[camel] == null || mlc[camel] === "") && mlc[pascal] != null && mlc[pascal] !== "") {
        mlc[camel] = mlc[pascal];
      }
    };
    pick("code", "Code");
    pick("mlcNo", "MlcNo");
    pick("firNo", "FirNo");
    pick("esicInsuranceNo", "EsicInsuranceNo");
    pick("noticeTime", "NoticeTime");
    pick("examinationTime", "ExaminationTime");
    pick("place", "Place");
    pick("policeStation", "PoliceStation");
    pick("policeDetails", "PoliceDetails");
    pick("causeOfAccident", "CauseOfAccident");
    pick("natureOfInjury", "NatureOfInjury");
    pick("broughtBy", "BroughtBy");
    pick("accompaniedByPC", "AccompaniedByPC");
    pick("forceDescription", "ForceDescription");
    pick("identificationMark1", "IdentificationMark1");
    pick("identificationMark2", "IdentificationMark2");
    if (!mlc.noticeDate && mlc.NoticeDate != null) {
      mlc.noticeDate = mlc.NoticeDate;
    }
    if (!mlc.examinationDate && mlc.ExaminationDate != null) {
      mlc.examinationDate = mlc.ExaminationDate;
    }
    if (!mlc.returnJoiningDate && mlc.ReturnJoiningDate != null) {
      mlc.returnJoiningDate = mlc.ReturnJoiningDate;
    }
    if (mlc.absentDays == null && mlc.AbsentDays != null) {
      mlc.absentDays = mlc.AbsentDays;
    }
    if (mlc.informedToPolice == null && mlc.InformedToPolice != null) {
      mlc.informedToPolice = mlc.InformedToPolice;
    }
    if (mlc.declarationRequired == null && mlc.DeclarationRequired != null) {
      mlc.declarationRequired = mlc.DeclarationRequired;
    }
    if (mlc.woundDetails == null && mlc.WoundDetails) {
      mlc.woundDetails = mlc.WoundDetails;
    }
    const numToStr = (v: any) =>
      v != null && v !== "" && typeof v === "number" ? String(v) : v;
    mlc.mlcNo = numToStr(mlc.mlcNo);
    mlc.firNo = numToStr(mlc.firNo);
    if (mlc.esicInsuranceNo != null && typeof mlc.esicInsuranceNo === "number") {
      mlc.esicInsuranceNo = String(mlc.esicInsuranceNo);
    }
  }

  /**
   * MLC tab uses `matTabContent` (lazy): until the user opens the tab, `ipd-admission-mlc-details` never runs
   * `patchFormValues()`, so `mlcDetails.*` FormControls stay empty while `item.mlcDetail` has API data.
   * Sync model → form before validation so Save works without re-entering every field.
   */
  private syncMlcFormFromItemModel(): void {
    if (!this.isMlcRequired() || !this.item?.mlcDetail) {
      return;
    }
    const mlc = this.item.mlcDetail as any;
    this.normalizeMlcDetailCamelCase(mlc);
    const g = this.formGroup.get("mlcDetails") as FormGroup;
    if (!g) {
      return;
    }
    const empty = (v: any) => v == null || v === "";
    const setIfEmpty = (key: string, val: any, asString = false) => {
      const c = g.get(key);
      if (!c || !empty(c.value)) {
        return;
      }
      if (val == null || val === "") {
        return;
      }
      c.setValue(asString ? String(val) : val, { emitEvent: false });
    };
    const adm = this.item as any;
    const codeVal =
      adm?.code ??
      adm?.Code ??
      this.formGroup.get("Code")?.value ??
      mlc.code ??
      mlc.Code;
    setIfEmpty("Code", codeVal);
    setIfEmpty("mlcCode", codeVal);
    setIfEmpty("mlcNo", mlc.mlcNo ?? mlc.MlcNo, true);
    setIfEmpty("firNo", mlc.firNo ?? mlc.FirNo, true);
    setIfEmpty("esicInsuranceNo", mlc.esicInsuranceNo ?? mlc.EsicInsuranceNo, true);
    setIfEmpty("noticeTime", mlc.noticeTime ?? mlc.NoticeTime);
    setIfEmpty("examinationTime", mlc.examinationTime ?? mlc.ExaminationTime);
    setIfEmpty("place", mlc.place ?? mlc.Place);
    setIfEmpty("policeStation", mlc.policeStation ?? mlc.PoliceStation);
    setIfEmpty("policeDetails", mlc.policeDetails ?? mlc.PoliceDetails);
    setIfEmpty("causeOfAccident", mlc.causeOfAccident ?? mlc.CauseOfAccident);
    setIfEmpty("natureOfInjury", mlc.natureOfInjury ?? mlc.NatureOfInjury);
    setIfEmpty("broughtBy", mlc.broughtBy ?? mlc.BroughtBy);
    setIfEmpty("accompaniedByPC", mlc.accompaniedByPC ?? mlc.AccompaniedByPC);
    if (mlc.absentDays != null && empty(g.get("absentDays")?.value)) {
      g.get("absentDays")?.setValue(String(mlc.absentDays), { emitEvent: false });
    }
    const toYn = (v: any) =>
      v === true || v === "Yes"
        ? "Yes"
        : v === false || v === "No"
          ? "No"
          : null;
    if (empty(g.get("informedToPolice")?.value) && mlc.informedToPolice != null) {
      const yn = toYn(mlc.informedToPolice);
      if (yn) {
        g.get("informedToPolice")?.setValue(yn, { emitEvent: false });
      }
    }
    if (empty(g.get("declarationRequired")?.value) && mlc.declarationRequired != null) {
      const yn = toYn(mlc.declarationRequired);
      if (yn) {
        g.get("declarationRequired")?.setValue(yn, { emitEvent: false });
      }
    }
    const patchDate = (key: "noticeDate" | "examinationDate" | "returnJoiningDate") => {
      const c = g.get(key);
      if (!c || !empty(c.value)) {
        return;
      }
      const v = mlc[key];
      if (v != null && v !== "") {
        c.setValue(v instanceof Date ? v : new Date(v), { emitEvent: false });
      }
    };
    patchDate("noticeDate");
    patchDate("examinationDate");
    patchDate("returnJoiningDate");
  }

  /** Match admission-mlc-details getData() date serialization for API. */
  private normalizeMlcDetailDatesForSave(mlc: AdmissionMLCDetailsModel): void {
    if (!mlc) {
      return;
    }
    const toUtc = (val: any) => {
      if (val == null || val === "") {
        return null;
      }
      const m = moment(val);
      return m.isValid() ? m.utc(true) : null;
    };
    mlc.noticeDate = toUtc(mlc.noticeDate);
    mlc.examinationDate = toUtc(mlc.examinationDate);
    mlc.returnJoiningDate = toUtc(mlc.returnJoiningDate);
  }

  /** Rejects empty, null, and literal "undefined"/"null" strings (truthy in JS but invalid for APIs). */
  private isValidPatientId(id: string | undefined | null): boolean {
    if (id == null) {
      return false;
    }
    const s = String(id).trim();
    return s.length > 0 && s !== "undefined" && s !== "null";
  }

  GetPatientDetail(patientId: string) {
    if (!this.isValidPatientId(patientId)) {
      return;
    }
    this.sharedservice.getPatientregistration(patientId).then((response) => {
      if (!response) {
        return;
      }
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
          this.item.address = add;
        });

      this.sharedservice
        .getStateList(
          " Id eq '" + response["patientContactDetail"].stateId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            state = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = add;
        });

      this.sharedservice
        .getStatetViseCityList(
          " Id eq '" + response["patientContactDetail"].cityId + "'",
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

      this.item.firstName =
        response["patregi"].firstName + " " + response["patregi"].lastName;
      // Patient search input binds to `motherCrNo`; show the patient name (matches Add flow), not the UHID code.
      this.item.motherCrNo = this.item.firstName;
      this.item.displayCode = response["patregi"].code;
      this.item.dob = this.datepipe.transform(
        response.patregi.dob,
        this.commonmethod.datepipeFormat,
      );
      this.item.gender = response["patregi"].gender;
      this.item.ageGender = this.commonmethod.CalculateAgeGender(
        response.patregi.dob,
        this.item.gender,
        true,
      );
      this.item.mobileNo = response["patientContactDetail"].mobileNo;
      // this.item.doctorId = response["patregi"].doctorId;
      add = street + "," + houseNumber + "," + location + "," + address;
      this.item.address = add;

      if (
        response &&
        response["patientPhotographDetail"] &&
        response["patientPhotographDetail"].imagePath != null &&
        response["patientPhotographDetail"].imagePath != "" &&
        response["patientPhotographDetail"].imagePath != undefined
      )
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          response["patientPhotographDetail"].imagePath,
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

  public AssignBlankModel() {
    this.item = new DirectAdmission();
    this.item.accompaninedDetail = [];
    this.item.otherConsultant = [];
    this.item.notesDetail = new AdmissionNotesModel();
    this.item.referralDetail = new AdmissionReferralDetailsModel();
    this.item.admissionEligibility = [];
    this.item.packageDetails = [];
    this.item.mlcDetail = new AdmissionMLCDetailsModel();
    this.item.requireMLCDetails = false;
    this.showMLCButton = false;
    this.showmlcdetailsTab = false;
  }

  Bindformgroup() {
    // Get the isPatientConditionMandatory value from admission-information component
    let patientConditionValidators = this.isPatientConditionMandatory ? [Validators.required] : [];

    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      admissionMode: new FormControl(""),
      admissionType: new FormControl("", Validators.required),
      doctorId: new FormControl("", Validators.required),
      admittingConsultantId: new FormControl("", Validators.required),
      admissionDate: new FormControl("", Validators.required),
      admissionTime: new FormControl("", Validators.required),
      expectedLengthOfDays: new FormControl(
        null,
        Validators.pattern("^[0-9]+$"),
      ),
      facilityId: new FormControl("", Validators.required),
      wardId: new FormControl("", Validators.required),
      roomId: new FormControl("", Validators.required),
      bedClassId: new FormControl("", Validators.required),
      bedId: new FormControl("", Validators.required),
      patientCondition: new FormControl("", patientConditionValidators),
      referredBy: new FormControl(null),
      notesDetail: new FormGroup({
        notes: new FormControl(null),
      }),
      referralDetail: new FormGroup({}),
      mlcDetails: new FormGroup({
        Code: new FormControl(null),
        mlcCode: new FormControl(null),
        mlcNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
        noticeDate: new FormControl(null),
        noticeTime: new FormControl(null),
        firNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
        esicInsuranceNo: new FormControl(null, Validators.pattern('^[0-9]+$')),
        absentDays: new FormControl(null, Validators.pattern('^[0-9]+$')),
        returnJoiningDate: new FormControl(null),
        place: new FormControl(null),
        examinationDate: new FormControl(null),
        examinationTime: new FormControl(null),
        causeOfAccident: new FormControl(null),
        natureOfInjury: new FormControl(null),
        policeStation: new FormControl(null),
        broughtBy: new FormControl(null),
        informedToPolice: new FormControl(null),
        declarationRequired: new FormControl(null),
        policeDetails: new FormControl(null),
        accompaniedByPC: new FormControl(null),
      }),
    });
  }

  onBackClick() {
    this.admissionDraftStorage.clearDraft();
    this.router.navigate(["ipdservice/directadmission"]);
  }

  private applyDraftItem(src: any): void {
    if (!src) {
      return;
    }
    Object.assign(this.item, src);
    if (this.item.admissionDate) {
      this.item.admissionDate = new Date(this.item.admissionDate);
    }
    if (
      this.item.admissionInfoType &&
      typeof this.item.admissionInfoType === "string"
    ) {
      try {
        this.item.admissionInfoType = JSON.parse(this.item.admissionInfoType);
      } catch {
        /* keep as-is */
      }
    }
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  onCodeChange(code) {
    if (code !== 'Auto generated') { this.item.code = code; }
    if (!this.item.id) {
      this.syncMlcIdFromAdmissionCode(code);
    }
  }

  /** On create, keep MLC ID aligned with Admission Number (same display and form values). */
  private syncMlcIdFromAdmissionCode(code: string | null | undefined): void {
    if (!this.item.mlcDetail) {
      this.item.mlcDetail = new AdmissionMLCDetailsModel();
    }
    const mlcFg = this.formGroup.get('mlcDetails') as FormGroup;
    if (!mlcFg) {
      return;
    }
    const effective =
      code ?? this.formGroup.get('Code')?.value;
    mlcFg.get('Code')?.setValue(effective, { emitEvent: false });
    mlcFg.get('mlcCode')?.setValue(effective, { emitEvent: false });
    if (effective && effective !== 'Auto generated') {
      this.item.mlcDetail.code = effective;
    } else {
      this.item.mlcDetail.code = null;
    }
    if (this.mlcDetailsComponent) {
      this.mlcDetailsComponent.refreshForm();
    }
  }

  onMLCCodeChange(code) {
    if (this.item.mlcDetail && code !== "Auto generated") {
      this.item.mlcDetail.code = code;
    }
    const mlcFormGroup = this.formGroup.get('mlcDetails') as FormGroup;
    if (mlcFormGroup) {
      if (mlcFormGroup.controls['mlcCode']) {
        mlcFormGroup.controls['mlcCode'].setValue(code);
        mlcFormGroup.controls['mlcCode'].markAsTouched();
      }
      if (mlcFormGroup.controls['Code']) {
        mlcFormGroup.controls['Code'].setValue(code);
      }
    }
  }

  public addCustomUser(name: string) {
    this.referredByName = name;
    this.item.referralDetail.referredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen",
    ) as HTMLElement;
    element.click();
  }

  openfunction(modalContent) {
    this.modalReference = this.modalService.open(modalContent, {
      size: "lg",
      windowClass: "centre-popup-custom",
      centered: true,
    });
  }

  selectReferredBData(event) {
    if (this.item.referralDetail) {
      this.item.referralDetail.referredBy = event;
    }
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
    //this.tableComponent.refresh();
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

  onSave(referredName) {
    this.sharedservice.getReferralss("", "").then((response: any) => {
      this.ReferredBData = response.value;
      this.item.referralDetail.referredByName = referredName.id;
      this.CallBackOnCancel(referredName);
    });
  }

  async save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");

    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      if (!this.isValidPatientId(this.item.patientId)) {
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

      // Temporarily enable all form controls before validation and submission
      this.enableAllFormControls();

      // Ensure MLC validators match current requireMLCDetails state
      this.setMLCValidators(this.isMlcRequired());
      // Lazy MLC tab may never have patched reactive controls; copy from loaded `item.mlcDetail` before validation.
      this.syncMlcFormFromItemModel();

      if (this.isMlcRequired() && !this.item.id) {
        this.syncMlcIdFromAdmissionCode(this.formGroup.get('Code')?.value);
      }

      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        // Check if MLC sub-form is what's invalid — guide user to the tab
        const mlcGroup = this.formGroup.get('mlcDetails') as FormGroup;
        if (mlcGroup && mlcGroup.invalid && this.isMlcRequired()) {
          this.formValidationService.showFailerToast(
            this.getMlcValidationMessage(mlcGroup),
          );
          this.selectedTabIndex = 7;
          this.cdr.detectChanges();
        } else {
          this.formValidationService.showFailerToast(
            "Please fill all required fields.",
          );
        }
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.admissionDate && this.item.admissionTime) {
        var _date = new Date(this.item.admissionDate);
        var _time = new Date(
          1900,
          1,
          1,
          this.item.admissionTime.split(":")[0],
          this.item.admissionTime.split(":")[1],
        );
        this.item.admissionDate = new Date(
          _date.getFullYear(),
          _date.getMonth(),
          _date.getDate(),
          _time.getHours(),
          _time.getMinutes(),
          _time.getSeconds(),
        );
        this.item.admissionDate = moment(this.item.admissionDate).utc(true);
      }
      if (this.item.accompaninedDetail) {
        this.item.accompaninedDetail = this.admissionAccompanied.getData();
      }
      if (this.item.otherConsultant) {
        this.item.otherConsultant = this.admissionConsultant.getData();
      }

      // Get MLC details data if MLC is required
      if (this.isMlcRequired() && this.mlcDetailsComponent) {
        if (this.mlcDetailsComponent.hasInvalidWoundDetails?.()) {
          this.formValidationService.showFailerToast(
            "Please enter valid values in Wound Details.",
          );
          this.selectedTabIndex = 7;
          this.cdr.detectChanges();
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }

        const mlcData = this.mlcDetailsComponent.getData();
        // Preserve admissionId on edit
        if (this.item.mlcDetail && this.item.mlcDetail.admissionId) {
          mlcData.admissionId = this.item.mlcDetail.admissionId;
        }
        if (this.item.mlcDetail && this.item.mlcDetail.id) {
          mlcData.id = this.item.mlcDetail.id;
        }
        this.item.mlcDetail = mlcData;
      } else if (this.isMlcRequired() && !this.mlcDetailsComponent) {
        // Lazy tab may destroy the child; dates live on item (not in mlcDetails FormGroup).
        if (!this.item.mlcDetail) {
          this.item.mlcDetail = new AdmissionMLCDetailsModel();
        }
        const mlc = this.item.mlcDetail;
        const nd = mlc.noticeDate;
        const ed = mlc.examinationDate;
        const rj = mlc.returnJoiningDate;
        const mlcGroup = this.formGroup.get("mlcDetails") as FormGroup;
        const v = mlcGroup ? mlcGroup.getRawValue() : ({} as any);
        if (mlcGroup) {
          const mlcCodeVal = v.Code || v.mlcCode;
          if (mlcCodeVal && mlcCodeVal !== "Auto generated") {
            mlc.code = mlcCodeVal;
          } else if (!this.item.id) {
            mlc.code = null;
          }
          mlc.mlcNo = v.mlcNo ?? mlc.mlcNo;
          mlc.noticeTime = v.noticeTime ?? mlc.noticeTime;
          mlc.firNo = v.firNo ?? mlc.firNo;
          mlc.esicInsuranceNo = v.esicInsuranceNo ?? mlc.esicInsuranceNo;
          mlc.absentDays = v.absentDays
            ? Number(v.absentDays)
            : mlc.absentDays ?? null;
          mlc.place = v.place ?? mlc.place;
          mlc.examinationTime = v.examinationTime ?? mlc.examinationTime;
          mlc.causeOfAccident = v.causeOfAccident ?? mlc.causeOfAccident;
          mlc.natureOfInjury = v.natureOfInjury ?? mlc.natureOfInjury;
          mlc.policeStation = v.policeStation ?? mlc.policeStation;
          mlc.broughtBy = v.broughtBy ?? mlc.broughtBy;
          if (v.informedToPolice != null && v.informedToPolice !== "") {
            mlc.informedToPolice =
              v.informedToPolice === "Yes" || v.informedToPolice === true;
          }
          if (v.declarationRequired != null && v.declarationRequired !== "") {
            mlc.declarationRequired =
              v.declarationRequired === "Yes" || v.declarationRequired === true;
          }
          mlc.policeDetails = v.policeDetails ?? mlc.policeDetails;
          mlc.accompaniedByPC = v.accompaniedByPC ?? mlc.accompaniedByPC;
        }
        mlc.noticeDate =
          v.noticeDate != null && v.noticeDate !== "" ? v.noticeDate : nd;
        mlc.examinationDate =
          v.examinationDate != null && v.examinationDate !== ""
            ? v.examinationDate
            : ed;
        mlc.returnJoiningDate =
          v.returnJoiningDate != null && v.returnJoiningDate !== ""
            ? v.returnJoiningDate
            : rj;
        this.normalizeMlcDetailDatesForSave(mlc);
      } else {
        this.item.mlcDetail = null;
      }

      this.item.requireMLCDetails = this.isMlcRequired();

      // Clear 'Auto generated' — backend generates the real code
      if (this.item.code === 'Auto generated') { this.item.code = null; }

      await this.sharedservice
        .getPatientregistration(this.item.patientId)
        .then((response) => {
          this.item.organisationId =
            response?.patientInsuranceDetail?.organizationName;
        });

      if (this.item.id) {
        this.directAdmissionService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.onBackClick();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.directAdmissionService
          .fetchOdata(
            "patientId eq " +
            this.item.patientId +
            " and admissionStatus eq 'ADMITTED'",
            "*",
          )
          .then((response: any) => {
            if (response.value.length > 0) {
              this.formValidationService.showFailerToast(
                this.translationService.translate("AdmissionList.PatientExist"),
              );
              (buttonElement as HTMLElement).removeAttribute("disabled");
              (buttonElement as HTMLElement).removeAttribute("disabled");
              return;
            } else {
              this.directAdmissionService.create(this.item).then(
                (response) => {
                  this.formValidationService.showSuccessToast(
                    this.translationService.translate("Common.SaveMsg"),
                  );
                  (buttonElement as HTMLElement).removeAttribute("disabled");
                  (buttonElement as HTMLElement).removeAttribute("disabled");
                  this.onBackClick();
                },
                (rejected: RejectedResponse) => {
                  (buttonElement as HTMLElement).removeAttribute("disabled");
                  this.formValidationService.BindServerErrors(
                    this.formGroup,
                    rejected,
                  );
                },
              );
            }
          });
      }
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
    }
  }

  onTabChange(event: any) {
    this.selectedTabIndex = event.index;
  }

  onMLCChange(event: any) {
    this.item.requireMLCDetails = event;
    this.showMLCButton = event;
    this.showmlcdetailsTab = event;
    this.setMLCValidators(event);
    if (event) {
      this.cdr.detectChanges();
      queueMicrotask(() => this.mlcDetailsComponent?.refreshForm?.());
    }
  }

  getMlcFormGroup(): FormGroup {
    return this.formGroup.get('mlcDetails') as FormGroup;
  }

  setMLCValidators(isRequired: boolean) {
    const mlcGroup = this.formGroup.get('mlcDetails') as FormGroup;
    if (!mlcGroup) return;

    const requiredControls = [
      'mlcNo',
      'noticeDate',
      'noticeTime',
      'firNo',
      'absentDays',
      'returnJoiningDate',
      'place',
      'examinationDate',
      'examinationTime',
      'policeStation',
      'causeOfAccident',
      'natureOfInjury',
      'broughtBy',
      'informedToPolice',
      'declarationRequired',
    ];

    requiredControls.forEach(ctrlName => {
      const ctrl = mlcGroup.get(ctrlName);
      if (ctrl) {
        if (isRequired) {
          ctrl.setValidators([Validators.required]);
        } else {
          ctrl.clearValidators();
        }
        ctrl.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  getMlcValidationMessage(group: FormGroup): string {
    return "Please fill MLC details.";
  }

  safeTranslate(key: string, defaultVal: string): string {
    try {
      const translated = this.translationService.translate(key);
      if (translated == null) {
        return defaultVal;
      }
      const normalized = String(translated).trim();
      // Some locale keys resolve to empty/whitespace; always show a meaningful fallback message.
      return normalized.length > 0 ? normalized : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  private enableAllFormControls() {
    Object.keys(this.formGroup.controls).forEach((key) => {
      this.formGroup.controls[key].enable();
    });
  }

  updatePatientConditionValidators(isMandatory: boolean) {
    this.isPatientConditionMandatory = isMandatory;
    const patientConditionControl = this.formGroup.get('patientCondition');
    if (patientConditionControl) {
      if (isMandatory) {
        patientConditionControl.setValidators([Validators.required]);
      } else {
        patientConditionControl.clearValidators();
      }
      patientConditionControl.updateValueAndValidity();
    }
  }

  onPatientConditionMandatoryChange(isMandatory: boolean) {
    this.updatePatientConditionValidators(isMandatory);
  }
}
