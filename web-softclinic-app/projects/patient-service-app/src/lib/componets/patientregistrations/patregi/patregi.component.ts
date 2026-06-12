import { filter } from "rxjs/operators";
import {
  Component,
  OnInit,
  Input,
  Output,
  ViewChild,
  EventEmitter,
  AfterViewInit,
  ElementRef,
  OnChanges,
  SimpleChanges,
} from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
  MaskDateInputComponent,
  CommonMethod,
  MatTextboxComponent,
  GeneralNgSelectComponent,
  FormValidationService,
  SharedService as PCKSharedService
} from "pck-general-components";
import { PatientguardiandetailsModel } from "../../../models/patientguardiandetails-model";
import { PatientprefixService } from "../../../services/patientprefix-service";
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { PatienttypeModel } from "../../../models/patienttype-model";
import { PatregiModel } from "../../../models/patregi-model";
import { NgbModal, NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  isEmpty,
} from "rxjs/operators";
import { PatienttypeService } from "../../../services/patienttype-service";
import { SharedService } from "../../../services/shared.service";
import momentImported from "moment";
import { RegistrationtypeService } from "../../../services/registrationtype-service";
import { RegistrationtypeModel } from "../../../models/registrationtype-model";
import { PatientcontactdetailsModel } from "../../../models/patientcontactdetails-model";
import { PatientemergencycontactdetailsModel } from "../../../models/patientemergencycontactdetails-model";
import { DatePipe } from "@angular/common";
import jwt_decode from "jwt-decode";

const moment = momentImported;
@Component({
  selector: "psa-patregi",
  templateUrl: "./patregi.component.html",
  styleUrls: ["./patregi.component.scss"],
})
export class PatregiComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() item: PatregiModel;
  @Input() itemguardian: PatientguardiandetailsModel;
  @Input() patientContactDetail: PatientcontactdetailsModel;
  @Input() patientContactDetailformGroup: FormGroup;
  @Input() countryData: string;
  @Input() focus$: Subject<string>;
  @Input() click$: Subject<string>;
  @Input() formGroup: FormGroup;
  @Input() patientRegistrationformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() disablefield: boolean;
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("staffinstance", { static: true }) staffinstance: NgbTypeahead;
  @Output() onStaffCrNumberCall = new EventEmitter<any>();
  @Output() onMotherCrNumberCall = new EventEmitter<any>();
  @Output() ontelephonecodeSelection = new EventEmitter<any>();
  @Output() onContactTextValueChange = new EventEmitter<any>();
  @Output() onChangeGender = new EventEmitter<any>();
  @Output() onInfoSettingCall = new EventEmitter<any>();
  @Output() ClearBasedOnCrNumber = new EventEmitter<any>();
  @ViewChild("dateControldob", { static: false })
  dateControldob: MaskDateInputComponent;
  @ViewChild("Month", { static: false }) month: MatTextboxComponent;
  @ViewChild("Year", { static: false }) year: MatTextboxComponent;
  @ViewChild("Day", { static: false }) day: MatTextboxComponent;
  @ViewChild("AgeType", { static: false }) ageType: MatTextboxComponent;
  @ViewChild("registrationtypescontent", { static: true })
  registrationtypescontent: ElementRef;
  @Output() onStaffAndMothertype = new EventEmitter<any>();
  module: string = "PATIENT_REGISTRATION";
  formData: PatienttypeModel = new PatienttypeModel();
  IsVisiblestylevip: boolean = false;
  IsVisiblestylealias: boolean = false;
  IsVisiblestylenewborn: boolean = false;
  IsVisiblestylestaff: boolean = false;
  isHideForRegistrationType: boolean = false;
  yearBool: number = 0;
  searching = false;
  searchFailed = false;
  currentDate: Date;
  public ageyear: number;
  public agemonth: number;
  public ageday: number;
  public bthDate: Date;
  public curDate: Date;
  public mcrno: string;
  public boddate: string;
  public agetype: string = "";
  RegistrationTypeData: CommonDropdownModel[] = [];
  patientTypeData: CommonDropdownModel[] = [];
  registrationFilterData: CommonDropdownModel[] = [];
  PrefixTypeData: CommonDropdownModel[] = [];
  RelationPrefixData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];
  BloodGroupData: CommonDropdownModel[] = [];
  //AgeTypeData: CommonDropdownModel[] = [];
  LanguageData: CommonDropdownModel[] = [];
  IsModuleEnabled: boolean;
  EmergencyBased: boolean = true;
  @Input() PatientPrefixReq: boolean = true;
  @Input() LastNameReq: boolean = true;
  @Input() GenderReq: boolean = true;
  @Input() GuardianRelationshipSalutationReq: boolean = true;
  @Input() GuardianPrefixIdReq: boolean = true;
  @Input() GuardianFirstNameReq: boolean = true;
  @Input() GuardianMiddleNameReq: boolean = true;
  @Input() GuardianLastNameReq: boolean = true;
  @Input() tempNo: string;
  @Input() DobReq: boolean = true;
  registrationItem: RegistrationtypeModel;
  newRegistrationTypeText: string = "";
  commonDropdownModelItem: CommonDropdownModel;
  IsFacility: boolean = false;
  private facilityUserRoleData: any;
  //disablefield: boolean = false;

  @ViewChild("RegistrationTypeDDL", { static: false })
  public RegistrationTypeComponent: GeneralNgSelectComponent;

  @ViewChild("patienttypeidDDL", { static: false })
  public patienttypeIdDDLComponent: MatSelectComponent;

  @ViewChild("PatientprefixIdDDL", { static: false })
  public PatientprefixIdComponent: MatSelectComponent;

  @ViewChild("RelationPrefixDDL", { static: false })
  public RelationPrefixComponent: MatSelectComponent;

  @ViewChild("guardianPrefixIdDDL", { static: false })
  public guardianPrefixIdComponent: MatSelectComponent;

  @ViewChild("GenderDDL", { static: false })
  public GenderComponent: MatSelectComponent;

  // @ViewChild("GenderDDL2", { static: false })
  // public GenderComponent2: MatSelectComponent;


  @ViewChild("BloodGroupDDL", { static: false })
  public BloodGroupComponent: MatSelectComponent;

  // @ViewChild('AgeTypeDDL', { static: false })
  // public AgeTypeComponent: MatSelectComponent;

  @ViewChild("dateControlvalidTillDate", { static: false })
  public dateControlvalidTillDate: MaskDateInputComponent;

  @ViewChild("LanguageDDL", { static: false })
  public languageComponent: MatSelectComponent;

  @ViewChild("facility") public facilityComponent: MatSelectComponent;

  typename: any;

  disablepatienttype: boolean = false;
  newborn: any;
  dayMonthDisable: boolean = true;
  motherDob: string;

  /**
   * `item` (patregi model) was populated (e.g. default reg date/time, API load) but nested
   * `patientRegistrationformGroup` was never patched — gc-mat-* controls stay empty. Keep in sync.
   */
  public syncPatientRegistrationFormFromItem(): void {
    if (!this.item || !this.patientRegistrationformGroup) {
      return;
    }
    const fg = this.patientRegistrationformGroup;
    const patch: Record<string, unknown> = {};

    const addIf = (key: string, val: unknown) => {
      if (val !== undefined && val !== null && val !== "") {
        patch[key] = val;
      }
    };

    addIf("FirstName", this.item.firstName);
    addIf("MiddleName", this.item.middleName);
    addIf("LastName", this.item.lastName);
    addIf("Gender", this.item.gender);
    addIf("BloodGroup", this.item.bloodGroup);
    addIf("PatientprefixId", this.item.patientprefixId);
    addIf("Language", this.item.language);
    addIf("AliasName", this.item.aliasName);
    addIf("MotherCrNo", this.item.motherCrNo);
    addIf("StaffCode", this.item.staffCode);
    addIf("RegistrationtypeId", this.item.registrationtypeId);
    addIf("PatienttypeId", this.item.patienttypeId);
    addIf("FromTime", this.item.fromTime);
    addIf("Status", this.item.status);
    addIf("AgeType", this.item.ageType);
    if (
      this.item.facilityId &&
      this.item.facilityId !== "00000000-0000-0000-0000-000000000000"
    ) {
      patch["FacilityId"] = this.item.facilityId;
    }

    const regDateCtrl = fg.get("RegistrationDate");
    if (regDateCtrl && this.item.registrationDate != null && this.item.registrationDate !== "") {
      const m = moment(this.item.registrationDate);
      if (m.isValid()) {
        const formatted = m.format(this.commonmethod.momentDateFormat);
        regDateCtrl.enable({ emitEvent: false });
        regDateCtrl.patchValue(formatted, { emitEvent: false });
        regDateCtrl.disable({ emitEvent: false });
      }
    }

    const validCtrl = fg.get("validTill");
    if (validCtrl && this.item.validTill != null) {
      const vm = moment(this.item.validTill);
      if (vm.isValid()) {
        const formatted = vm.format(this.commonmethod.momentDateFormat);
        validCtrl.enable({ emitEvent: false });
        validCtrl.patchValue(formatted, { emitEvent: false });
        validCtrl.disable({ emitEvent: false });
      }
    }

    const dobCtrl = fg.get("dob");
    if (dobCtrl && this.item.dob) {
      const dm = moment(this.item.dob);
      if (dm.isValid()) {
        dobCtrl.patchValue(dm.format(this.commonmethod.momentDateFormat), {
          emitEvent: false,
        });
      }
    }

    fg.patchValue(patch, { emitEvent: false });
    fg.updateValueAndValidity({ emitEvent: false });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes["item"] &&
      !changes["item"].firstChange &&
      this.patientRegistrationformGroup
    ) {
      this.syncPatientRegistrationFormFromItem();
    }
  }

  constructor(
    private patientprefixService: PatientprefixService,
    private patientregistrationservice: PatientregistrationService,
    private router: Router,
    public translationService: ResourceTranslationService,
    private patienttypeService: PatienttypeService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    private registrationtypeService: RegistrationtypeService,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formValidationService: FormValidationService,
    private pckSharedService: PCKSharedService
  ) { }

  ngAfterViewInit(): void {
    if (this.item.id) {
      if (this.item.registrationtypeId != undefined) {
        this.Regtypeevent(this.item.registrationtypeId);
      }
      //   this.disablepatienttype = true;
    } else {
      this.disablepatienttype = false;
    }
    if (this.item.patientprefixId && !this.item.id) {
      this.patientregistrationservice
        .getPatPrefixListSingle(this.item.patientprefixId)
        .then((response) => {
          if (response.relationship != null) {
            //this.onGuardianRelationshipSalutationSelection(response.relationship);
            this.itemguardian.guardianRelationshipSalutation =
              response.relationship;
          } else {
            //this.itemguardian.guardianRelationshipSalutation = "";
          }
          this.item.gender = response.applicableGender;
        });
    }

    this.validtill();
    this.calculateage();
    this.findAge();
    this.tryBindFacilityDataSource();
    this.syncPatientRegistrationFormFromItem();
  }

  private tryBindFacilityDataSource(): void {
    if (!this.facilityUserRoleData || !this.facilityComponent) {
      return;
    }
    this.facilityComponent.setDataSource(this.facilityUserRoleData);
  }

  validtill() {
    if (this.item.registrationDate != undefined) {
      var regdate = new Date(this.item.registrationDate);
      regdate.setFullYear(regdate.getFullYear() + 1);
      var regdateDay = moment(this.item.registrationDate);
      regdate.setDate(regdateDay.date() - 1);
      // regdateDay=  moment([regdateDay.date()-1,regdateDay.month(),regdateDay.year()+1])
      // regdate.setDate(this.item.registrationDate.getDay() + 1);
      this.item.validTill = regdate;
      this.dateControlvalidTillDate.setDate(this.item.validTill);
    }
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }
  calculateage(type?: string) {
    if (this.item.dob) {
      let dob = new Date(this.item.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      );
      //let totalLeapyear = this.findLeapYear(dob.getFullYear(), new Date().getFullYear());
      if (this.bthDate > this.curDate) {
        this.patientRegistrationformGroup.controls["dob"].setErrors({
          incorrect: true,
        });
        return;
      } else {
        this.patientRegistrationformGroup.controls["dob"].setErrors(null);
      }

      if (this.yearBool != 1) {
        var dobDate = this.commonmethod.CalculateAge(this.item.dob);

        this.year.setValue(dobDate[0]);
        this.month.setValue(dobDate[1]);
        this.day.setValue(dobDate[2]);

        this.ageyear = dobDate[0]; //for Years
        this.agemonth = dobDate[1]; //For Month
        if (type !== "month") {
          this.ageday = dobDate[2]; //For Day
          this.day.setValue(dobDate[2]);
        } else {
          this.ageday = 0; //For Day
          this.day.setValue(0);
        }
        this.validationAdd(this.ageyear);
      } else {
        this.year.setValue(0);
        this.month.setValue(0);
        this.day.setValue(0);
        this.agemonth = 0;
        this.ageday = 0;
        this.yearBool = 0;
      }

      if (isNaN(this.agemonth)) {
        this.agemonth = 0;
        this.month.setValue(0);
      }
      if (isNaN(this.ageday)) {
        this.ageday = 0;
        this.day.setValue(0);
      }
      if (isNaN(this.ageyear)) {
        this.ageyear = 0;
        this.year.setValue(0);
      }

      //this.agetype = "Exact";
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

  setdob(event) {
    // if(event.value.length != 0 && !this.item.dob) {
    //   this.item.agetype = "Calculated";
    //   this.agetype = "Calculated";!this.item.dob &&
    // }

    if (event.value) {
      this.item.ageType = "CALCULATED";
      this.agetype = "CALCULATED";
    }

    if (event.value < 126) {
      this.patientRegistrationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientRegistrationformGroup.controls["Year"].setErrors({
        CustomError: true,
      });
    }
    this.patientRegistrationformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
    var date = new Date(
      new Date().setFullYear(new Date().getFullYear() - event.value)
    );
    this.item.dob = new Date(date.getFullYear(), 0, 1);
    this.dateControldob.dateValue = moment(this.item.dob).format(
      this.commonmethod.momentDateFormat
    );
    this.year.setValue(event.value);
    this.month.setValue(0);
    this.day.setValue(0);
    this.agemonth = 0;
    this.ageday = 0;
    this.yearBool = 1;
    this.patientRegistrationformGroup.controls["dob"].setValidators(null);
    this.patientRegistrationformGroup.controls["dob"].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();
  }

  // setAgeType(event) {
  // }

  setMonth(event) {
    var date = new Date(
      new Date().setMonth(new Date().getMonth() - event.value)
    );
    this.item.dob = new Date(date.getFullYear(), date.getMonth(), 1);
    this.calculateage("month");
    this.patientRegistrationformGroup.controls["dob"].setValidators(null);
    this.patientRegistrationformGroup.controls["dob"].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();
  }

  setDay(event) {
    var date = new Date();
    this.item.dob = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() - event.value
    );
    this.calculateage();
    this.patientRegistrationformGroup.controls["dob"].setValidators(null);
    this.patientRegistrationformGroup.controls["dob"].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),

      switchMap((term) =>
        this.patientregistrationservice
          .search(term, "code", "code", "", this.motherDob)
          .pipe(
            tap(() => {
              this.searchFailed = false;
            }),
            catchError(() => {
              this.searchFailed = true;
              return of([]);
            })
          )
      ),
      tap(() => (this.searching = false))
    );

  findAge() {
    var mdob;
    if (this.item.dob) {
      mdob = new Date(
        this.item.dob.getFullYear() - 18,
        this.item.dob.getMonth(),
        this.item.dob.getDate()
      );
    } else {
      let currentDate = new Date();
      mdob = new Date(
        currentDate.getFullYear() - 18,
        currentDate.getMonth(),
        currentDate.getDate()
      );
    }
    this.motherDob = mdob;
    //  this.motherDob=this.datePipe.transform(mdob, 'yyyy-MM-dd');
  }
  searchstaffcode = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.searchstaffcode(term, "code", "code", "").pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          })
        )
      ),
      tap(() => (this.searching = false))
    );

  get f() {
    return this.patientRegistrationformGroup.controls;
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "registrationDate") {
      this.item.registrationDate = datevalue;
      this.validtill();
    } else if (fieldName === "dob") {
      this.item.dob = datevalue;

      // if(this.item.dob && this.item.age.length == 0) {
      //   this.item.agetype = "Exact";&& !this.ageyear
      //   this.agetype = "Exact";
      // }

      if (datevalue) {
        this.item.ageType = "EXACT";
        this.agetype = "EXACT";
      }

      if (this.item.dob._d.toString() === "Invalid Date") {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.InvalideDate")
        );
      } else {
        this.calculateage();
      }
    }
  }

  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["patient/patientregistration"]);
  }

  async ngOnInit() {
    this.patientprefixService
      .fetchOdata("prefixType eq 'RELATIONPREFIX'", "")
      .then((response: any) => {
        this.RelationPrefixData = response.value;
        this.RelationPrefixComponent.setDataSource(response.value);
        // this.GenderComponent2.setDataSource(response);
      });

    this.patientregistrationservice.fetch_Enum("Gender").then((response) => {
      this.GenderData = response;
      this.GenderComponent.setDataSource(response);
    });

    // Initialize blood group data
    this.BloodGroupData = [
      { id: "A+", name: "A+", displayName: "A+" },
      { id: "A-", name: "A-", displayName: "A-" },
      { id: "B+", name: "B+", displayName: "B+" },
      { id: "B-", name: "B-", displayName: "B-" },
      { id: "AB+", name: "AB+", displayName: "AB+" },
      { id: "AB-", name: "AB-", displayName: "AB-" },
      { id: "O+", name: "O+", displayName: "O+" },
      { id: "O-", name: "O-", displayName: "O-" },
    ];
    // this.BloodGroupComponent.setDataSource(this.BloodGroupData);

    // this.patientregistrationservice.fetch_Enum("AgeType").then((response) => {
    //   this.AgeTypeData = response;
    //   this.AgeTypeComponent.setDataSource(response);
    // })

    this.patientregistrationservice.fetch_Enum("Language").then((response) => {
      this.languageComponent.setDataSource(response);
      this.LanguageData = response;
    });

    this.patientprefixService
      .fetchOdata("prefixType eq 'GEENRALPREFIX'", "")
      .then((response: any) => {
        this.PrefixTypeData = response.value;
        this.PatientprefixIdComponent.setDataSource(response.value);
        this.guardianPrefixIdComponent.setDataSource(response.value);
      });
    this.patienttypeService.fetchOdata("", "").then((response: any) => {
      this.patientTypeData = response.value;
      this.patienttypeIdDDLComponent.setDataSource(response.value);
    });
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    var userId = this.commonmethod.getTokenValue("UserId");
    this.commonmethod.getFacilityUserRole(userId).then((response: any) => {
      this.facilityUserRoleData = response;
      this.tryBindFacilityDataSource();
      if (this.item.id) {
        this.pckSharedService
          .getSystemSetting(userId).then(res => {
            var foundOut = response.find(
              (x) => x.id == res?.facilityId,
            );
            if (foundOut) {
              this.PatientPrefixReq = foundOut?.isPatientprefixMandatory;
            }
          })
      }
    });

    var token, decoded;
    var RegistrationTypeID;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    var userId = this.commonmethod.getTokenValue("UserId");
    const userData = await this.sharedService.getUserById(userId);
    if (userData) {
      RegistrationTypeID = userData.registrationtypeId;
    }

    if (RegistrationTypeID != undefined &&
      RegistrationTypeID != "00000000-0000-0000-0000-000000000000"
    ) {
      this.patientregistrationservice
        .fetchOdata("", "id,name,displayname")
        .then((response: any) => {
          this.RegistrationTypeData = response.value;
          this.RegistrationTypeComponent.setDataSource(response.value);
          //this.RegistrationTypeComponent.selected = "d65469e5-2b19-4519-a2fa-8c05b7f60fe9";

          if (!this.item.id) {
            let objnew;
            objnew = this.RegistrationTypeData.filter(
              (f) => f.id == RegistrationTypeID
            );
            if (objnew.length > 0)
              this.item.registrationtypeId = (objnew as CommonDropdownModel[])[
                objnew.length - 1
              ].id;
            else
              objnew = this.RegistrationTypeData.filter(
                (f) => f.name.toLowerCase() == "quick registration"
              );
            if (objnew.length > 0)
              this.item.registrationtypeId = (objnew as CommonDropdownModel[])[
                objnew.length - 1
              ].id;

            this.RegistrationTypeComponent.selected =
              this.item.registrationtypeId;
            this.onRegistrationTypeSelectedChange(
              this.RegistrationTypeComponent.selected
            );
          }

          if (this.item.registrationtypeId) {
            this.AgeandMonth(this.item.registrationtypeId);
          }
          this.syncPatientRegistrationFormFromItem();
        });
    } else {
      this.patientregistrationservice
        .fetchOdata("", "id,name,displayname")
        .then((response: any) => {
          this.RegistrationTypeData = response.value;
          this.RegistrationTypeComponent.setDataSource(response.value);
          //this.RegistrationTypeComponent.selected = "d65469e5-2b19-4519-a2fa-8c05b7f60fe9";

          if (!this.item.id) {
            let objnew = this.RegistrationTypeData.filter(
              (f) => f.name.toLowerCase() == "quick registration"
            );
            if (objnew.length > 0)
              this.item.registrationtypeId = (objnew as CommonDropdownModel[])[
                objnew.length - 1
              ].id;

            this.RegistrationTypeComponent.selected =
              this.item.registrationtypeId;
            this.onRegistrationTypeSelectedChange(
              this.RegistrationTypeComponent.selected
            );
          }

          if (this.item.registrationtypeId) {
            this.AgeandMonth(this.item.registrationtypeId);
          }
          this.syncPatientRegistrationFormFromItem();
        });
    }

    if (this.item.facilityId != null &&
      this.item.facilityId != "00000000-0000-0000-0000-000000000000" && this.item.id
    ) {
      this.IsFacility = true;
    }
    if (this.item.patienttypeId != undefined) {
      await this.onPatientTypeSelectedChange(this.item.patienttypeId);
      this.ConditionalValidation();
      this.calculateage();
    }
  }
  public onStaffCodechange(event) {
    var id = event.item.name;
    this.tempNo = id;
    this.item.motherCrNo = "";
    this.item.staffCode = id;
    this.sharedService.getStaffdetailCode(id).then((response) => {
      this.onStaffCrNumberCall.emit(response);
      ////this.patientregistrationsDetailComponent.ItemPetregiStaffCodeupdate(response);
      this.calculateage();
    });
  }

  public onMothercrnochange(event) {
    var id = event.item.name;
    this.tempNo = id;
    this.item.motherCrNo = id;
    this.patientregistrationservice
      .getPatientregistrationcrno(id)
      .then((response) => {
        this.mcrno = this.item.code;
        response.patientGuardianDetails.guardianPrefixId =
          response.patregi.patientprefixId;
        response.patregi.registrationtypeId = this.item.registrationtypeId;
        let obj = this.RelationPrefixData.filter(
          (f) => f.name.toLowerCase() == "mother"
        );
        if (obj.length > 0)
          response.patientGuardianDetails.guardianRelationshipSalutation = (
            obj as CommonDropdownModel[]
          )[obj.length - 1].id;

        let objprefix = this.PrefixTypeData.filter(
          (f) => f.name.toLowerCase() == "baby"
        );
        if (objprefix.length > 0)
          response.patregi.patientprefixId = (
            objprefix as CommonDropdownModel[]
          )[objprefix.length - 1].id;

        var dobofmother = response.patregi.dob;
        var dobDate = this.commonmethod.CalculateAge(dobofmother);
        var year = dobDate[0]; //for Years
        this.item.staffCode = "";
        if (year >= 18) {
          if (this.item.id) {
            if (response.patientContactDetail === null) {
              response.patientContactDetail = new PatientcontactdetailsModel();
            }
            if (response.patientEmergencyContactDetails === null) {
              response.patientEmergencyContactDetails =
                new PatientemergencycontactdetailsModel();
            }
            response.patregi.id = this.item.id;
            response.patientContactDetail.patientId = this.item.id;
            response.patientDeathDetail.patientId = this.item.id;
            response.patientEmergencyContactDetails.patientId = this.item.id;
            response.patientFingerPrintDetail.patientId = this.item.id;
            response.patientGuardianDetails.patientId = this.item.id;
            response.patientInsuranceCardImage.patientId = this.item.id;
            response.patientPersonalInfo.patientId = this.item.id;
            response.patientPhotographDetail.patientId = this.item.id;
            response.patientReferralDetails.patientId = this.item.id;
            response.patientSignatureDetail.patientId = this.item.id;
          }
          this.onMotherCrNumberCall.emit(response);
        }
      });
    this.onFocusOutEvent(id);
  }

  onFocusOutEvent(id) {
    if (id) {
      this.disablefield = true;
    }
  }
  selectChangeFaclity(id) {
    this.item.facilityId = id;
    this.syncPatientRegistrationFormFromItem();
  }

  onAcrossFacilityChange(item) {
    this.item.visibleAcrossFacility = !item.visibleAcrossFacility;
  }

  public patienttypeevent(id) {
    if (this.item.patienttypeId != "" &&
      this.item.patienttypeId != null &&
      this.item.patienttypeId != undefined
    ) {
      this.patientregistrationservice
        .getPatTypeListSingle(id)
        .then((response) => {
          this.formData = response;

          this.onStaffAndMothertype.emit(response);
          this.patientRegistrationformGroup.get("AliasName").clearValidators();

          if (this.formData.vip === true) {
            this.IsVisiblestylevip = true;

            if (this.formData.patNameAliasReq === true) {
              this.IsVisiblestylealias = true;
              this.patientRegistrationformGroup
                .get("AliasName")
                .setValidators([Validators.required]);
            } else {
              this.IsVisiblestylealias = false;
            }
          } else {
            this.IsVisiblestylevip = false;
          }

          this.patientRegistrationformGroup.get("MotherCrNo").clearValidators();
          if (this.formData.newborn == true) {
            this.IsVisiblestylenewborn = true;
            this.item.newborn = true;

            this.patientRegistrationformGroup
              .get("MotherCrNo")
              .setValidators([Validators.required]);
          } else {
            this.IsVisiblestylenewborn = false;
            this.item.newborn = false;
          }

          this.patientRegistrationformGroup.get("StaffCode").clearValidators();
          if (
            this.formData.name &&
            this.formData.name.toLowerCase() == "staff"
          ) {
            this.IsVisiblestylestaff = true;
            this.patientRegistrationformGroup
              .get("StaffCode")
              .setValidators([Validators.required]);
          } else {
            this.IsVisiblestylestaff = false;
          }
          this.patientRegistrationformGroup
            .get("MotherCrNo")
            .updateValueAndValidity();
          this.patientRegistrationformGroup.updateValueAndValidity();
          this.patientRegistrationformGroup
            .get("StaffCode")
            .updateValueAndValidity();
          this.patientRegistrationformGroup.updateValueAndValidity();
          this.patientRegistrationformGroup
            .get("AliasName")
            .updateValueAndValidity();
          this.patientRegistrationformGroup.updateValueAndValidity();

          this.ConditionalValidation();
        });
    } else {
      this.onStaffAndMothertype.emit(null);
      this.IsVisiblestylenewborn = false;
      this.IsVisiblestylevip = false;
      this.patientRegistrationformGroup.get("MotherCrNo").clearValidators();
      this.patientRegistrationformGroup
        .get("MotherCrNo")
        .updateValueAndValidity();
      this.patientRegistrationformGroup.updateValueAndValidity();
    }
    //   this.clearall();
  }

  public clearall() {
    this.item.motherCrNo = "";
    this.item.staffCode = "";
    this.item.patientprefixId = "";
    this.item.firstName = "";
    this.item.middleName = "";
    this.item.lastName = "";
    this.item.gender = "";
    this.item.ageType = "";
    this.item.aliasName = "";

    this.itemguardian.guardianRelationshipSalutation = "";
    this.itemguardian.guardianPrefixId = "";
    this.itemguardian.guardianFirstName = "";
    this.itemguardian.guardianMiddleName = "";
    this.itemguardian.guardianLastName = "";

    this.ClearBasedOnCrNumber.emit(null);
  }
  public async onPatientTypeSelectedChange(event) {
    this.disablefield = false;
    var id = event;
    this.item.patienttypeId = id;
    this.patienttypeevent(id);
    // if(!this.item.id) {
    //   this.clearall();
    // }

    await this.patienttypeService
      .fetchOdata("id eq " + this.item.patienttypeId, "name,newborn")
      .then((response: any) => {
        this.typename = response.value[0].name;
        this.newborn = response.value[0].newborn;
        if (this.typename.toLowerCase() == "staff" || this.newborn == true) {
          // this.disablefield = true;//temporary commented
          // this.patientRegistrationformGroup.get("LastName").setValidators(null);
          // this.patientRegistrationformGroup.get("GuardianFirstName").setValidators(null);
          // this.patientRegistrationformGroup.get("GuardianLastName").setValidators(null);
          // this.patientRegistrationformGroup.updateValueAndValidity();
        } else {
          this.disablefield = false;
        }
      });
  }
  onGuardianRelationshipSalutationSelection(event) {
    this.itemguardian.guardianRelationshipSalutation = event;
  }
  onGuardianPrefixSelection(event) {
    this.itemguardian.guardianPrefixId = event;
  }
  onGenderSelectedChange(id) {
    this.item.gender = id;
    if (!this.item?.patientprefixId) {
      if (this.item?.gender == 'MALE') {
        this.item.patientprefixId = '17d34334-0ce1-4d46-9b3e-b02020d31ed5';
      } else if (this.item?.gender == 'FEMALE') {
        this.item.patientprefixId = '67055fae-c44f-4c7c-ab03-1279e84b2197';
      } else {
        this.item.patientprefixId = '17108010-6573-498b-875d-2c5000fac844';
      }

      // Keep reactive form + dropdown in sync when prefix is auto-derived from gender.
      const prefixCtrl = this.patientRegistrationformGroup?.get("PatientprefixId");
      if (prefixCtrl) {
        prefixCtrl.patchValue(this.item.patientprefixId, { emitEvent: false });
      }
      if (this.PatientprefixIdComponent) {
        this.PatientprefixIdComponent.selected = this.item.patientprefixId;
      }
    }
    this.onChangeGender.emit(id);
  }

  onBloodGroupSelectedChange(id) {
    this.item.bloodGroup = id;
  }
  // onAgeTypeSelectedChange(id) {
  //   this.item.agetype = id;
  //   this.onChangeAgeType.emit(id);
  // }

  public onPatientPrefixSelectedChange(event) {
    this.item.patientprefixId = event;
    var id = event;
    // this.itemguardian.guardianRelationshipSalutation = "00000000-0000-0000-0000-000000000000";
    if (this.item.patientprefixId && !this.item.id) {
      this.patientregistrationservice
        .getPatPrefixListSingle(this.item.patientprefixId)
        .then((response) => {
          if (response.relationship != null) {
            //this.onGuardianRelationshipSalutationSelection(response.relationship);
            this.itemguardian.guardianRelationshipSalutation =
              response.relationship;
          } else {
            //this.itemguardian.guardianRelationshipSalutation = "";
          }
          this.item.gender = response.applicableGender;
        });
    }
  }
  ConditionalValidation() {
    // if(this.IsVisiblestylealias == true) {
    //   //disabled
    //   this.patientRegistrationformGroup.get("AliasName").setValidators([
    //     Validators.required,
    //   ]);
    //   this.patientRegistrationformGroup.get("MotherCrNo").setValidators(null);
    //   this.patientRegistrationformGroup.get("StaffCode").setValidators(null);
    // } else if(this.IsVisiblestylealias == false) {
    //   //enabled
    //   this.patientRegistrationformGroup.get("AliasName").setValidators(null);
    // }
    // if(this.IsVisiblestylenewborn == true) {
    //   //disabled
    //   this.patientRegistrationformGroup.get("MotherCrNo").setValidators([
    //     Validators.required,
    //   ]);
    //   this.patientRegistrationformGroup.get("AliasName").setValidators(null);
    //   this.patientRegistrationformGroup.get("StaffCode").setValidators(null);
    // } else if(this.IsVisiblestylenewborn == false) {
    //   //enabled
    //   this.patientRegistrationformGroup.get("MotherCrNo").setValidators(null);
    // }
    // if(this.IsVisiblestylestaff == true) {
    //   //disabled
    //   this.patientRegistrationformGroup.get("StaffCode").setValidators([
    //     Validators.required,
    //   ]);
    //   this.patientRegistrationformGroup.get("AliasName").setValidators(null);
    //   this.patientRegistrationformGroup.get("MotherCrNo").setValidators(null);
    // } else if(this.IsVisiblestylestaff == false) {
    //   //enabled
    //   this.patientRegistrationformGroup.get("StaffCode").setValidators(null);
    // }
    // this.patientRegistrationformGroup.get("AliasName").updateValueAndValidity();
    // this.patientRegistrationformGroup.get("MotherCrNo").updateValueAndValidity();
    // this.patientRegistrationformGroup.get("StaffCode").updateValueAndValidity();
    // this.patientRegistrationformGroup.updateValueAndValidity();
  }

  public async Regtypeevent(id) {
    this.item.registrationtypeId = id;
    const quickRegi = this.RegistrationTypeData.filter(
      (f) => f.name.toLowerCase() == "quick registration"
    );
    if (quickRegi?.length > 0) {
      this.isHideForRegistrationType = (id === quickRegi[0]?.id);
    }
    if (this.item.registrationtypeId != "" &&
      this.item.registrationtypeId != null &&
      this.item.registrationtypeId != undefined
    ) {
      this.setAccordinShowHide({
        id: id,
      });
      {
        await this.patientregistrationservice
          .getRegistrationtypeParamInfoSetting(id)
          .then((response) => {
            if (response != undefined) {
              this.onInfoSettingCall.emit(response);
            }
          });
      }
    } else {
      this.onInfoSettingCall.emit(null);
    }
  }
  bindPatientData(id, fromngonit = false) {
    this.patienttypeIdDDLComponent.setDataSource(this.patientTypeData);
  }
  public async onRegistrationTypeSelectedChange(event) {
    var id = event;
    if (
      (this.item &&
        this.item.id != undefined &&
        this.item.id != null &&
        !this.IsVisiblestylestaff &&
        this.item.registrationtypeId != id) ||
      (this.item &&
        this.item.id != undefined &&
        this.item.id != null &&
        !this.IsVisiblestylenewborn &&
        this.item.registrationtypeId != id)
    ) {
      var result = await this.commonmethod.SwalWithOkCancel(
        this.translationService.translate("PatientRegistration.RegTypeMessage"),
        this.translationService.translate("Swal.cancelButtonText"),
        this.translationService.translate("Swal.updateconfirmButtonText")
      );
      if (result === "ok") {
        this.Regtypeevent(id);
      } else if (result === "cancel") {
        this.RegistrationTypeComponent.selected = this.item.registrationtypeId;
      }
    } else {
      this.Regtypeevent(id);
    }
    this.AgeandMonth(id);
  }

  AgeandMonth(id) {
    var registrationData = this.RegistrationTypeData.find((x) => x.id == id);
    if (registrationData && registrationData.name.toLowerCase() == "new born") {
      this.dayMonthDisable = false;
    } else {
      this.dayMonthDisable = true;
    }
  }

  async setAccordinShowHide({ id }: { id: string }) {
    await this.patientregistrationservice
      .getRegistrationtypeParamInfoSetting(id)
      .then((response) => {
        if (response != undefined) {
          this.onInfoSettingCall.emit(response);
        }
      });
  }

  ClearFieldBasedNoCRNo() {
    if (this.item.motherCrNo.length == 0) {
      this.item.patientprefixId = "";
      this.item.firstName = "";
      this.item.middleName = "";
      this.item.lastName = "";
      this.item.gender = "";
      this.item.ageType = "";

      // this.item.dob = new Date();

      this.itemguardian.guardianRelationshipSalutation = "";
      this.itemguardian.guardianPrefixId = "";
      this.itemguardian.guardianFirstName = "";
      this.itemguardian.guardianMiddleName = "";
      this.itemguardian.guardianLastName = "";

      this.ClearBasedOnCrNumber.emit(null);
    }
    if (this.tempNo != this.item.motherCrNo) {
      if (this.item.motherCrNo && this.tempNo != this.item.motherCrNo) {
        // const matchingControl = this.patientRegistrationformGroup.controls["MotherCrNo"];
        // matchingControl.setErrors({ mustMatch: true });
        // this.patientRegistrationformGroup.updateValueAndValidity();

        this.patientRegistrationformGroup.controls["MotherCrNo"].setErrors({
          incorrect: true,
        });
        return;
      }
    }
  }

  clearstaffcode() {
    if (this.item.staffCode["name"] == undefined) {
      if (this.tempNo != this.item.staffCode) {
        if (this.item.staffCode && this.tempNo != this.item.staffCode) {
          this.patientRegistrationformGroup.controls["StaffCode"].setErrors({
            incorrect: true,
          });
          return;
        }
      }
    } else {
      if (this.tempNo != this.item.staffCode["name"]) {
        if (this.item.staffCode && this.tempNo != this.item.staffCode["name"]) {
          this.patientRegistrationformGroup.controls["StaffCode"].setErrors({
            incorrect: true,
          });
          return;
        }
      }
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }
  onGuardianTextValueChange(field) {
    this.itemguardian[field.text] = field.value;
  }

  addRegistrationType(newName: string) {
    this.newRegistrationTypeText = newName;
    this.modalService
      .open(this.registrationtypescontent, {
        size: "lg",
      })
      .result.then();
  }

  callBackfn(values: any) {
    if (values) {
      this.commonDropdownModelItem = {
        id: values.id,
        name: values.name,
        displayName: values.displayName,
      };
      this.RegistrationTypeComponent.addItem(this.commonDropdownModelItem);
      this.item.registrationtypeId = values.id;
      this.modalService.dismissAll();
    }
  }

  onLanguageSelectedChange(event) {
    this.item.language = event;
  }

  navigateToRegistrationType() {
    this.router.navigate(["patient/registrationtypes"]);
  }

  navigateToPatientType() {
    this.router.navigate(["patient/patienttypes"]);
  }

  validationAdd(event) {
    if (event < 126) {
      this.patientRegistrationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientRegistrationformGroup.controls["Year"].setErrors({
        CustomError: true,
      });
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.maxvalidation")
      );
      return;
    }
    this.patientRegistrationformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  ontelephonecodeSelectionEvent(event: any) {
    this.ontelephonecodeSelection.emit(event);
  }

  onContactTextValueChangeEvent(field: any) {
    this.onContactTextValueChange.emit(field);
  }
}
