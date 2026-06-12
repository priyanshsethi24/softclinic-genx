import {
  AadhaarQrScannerService,
  AadhaarData,
} from "../../services/aadhaar-qr-scanner.service";
import { OcrExtractionService } from "../../services/ocr-extraction.service";
import { DatePipe } from "@angular/common";
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { ValidationErrors } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import momentImported from "moment";
import { RejectedResponse } from "pck-api";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  DefaultTemplateComponent,
  FormValidationService,
  GeneralContactDetailComponent,
  MatSelectComponent,
  RegexModel,
  ResourceTranslationService,
  Filter,
  SharedService as PckSharedService,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

import { PatientcontactdetailsModel } from "../../models/patientcontactdetails-model";
import { PatientdeathdetailModel } from "../../models/patientdeathdetail-model";
import { PatientemergencycontactdetailsModel } from "../../models/patientemergencycontactdetails-model";
import {
  ImageItem,
  PatientfingerprintdetailModel,
} from "../../models/patientfingerprintdetail-model";
import { PatientguardiandetailsModel } from "../../models/patientguardiandetails-model";
import { PatientinsurancecardimageModel } from "../../models/patientinsurancecardimage-model";
import { PatientpersonalidentificationdetailsModel } from "../../models/patientpersonalidentificationdetails-model";
import { PatientpersonalinfoModel } from "../../models/patientpersonalinfo-model";
import { PatientphotographdetailModel } from "../../models/patientphotographdetail-model";
import { PatientrefferealdetailModel } from "../../models/patientrefferealdetail-model";
import { PatientregistrationModel } from "../../models/patientregistration-model";
import { PatientsignaturedetailModel } from "../../models/patientsignaturedetail-model";
import { PatregiModel } from "../../models/patregi-model";
import { RegistrationtypeModel } from "../../models/registrationtype-model";
import { PatientInfoService } from "../../services/patient-info-service";
import { PatientregistrationService } from "../../services/patientregistration-service";
import { SharedService } from "../../services/shared.service";
import { NotificationTriggerSchedulerService } from "../../services/notification-trigger-scheduler.service";
import { BiometricdetailsComponent } from "./biometricdetails/biometricdetails.component";
import { PatregiComponent } from "./patregi/patregi.component";
import { PersonalidentificationComponent } from "./personalidentification/personalidentification.component";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import jwt_decode from "jwt-decode";
import { PatientinsurancedetailModel } from "../../models/patientinsurancedetail-model";
import { FertilityinformationComponent } from "./fertilityinformation/fertilityinformation.component";
import { PatientfertilityinformationdetailsModel } from "../../models/patientfertilityinformationdetails-model";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AadhaarQRScannerComponent } from './aadhaar-qrscanner/aadhaar-qrscanner.component';
// import { SharedService as cpoeSharedService } from "../../../../../cpoe-service-app/src/lib/services/shared.service";
// import { AppointmentOutPatientModel } from "../../../../../cpoe-service-app/src/lib/models/appointment-out-patient-model";

const moment = momentImported;

@Component({
  selector: "psa-patientregistrations-detail",
  templateUrl: "./patientregistrations-detail.component.html",
  styleUrls: ["./patientregistrations-detail.component.scss"],
})
export class PatientregistrationsDetailComponent
  implements OnInit, AfterViewInit {
  @ViewChild("video", { static: false }) video: ElementRef<HTMLVideoElement>;
  @ViewChild("canvas", { static: false }) canvas: ElementRef<HTMLCanvasElement>;
  @ViewChild("frontInput", { static: false })
  frontInput: ElementRef<HTMLInputElement>;
  @ViewChild("backInput", { static: false })
  backInput: ElementRef<HTMLInputElement>;
  cameraStarted = false;
  stream: MediaStream;
  scanningQR = false;
  scanInterval: any;
  aadhaarFrontImage: string = "";
  aadhaarBackImage: string = "";

  @ViewChild("defaultTemplate", { static: false })
  public defaultTemplate: DefaultTemplateComponent;
  @ViewChild("content", { static: true }) content: ElementRef;

  @ViewChild("patientpetreg", { static: false })
  public patientpetregComponent: PatregiComponent;

  @ViewChild("biometricdetails", { static: false })
  public patientBioMatricsComponent: BiometricdetailsComponent;

  @ViewChild("PatientContactDetailComponent", { static: false })
  public PatientContactDetailComponent: GeneralContactDetailComponent;

  @ViewChild("fertilityinformationComponent", { static: false })
  public PatientFertilityInformationComponent: FertilityinformationComponent;

  @ViewChild("PatientEmergencyDetailComponent", { static: false })
  public patientEmergencyDetailComponentComponent: GeneralContactDetailComponent;

  @ViewChild("dublicatePateintList", { static: false })
  public dublicatePateintList: ElementRef;

  @ViewChild("LanguageDDL", { static: false })
  public languageComponent: MatSelectComponent;

  @ViewChild(PersonalidentificationComponent, { static: false })
  personalidentification: PersonalidentificationComponent;
  @ViewChild(FertilityinformationComponent, { static: false })
  fertilityinformation: FertilityinformationComponent;
  @Input() IsPatientModal: boolean = false;
  @Input() IsSaveAppointment: boolean = true;
  @Input() IsPatientId: string = ""; //true then create else edit mode
  @Input() selectedAppointmentDate: string = "";
  @Input() selectedAppointmentTime: string = "";

  @Input() IsModal: boolean;
  @Output() CallBackOnSubmit = new EventEmitter<any>();
  @Output() CallBackOnCancel = new EventEmitter<any>();

  @Input() item: PatientregistrationModel;
  //item: PatientregistrationModel;
  patientRegistrationformGroup: FormGroup;
  patientContactDetailformGroup: FormGroup;
  patientfertilityinformationformGroup: FormGroup;
  //patientContactDetailformGroupChild: FormGroup;
  patientEmergencyContactDetailformGroup: FormGroup;
  patientDeathDetailformGroup: FormGroup;
  refferealDetailFormGroup: FormGroup;
  patientinsuranceDetailFormGroup: FormGroup;
  formGroup: FormGroup;
  countrycodeformGroup: FormGroup;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  telephonecodeFetchData: any;
  countryData: string;
  @Input() IsPopupPage: boolean = false;
  submitted = false;
  IsPersonalIdentification: boolean = false;
  IsFertilityInformation: boolean = false;
  IsContactDetails: boolean = false;
  IsEmergencyContactDetails: boolean = false;
  IsReffrelDetail: boolean = false;
  IsBioMatrixDetail: boolean = false;
  IsInsuranceDetail: boolean = false;
  IsPatientDeathDetail: boolean = false;
  genderData: CommonDropdownModel[] = [];
  IsExpandPersonalIdentification: boolean = false;
  IsExpandFertilityInformation: boolean = false;
  IsExpandContactDetail: boolean = false;
  IsExpandEmgContactDetail: boolean = false;
  IsExpandReffDetail: boolean = false;
  IsExpandBioMetrix: boolean = false;
  IsExpandInsurance: boolean = false;
  IsExpandPatientDeathDetail: boolean = false;
  IsEditable: boolean = false;
  option: string = "true";
  @Input() routeid: string;
  TimeEdit: string;
  ptrn: RegexModel = new RegexModel();
  disablefield = false;
  tempNo: string;
  PatientPrefixReq = true;
  LastNameReq = true;
  GenderReq = true;
  isPatientPrefixReq = true;
  // GuardianRelationshipSalutationReq = true;
  // GuardianPrefixIdReq = true;
  // GuardianFirstNameReq = true;
  // GuardianMiddleNameReq = true;
  // GuardianLastNameReq = true;
  DobReq = true;
  patientPersonalIdentificationDetails: PatientpersonalidentificationdetailsModel[] =
    [];
  patientFertilityInformationDetails: PatientfertilityinformationdetailsModel[] =
    [];
  isIdentificationRequired: boolean = false;
  hideSave: boolean = false;

  @Output() closeModal = new EventEmitter<any>();
  pregistration: string;
  pidentification: string;
  fertility_information: string;
  contactdetail: string;
  emergencycontact: string;
  refferaldetail: string;
  biometric: string;
  insurance: string;
  accdeath: string;
  @Input() singlePage: boolean = false;
  selectedtabIndex: any = 0;
  optionArray: Array<ButtonDropdownModel> = [];
  moduleName: string = "PatientRegistration";
  hideSaveTemplate: boolean = false;

  filter = new Filter();
  SponsorTypeTypeData: any;
  configuationData: any;
  saveUnregisterPatient: any;

  constructor(
    private patientregistrationService: PatientregistrationService,
    private router: Router,
    private route: ActivatedRoute,
    private patientinfoservice: PatientInfoService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sanitizer: DomSanitizer,
    private _fb: FormBuilder,
    private commonMethod: CommonMethod,
    public datepipe: DatePipe,
    private ocrService: OcrExtractionService,
    public common: CommonMethod,
    public sharedService: SharedService,
    private pckSharedService: PckSharedService,
    private cdr: ChangeDetectorRef,
    private aadhaarService: AadhaarQrScannerService,
    public sharedservice: SharedService,
    private modalService: NgbModal,
    private notificationTrigger: NotificationTriggerSchedulerService
  ) {
    // Load configuration data on component initialization
    this.loadConfigurationData();
  }

  private async loadConfigurationData() {
    try {
      const response = await this.sharedService.getconfigurations(
        "", // filter
        "id,saveUnregisterPatient,facilityId", // selector
        true // skipDeleted
      );
      this.configuationData = response || [];
      console.log('Configuration data loaded:', this.configuationData);
    } catch (error) {
      console.error('Failed to load configuration data:', error);
      this.configuationData = [];
    }
  }

  @HostListener("document:keydown", ["$event"])
  onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (!this.hideSave) {
        this.save(event);
      }
    }
    if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngAfterViewInit(): void {
    this.pregistration = this.translationService.translate(
      "PatientRegistration.PRegistration",
    );
    this.pidentification = this.translationService.translate(
      "PatientRegistration.AccPersonalIdentification",
    );
    this.contactdetail = this.translationService.translate(
      "PatientRegistration.AccContactDetail",
    );
    this.emergencycontact = this.translationService.translate(
      "PatientRegistration.AccEmgContactDetail",
    );
    this.refferaldetail = this.translationService.translate(
      "PatientRegistration.AccReffDetail",
    );
    this.biometric = this.translationService.translate(
      "PatientRegistration.AccBioMetrix",
    );
    this.insurance = this.translationService.translate(
      "PatientRegistration.AccInsurance",
    );
    this.accdeath = this.translationService.translate(
      "PatientRegistration.AccPatientDeathDetail",
    );
    this.fertility_information = this.translationService.translate(
      "PatientRegistration.FertilityInformation",
    );
  }

  public onMotherCrNumberCallDetail(event: any) {
    let updateitem = event as PatientregistrationModel;
    if (!this.item.patregi.id) {
      updateitem.patregi.id = undefined;
      updateitem.patientContactDetail.id = undefined;
      updateitem.patientDeathDetail.id = undefined;
      updateitem.patientEmergencyContactDetails.id = undefined;
      updateitem.patientFingerPrintDetail.id = undefined;
      updateitem.patientGuardianDetails.id = undefined;
      updateitem.patientInsuranceCardImage.id = undefined;
      updateitem.patientPersonalInfo.id = undefined;
      updateitem.patientPhotographDetail.id = undefined;
      updateitem.patientReferralDetails.id = undefined;
      updateitem.patientSignatureDetail.id = undefined;
      // updateitem.patientInsuranceDetail.id = undefined;
    }
    if (this.item.patientContactDetail.id) {
      updateitem.patientContactDetail.id = this.item.patientContactDetail.id;
    }
    if (this.item.patientDeathDetail.id) {
      updateitem.patientDeathDetail.id = this.item.patientDeathDetail.id;
    }
    if (this.item.patientEmergencyContactDetails.id) {
      updateitem.patientEmergencyContactDetails.id =
        this.item.patientEmergencyContactDetails.id;
    }
    if (this.item.patientFingerPrintDetail.id) {
      updateitem.patientFingerPrintDetail.id =
        this.item.patientFingerPrintDetail.id;
    }
    if (this.item.patientGuardianDetails.id) {
      updateitem.patientGuardianDetails.id =
        this.item.patientGuardianDetails.id;
    }
    if (this.item.patientInsuranceCardImage.id) {
      updateitem.patientInsuranceCardImage.id =
        this.item.patientInsuranceCardImage.id;
    }
    if (this.item.patientPersonalInfo.id) {
      updateitem.patientPersonalInfo.id = this.item.patientPersonalInfo.id;
    }
    if (this.item.patientPhotographDetail.id) {
      updateitem.patientPhotographDetail.id =
        this.item.patientPhotographDetail.id;
    }
    if (this.item.patientReferralDetails.id) {
      updateitem.patientReferralDetails.id =
        this.item.patientReferralDetails.id;
    }
    if (this.item.patientSignatureDetail.id) {
      updateitem.patientSignatureDetail.id =
        this.item.patientSignatureDetail.id;
    }

    updateitem.patientPersonalIdentificationDetails.forEach((element) => {
      element.id = "00000000-0000-0000-0000-000000000000";
    });

    updateitem.patregi.dob = new Date();
    updateitem.patregi.registrationDate = new Date();
    var _time = new Date();
    updateitem.patregi.fromTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    updateitem.patregi.newborn = this.item.patregi.newborn;
    updateitem.patregi.patienttypeId = this.item.patregi.patienttypeId;
    // updateitem.patregi.name = "";
    updateitem.patientGuardianDetails.guardianPrefixId =
      updateitem.patregi.patientprefixId;
    this.patientRegistrationformGroup.controls["GuardianFirstName"].setValue(
      updateitem.patregi.firstName,
    );
    this.patientRegistrationformGroup.controls["GuardianLastName"].setValue(
      updateitem.patregi.lastName,
    );
    this.patientRegistrationformGroup.controls["LastName"].setValue(
      updateitem.patregi.lastName,
    );
    this.patientRegistrationformGroup.controls["FirstName"].setValue(
      updateitem.patregi.firstName,
    );

    updateitem.patientGuardianDetails.guardianFirstName =
      updateitem.patregi.firstName;
    updateitem.patientGuardianDetails.guardianMiddleName =
      updateitem.patregi.middleName;
    updateitem.patientGuardianDetails.guardianLastName =
      updateitem.patregi.lastName;
    updateitem.patregi.firstName = "Baby of " + updateitem.patregi.firstName;
    updateitem.patregi.lastName = updateitem.patregi.lastName;

    //this.disablefield = true;
    updateitem.patregi.checked = true;
    updateitem.patregi.motherCrNo = updateitem.patregi.code;
    updateitem.patregi.gender = "FEMALE";
    updateitem.patregi.code = this.patientpetregComponent.mcrno;
    this.tempNo = updateitem.patregi.motherCrNo;
    this.patientpetregComponent.ageday = 0;
    this.patientpetregComponent.agemonth = 0;
    this.patientpetregComponent.ageyear = 0;

    if (
      updateitem.patientFingerPrintDetail.imageList == undefined &&
      updateitem.patientFingerPrintDetail.imageList == null
    ) {
      updateitem.patientFingerPrintDetail.imageList = new Array<ImageItem>();
    } else if (updateitem.patientFingerPrintDetail.imageList.length > 0) {
      updateitem.patientFingerPrintDetail.imageList.forEach((element) => {
        element.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          element.imagePath,
        );
      });
    }

    if (
      updateitem.patientPhotographDetail.imagePath != undefined &&
      updateitem.patientPhotographDetail.imagePath != "" &&
      updateitem.patientPhotographDetail.imagePath != null
    ) {
      updateitem.patientPhotographDetail.imagePath =
        this.sanitizer.bypassSecurityTrustUrl(
          updateitem.patientPhotographDetail.imagePath,
        );
    }

    if (
      updateitem.patientSignatureDetail.imagePath != undefined &&
      updateitem.patientSignatureDetail.imagePath != "" &&
      updateitem.patientSignatureDetail.imagePath != null
    ) {
      updateitem.patientSignatureDetail.imagePath =
        this.sanitizer.bypassSecurityTrustUrl(
          updateitem.patientSignatureDetail.imagePath,
        );
    }

    this.item = updateitem;
    this.patientpetregComponent.onRegistrationTypeSelectedChange(
      this.item.patregi.registrationtypeId,
    );
    this.PatientContactDetailComponent.BindData(this.item.patientContactDetail);
  }

  public onStaffCrNumberCallDetail(event: any) {
    let updateitem = event;
    this.tempNo = updateitem.code;
    this.item.patregi.name = updateitem.name;
    if (!this.item.patregi.id) {
      this.item.patregi.id = undefined;
    }

    this.item.patregi.firstName = updateitem.firstName;
    // if(this.item.patregi.firstName) {
    //   this.disablefield = true;
    // } else {
    //   this.disablefield = false;
    // }
    // this.patientRegistrationformGroup.controls["GuardianFirstName"].setValue(updateitem.firstName);
    // this.patientRegistrationformGroup.controls["GuardianLastName"].setValue(updateitem.lastName);
    // this.patientRegistrationformGroup.controls["LastName"].setValue(updateitem.lastName);

    this.item.patregi.middleName = updateitem.middleName;
    this.item.patregi.lastName = updateitem.lastName;
    this.item.patregi.patientprefixId = updateitem.prefix;
    this.item.patregi.dob = updateitem.dob;
    this.item.patregi.gender = updateitem.gender;
    this.item.patregi.registrationDate = new Date();
    var _time = new Date();
    this.item.patregi.fromTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    this.item.patientPersonalInfo.maritalStatusId = updateitem.maritalStatus;
    this.item.patientPersonalInfo.nationalityId = updateitem.nationality;
    this.item.patientPersonalInfo.religionId = updateitem.religion;
    this.item.patientContactDetail.emailId = updateitem.emailAddress;
    this.item.patientContactDetail.mobileNo = updateitem.mobileNumber;

    if (updateitem.employeeDependentDetail.length > 0) {
      this.item.patientGuardianDetails.guardianRelationshipSalutation =
        updateitem.employeeDependentDetail[0].relation;
      this.item.patientGuardianDetails.guardianPrefixId =
        updateitem.employeeDependentDetail[0].prefix;
      this.item.patientGuardianDetails.guardianFirstName =
        updateitem.employeeDependentDetail[0].firstName;
      this.item.patientGuardianDetails.guardianMiddleName =
        updateitem.employeeDependentDetail[0].middleName;
      this.item.patientGuardianDetails.guardianLastName =
        updateitem.employeeDependentDetail[0].lastName;
    }
    if (updateitem.employeeContactDetail.length > 0) {
      this.item.patientContactDetail.street =
        updateitem.employeeContactDetail[0].street;
      this.item.patientContactDetail.houseNumber =
        updateitem.employeeContactDetail[0].houseNo;
      this.item.patientContactDetail.location =
        updateitem.employeeContactDetail[0].location;
      this.item.patientContactDetail.countryId =
        updateitem.employeeContactDetail[0].country;
      this.item.patientContactDetail.stateId =
        updateitem.employeeContactDetail[0].state;
      this.item.patientContactDetail.cityId =
        updateitem.employeeContactDetail[0].city;
      this.item.patientContactDetail.districtId =
        updateitem.employeeContactDetail[0].district;
      this.item.patientContactDetail.postOffice =
        updateitem.employeeContactDetail[0].postOffice;
      this.item.patientContactDetail.village =
        updateitem.employeeContactDetail[0].village;
      this.item.patientContactDetail.pincode =
        updateitem.employeeContactDetail[0].pincode;
      this.item.patientContactDetail.landOfficePhoneNo =
        updateitem.employeeContactDetail[0].landlinePhone;
      this.item.patientContactDetail.mobileNo =
        updateitem.employeeContactDetail[0].mobilePhone;
      // this.item.patientContactDetail.emailId = updateitem.employeeContactDetail[0].emailAddress;
    }

    if (
      updateitem.employeeBiometrics.filePath != undefined ||
      updateitem.employeeBiometrics.filePath != ""
    ) {
      this.item.patientPhotographDetail.imagePath =
        this.sanitizer.bypassSecurityTrustUrl(
          updateitem.employeeBiometrics.filePath,
        );
    }

    this.patientpetregComponent.onRegistrationTypeSelectedChange(
      this.item.patregi.registrationtypeId,
    );
    this.PatientContactDetailComponent.BindData(this.item.patientContactDetail);
  }

  CallBackOptionBtnClick(event) {
    if (event.event.btnText === "Save Template") {
      this.defaultTemplate.saveTemplate(this.item);
    } else if (event.event.btnText === "Save As") {
      this.defaultTemplate.saveAsTemplate(this.item);
    } else {
      // var templateName = event.event.btnText.split(" ", 2)[1];
      this.defaultTemplate.BindTemplateData(event.event.btnText);
    }
  }

  ngOnInit() {
    this.disablefield = false;
    this.Bindformgroup();
    this.patientRegistrationformGroup = this.formGroup.controls[
      "patregi"
    ] as FormGroup;
    this.patientEmergencyContactDetailformGroup = this.formGroup.controls[
      "patientEmergencyContactDetails"
    ] as FormGroup;
    this.patientDeathDetailformGroup = this.formGroup.controls[
      "patientDeathDetail"
    ] as FormGroup;
    this.patientContactDetailformGroup = this.formGroup.controls[
      "patientContactDetail"
    ] as FormGroup;
    this.refferealDetailFormGroup = this.formGroup.controls[
      "refferealDetail"
    ] as FormGroup;
    this.patientinsuranceDetailFormGroup = this.formGroup.controls[
      "patientinsuranceDetail"
    ] as FormGroup;
    this.patientfertilityinformationformGroup = this.formGroup.controls[
      "patientfertilityinformationDetail"
    ] as FormGroup;

    //console.log(this.routeid);
    if (
      this.route.snapshot.url.find((x) => x.path == "patientregistration")
      || this.route.snapshot.url.find((x) => x.path == "dashboard")
    ) {
      this.singlePage = false;
      this.IsPatientModal = true;
      if (this.route.snapshot.url.find((x) => x.path == "create")) {
        this.IsPatientModal = false;
        this.singlePage = true;
      }
    }
    this.sharedService
      .fetch_Enum_From_PatientService("SponsorType")
      .then((response: any) => {
        this.SponsorTypeTypeData = response;
      });

    if (this.routeid || this.IsPatientId) {
      if (this.IsPatientId) this.routeid = this.IsPatientId;
      if (this.routeid === "00000000-0000-0000-0000-000000000000") {
        Swal.fire({
          icon: "error",
          title: "Patient not found",
          text: "The requested patient could not be found.",
        });
        this.router.navigate(["/patient/patientregistration"]);
        return;
      }
      this.patientregistrationService
        .getPatientregistration(this.routeid)
        .then((response) => {
          if (!response?.patregi?.id) {
            Swal.fire({
              icon: "error",
              title: "Patient not found",
              text: "The requested patient could not be found.",
            });
            this.router.navigate(["/patient/patientregistration"]);
            return;
          }
          this.item = response;
          this.item.patregi.motherCrNo = response.patregi.motherCrNo;
          var RegDateTime = new Date(this.item.patregi.registrationDate);
          var hour =
            (RegDateTime.getHours() < 10 ? "0" : "") + RegDateTime.getHours();

          var minit =
            (RegDateTime.getMinutes() < 10 ? "0" : "") +
            RegDateTime.getMinutes();
          this.item.patregi.fromTime = hour + ":" + minit;
          if (this.item.patregi.id && this.item.patregi.motherCrNo) {
            this.tempNo = this.item.patregi.motherCrNo;
          } else if (this.item.patregi.id && this.item.patregi.staffCode) {
            this.tempNo = this.item.patregi.staffCode;
          } else {
            this.tempNo = undefined;
          }
          this.item.patregi.registrationDate = moment(
            this.item.patregi.registrationDate,
          );
          if (this.item.patientEmergencyContactDetails === null) {
            this.item.patientEmergencyContactDetails =
              new PatientemergencycontactdetailsModel();
          }
          if (this.item.patientContactDetail === null) {
            this.item.patientContactDetail = new PatientcontactdetailsModel();
          }

          if (this.item.patientFertilityInformationDetail === null) {
            this.item.patientFertilityInformationDetail =
              new PatientfertilityinformationdetailsModel();
          } else {
            this.item.patientFertilityInformationDetail =
              response.patientFertilityInformationDetail;
          }

          if (response.patientDeathDetail === null) {
            this.item.patientDeathDetail = new PatientdeathdetailModel();
            this.item.patientDeathDetail.checkedDeceased = false;
          } else {
            if (response.patientDeathDetail.deceased === true) {
              this.item.patientDeathDetail.checkedDeceased = true;
            } else if (
              response.patientDeathDetail.checkedDeceased === false ||
              undefined
            ) {
              this.item.patientDeathDetail.deceased = false;
            }
          }
          if (this.item.patregi.language != null) {
            this.item.patregi.language = this.item.patregi.language;
          }
          if (this.item.patientContactDetail.telephoneCode) {
            this.countryData = this.item.patientContactDetail.telephoneCode;
          }
          this.IsEditable = true;
          setTimeout(() => {
            this.patientpetregComponent?.syncPatientRegistrationFormFromItem();
          }, 0);
        })
        .catch(() => {
          Swal.fire({
            icon: "error",
            title: "Patient not found",
            text: "The requested patient could not be found.",
          });
          this.router.navigate(["/patient/patientregistration"]);
        });
    } else {
      this.AssignBlankModel();
      this.IsEditable = false;
      this.item.patientContactDetail.residentType = "Urban";
      this.item.patientEmergencyContactDetails.residentType = "Urban";
      /* For set fromgroup patient list in use popup 
      if(this.IsPopupPage) {
        this.common.setFormGroup(this.formGroup);
      }*/
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      var userId = this.common.getTokenValue("UserId");

      this.pckSharedService.preferenceSubject.subscribe(
        (preferenceResponse: any) => {
          if (preferenceResponse) {

            var facilityData = preferenceResponse?.facilityId;

            this.sharedService
              .getgeneralApplicationconfiguration(this.filter)
              .then((response) => {
                var foundOut = response.body.find(
                  (x) => x.facilityId == facilityData,
                );

                if (foundOut) {
                  this.item.patregi.facilityId = facilityData;
                  this.isPatientPrefixReq = foundOut?.isPatientprefixMandatory;
                  this.saveUnregisterPatient = foundOut?.saveUnregisterPatient;
                  if (foundOut?.language) {
                    this.item.patregi.language = foundOut.language;
                  }
                }
                if (!foundOut) {
                  this.sharedservice
                    .getSystemSetting(userId).then(res => {
                      var foundOutSys = response.body.find(
                        (x) => x.facilityId == res?.facilityId,
                      );
                      this.item.patregi.facilityId = res?.facilityId;
                      if (foundOut) {
                        this.isPatientPrefixReq = foundOut?.isPatientprefixMandatory;
                        this.saveUnregisterPatient = foundOut?.saveUnregisterPatient;
                      }
                      setTimeout(() => {
                        this.patientpetregComponent?.syncPatientRegistrationFormFromItem();
                      }, 0);
                    });
                } else {
                  setTimeout(() => {
                    this.patientpetregComponent?.syncPatientRegistrationFormFromItem();
                  }, 0);
                }
              });
          }
        },
      );

      // this.sharedService.getUserPreference(userId).then((preferenceResponse) => {
      //   if(preferenceResponse) {
      //     var facilityData = preferenceResponse.facilityId;
      //     this.sharedService.getgeneralApplicationconfiguration(this.filter).then((response) => {
      //       var foundOut = response.body.find(x => x.facilityId == facilityData);
      //       this.item.patregi.language = foundOut.language;
      //     })
      //   }
      // });
    }
  }


  panelOpenState = false;
  isDisabled = true;
  step = 0;

  get f() {
    return this.formGroup.controls;
  }
  recieveData(event) {
    this.item = event.templateItem;
  }

  public AssignBlankModel() {
    this.item = new PatientregistrationModel();
    this.item.patregi = new PatregiModel();

    if (this.selectedAppointmentDate && this.selectedAppointmentTime) {
      console.log('Patient Registration - Using selected appointment date/time:', {
        date: this.selectedAppointmentDate,
        time: this.selectedAppointmentTime
      });

      const appointmentDate = moment(this.selectedAppointmentDate, 'DD/MM/YYYY');
      if (appointmentDate.isValid()) {
        this.item.patregi.registrationDate = appointmentDate;
        this.item.patregi.fromTime = this.selectedAppointmentTime;
        console.log('Set registration date to:', appointmentDate.format('DD/MM/YYYY'));
        console.log('Set registration time to:', this.selectedAppointmentTime);


        this.item.patregi.isUnregistered = true;
      } else {
        console.warn('Invalid appointment date format, using current date/time');
        this.item.patregi.registrationDate = moment();
        var _time = new Date();
        this.item.patregi.fromTime =
          (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
          ":" +
          (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
      }
    } else {
      // Default to current date/time if no appointment context
      console.log('Patient Registration - No appointment context, using current date/time');
      this.item.patregi.registrationDate = moment();
      var _time = new Date();
      this.item.patregi.fromTime =
        (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
        ":" +
        (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    }

    this.item.patregi.status = "ACTIVE";
    this.item.patientFertilityInformationDetail =
      new PatientfertilityinformationdetailsModel();
    this.item.patientContactDetail = new PatientcontactdetailsModel();
    this.item.patientEmergencyContactDetails =
      new PatientemergencycontactdetailsModel();
    this.item.patientDeathDetail = new PatientdeathdetailModel();
    this.item.patientFingerPrintDetail = new PatientfingerprintdetailModel();
    this.item.patientGuardianDetails = new PatientguardiandetailsModel();
    this.item.patientInsuranceCardImage = new PatientinsurancecardimageModel();
    this.item.patientPersonalInfo = new PatientpersonalinfoModel();
    this.item.patientPersonalIdentificationDetails =
      new Array<PatientpersonalidentificationdetailsModel>();
    this.item.patientPhotographDetail = new PatientphotographdetailModel();
    this.item.patientReferralDetails = new PatientrefferealdetailModel();
    this.item.patientSignatureDetail = new PatientsignaturedetailModel();
    this.item.patientInsuranceDetail = new Array<PatientinsurancedetailModel>();
  }
  Bindformgroup() {
    this.formGroup = this._fb.group({
      ////MobileNo: new FormControl("", Validators.required),
      patregi: new FormGroup({
        AliasName: new FormControl(null),
        MotherCrNo: new FormControl(null),
        StaffCode: new FormControl(null),
        Code: new FormControl("", Validators.required),
        Status: new FormControl(null),
        RegistrationtypeId: new FormControl("", Validators.required),
        RegistrationDate: new FormControl(
          { value: "", disabled: true },
          Validators.compose([Validators.required]),
        ),
        PatientprefixId: new FormControl(null),
        FirstName: new FormControl("", Validators.required),
        MiddleName: new FormControl(null),
        LastName: new FormControl(null),
        GuardianRelationshipSalutation: new FormControl(null),
        GuardianPrefix: new FormControl(null),
        GuardianFirstName: new FormControl(null),
        GuardianMiddleName: new FormControl(null),
        GuardianLastName: new FormControl(null),
        Gender: new FormControl("", Validators.required),
        BloodGroup: new FormControl(null),
        GuardianMobileNo: new FormControl(null),
        dob: new FormControl(null),
        validTill: new FormControl({ value: "", disabled: true }),
        PatienttypeId: new FormControl(null),
        FromTime: new FormControl("", Validators.required),
        Year: new FormControl("", Validators.required),
        Month: new FormControl(null),
        Day: new FormControl(null),
        Language: new FormControl(null),
        AgeType: new FormControl(null),
        FacilityId: new FormControl(null),
      }),
      patientContactDetail: new FormGroup({
        HouseNumber: new FormControl(null),
        Street: new FormControl(null),
        CountryName: new FormControl(null),
        StateName: new FormControl(null),
        DistrictName: new FormControl(null),
        CityName: new FormControl(null),
        Pincode: new FormControl(null),
        LandOfficePhoneNo: new FormControl(null),
        LandHomePhoneNo: new FormControl(null),
        Village: new FormControl(null),
        MobileNo: new FormControl(null, [
          Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),
          Validators.maxLength(17),
        ]),
        EmailId: new FormControl("", Validators.email),
        Location: new FormControl(null),
        PostOffice: new FormControl(null),
        CountryCode: new FormControl(null),
      }),
      patientEmergencyContactDetails: new FormGroup({
        PatientprefixId: new FormControl(null),
        ContactPersonFirstName: new FormControl(null),
        ContactPersonMiddleName: new FormControl(null),
        ContactPersonLastName: new FormControl(null),
        Relationship: new FormControl(null),
        MobileNo: new FormControl(null),
        EmailId: new FormControl("", Validators.email),
        ContactPersonMiddlename: new FormControl(null),
        HouseNumber: new FormControl(null),
        Street: new FormControl(null),
        CountryName: new FormControl(null),
        StateName: new FormControl(null),
        DistrictName: new FormControl(null),
        CityName: new FormControl(null),
        Pincode: new FormControl(null),
        LandOfficePhoneNo: new FormControl(null),
        LandHomePhoneNo: new FormControl(null),
        Village: new FormControl(null),
        Location: new FormControl(null),
        PostOffice: new FormControl(null),
      }),
      patientDeathDetail: new FormGroup({
        DeathReason: new FormControl(null),
        DateOfDeath: new FormControl(null),
      }),
      refferealDetail: new FormGroup({
        referredBy: new FormControl(null),
        ReferredTo: new FormControl(null),
        ReferringDate: new FormControl(null),
      }),
      patientinsuranceDetail: new FormGroup({
        SponsorType: new FormControl(null),
        OrganizationName: new FormControl(null),
        EmployeeNo: new FormControl(""),
        PolicyNo: new FormControl(""),
        StartDate: new FormControl(""),
        EndDate: new FormControl(""),
        PolicyHolderName: new FormControl(""),
        CertificateNumber: new FormControl(""),
        PatientOrganizationName: new FormControl(null),
        PolicyHolderRelation: new FormControl(null),
      }),
      patientfertilityinformationDetail: new FormGroup({
        PatientprefixId: new FormControl(null),
        Gender: new FormControl("", Validators.required),
        TypeValue: new FormControl("", Validators.required),
        FirstName: new FormControl("", Validators.required),
        MiddleName: new FormControl(null),
        LastName: new FormControl(null),
        dob: new FormControl(null),
        Year: new FormControl("", Validators.required),
        Month: new FormControl(null),
        Day: new FormControl(null),
        AgeType: new FormControl(null),
        FileNo: new FormControl("", [
          Validators.required,
          Validators.pattern(/^\S*$/),
        ]),
        CountryCode: new FormControl(null),
        MobileNo: new FormControl(null, [
          Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),
          Validators.maxLength(17),
        ]),
        EmailId: new FormControl("", Validators.email),
      }),
    });
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onBackClick() {
    if (this.singlePage == true) {
      this.router.navigate(["dashboard"]);
    }
    this.backToList();
  }

  public backToList(data?) {

    if (this.IsModal) {
      this.CallBackOnCancel.emit(true);
      return;
    }
    if (this.IsPatientModal) {
      this.CallBackOnCancel.emit(true);
      return;
    }

    // Handle other modal scenarios
    if (!this.singlePage) {
      this.closeModal.emit();
      return;
    }

    if (data?.type === 'register') {
      this.router.navigate(['/dashboard'], { queryParams: { patientId: data?.patientId } });
      return;
    }

    if (this.singlePage == true) {
      this.router.navigate(["patient/patientregistration"]);
      return;
    }

    // Default fallback - navigate to patient registration list
    this.router.navigate(["patient/patientregistration"]);
  }
  getCountrychangedata(event) {
    event = this.item.patientContactDetail.countryId;
    this.countryData = this.item.patientContactDetail.telephoneCode;
    this.formatter(this.item.patientContactDetail.telephoneCode);
    this.ontelephonecodeSelection("", true);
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
            this.BindMasterCountryCode(term).then(() => {
              resolve(this.telephonecodeFetchData);
              return this.telephonecodeFetchData;
            });
          }),
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      }),
    );

  ontelephonecodeSelection(event: any, isdefualt = false) {
    if (isdefualt == false)
      this.item.patientContactDetail.telephoneCode = event.item.telephoneCode;
    if (this.item.patientContactDetail.telephoneCode == "91") {
      //this.patientContactDetailformGroup.get("MobileNo").setValidators([Validators.minLength(10), Validators.maxLength(17)]);
      this.patientContactDetailformGroup
        .get("MobileNo")
        .setValidators([
          Validators.required,
          Validators.pattern(this.ptrn.mobile),
          Validators.minLength(6),
          Validators.maxLength(17),
        ]);
    } else {
      this.patientContactDetailformGroup
        .get("MobileNo")
        .setValidators(Validators.required);
    }
    this.patientContactDetailformGroup.get("MobileNo").updateValueAndValidity();
    this.patientContactDetailformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }
  private BindMasterCountryCode(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getCountyList(
          "contains(tolower((telephonecode)),tolower('" +
          term +
          "')) or contains(tolower((displayName)),tolower('" +
          term +
          "'))",
          "id,displayName,telephonecode,code",
        ),
      ]).then(function (response: any) {
        response[0].value.forEach((element) => {
          element.displayName = element.telephoneCode;
          element.name = element.telephoneCode;
        });
        current.telephonecodeFetchData = response[0].value;
        resolve();
      });
    });
  }

  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.patientRegistrationformGroup.controls[fcName].setErrors({
          incorrect: true,
        });
      }
      if (fcName === "dob") {
        var today = moment();
        var dobDate = moment(inputDate);
        if (today.diff(dobDate) <= 0) {
          this.patientRegistrationformGroup.controls[fcName].setErrors({
            incorrect: true,
          });
        }
      }
      if (fcName === "ReferringDate") {
        var today = moment();
        var dobDate = moment(inputDate);
        if (today.diff(dobDate) <= 0) {
          this.refferealDetailFormGroup.controls[fcName].setErrors({
            incorrect: true,
          });
        }
      }
    } catch {
      this.patientRegistrationformGroup.controls[fcName].setErrors({
        incorrect: true,
      });
    }
  }
  newBornvalidation() {
    if (this.item.patregi.newborn) {
      // this.GuardianFirstNameReq = false;
      // this.GuardianLastNameReq = false;
      // this.LastNameReq = false;
      this.DobReq = false;
      this.PatientPrefixReq = true;
      //this.GuardianRelationshipSalutationReq = true;
      // this.patientRegistrationformGroup.get("LastName").setErrors(null);
      // this.patientRegistrationformGroup.get("GuardianFirstName").setErrors(null);
      // this.patientRegistrationformGroup.get("GuardianLastName").setErrors(null);
      this.patientRegistrationformGroup
        .get("PatientprefixId")
        .setValidators([Validators.required]);
      //this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setValidators([Validators.required]);

      this.patientRegistrationformGroup.controls[
        "PatientprefixId"
      ].updateValueAndValidity();
      // this.patientRegistrationformGroup.controls["GuardianRelationshipSalutation"].updateValueAndValidity();
      this.patientRegistrationformGroup.updateValueAndValidity();
    }
  }
  accidentValidation() {
    this.PatientPrefixReq = false;
    this.LastNameReq = false;
    this.DobReq = false;
    // this.GuardianRelationshipSalutationReq = false;
    // this.GuardianPrefixIdReq = false;
    // this.GuardianFirstNameReq = false;
    // this.GuardianLastNameReq = false;
    this.patientRegistrationformGroup
      .get("PatientprefixId")
      .setValidators(null);
    this.patientRegistrationformGroup.get("PatientprefixId").setErrors(null);
    this.patientRegistrationformGroup.get("LastName").setValidators(null);
    this.patientRegistrationformGroup.get("LastName").setErrors(null);
    // this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setValidators(null);
    // this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setErrors(null);
    // this.patientRegistrationformGroup.get("GuardianPrefix").setValidators(null);
    // this.patientRegistrationformGroup.get("GuardianPrefix").setErrors(null);
    // this.patientRegistrationformGroup.get("GuardianFirstName").setValidators(null);
    // this.patientRegistrationformGroup.get("GuardianFirstName").setErrors(null);
    // this.patientRegistrationformGroup.get("GuardianLastName").setValidators(null);
    // this.patientRegistrationformGroup.get("GuardianLastName").setErrors(null);
    this.patientRegistrationformGroup.get("dob").setValidators(null);
    this.patientRegistrationformGroup.get("dob").setErrors(null);
    this.patientRegistrationformGroup.get("Year").setValidators(null);
    this.patientRegistrationformGroup.get("Year").setErrors(null);

    this.patientRegistrationformGroup.updateValueAndValidity();

    this.patientpetregComponent.EmergencyBased = false;

    if (this.personalidentification) {
      this.patientPersonalIdentificationDetails =
        this.personalidentification.getData();
      if (
        this.isIdentificationRequired === true &&
        this.IsPersonalIdentification == true &&
        this.patientPersonalIdentificationDetails.length === 0
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.PersonalIdentificationMsg"),
        );
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.contact"),
        );
        return;
      } else {
        this.item.patientPersonalIdentificationDetails =
          this.personalidentification.getData();
      }
    }
  }

  focusOnInvalidControl(formGroup: FormGroup) {
    try {
      Object.keys(formGroup.controls).forEach((key) => {
        const controlErrors: ValidationErrors = formGroup.get(key).errors;
        if (controlErrors != null) {
          Object.keys(controlErrors).forEach((keyError) => {
            console.log(
              "Key control: " +
              key +
              ", keyError: " +
              keyError +
              ", err value: ",
            );
            if (document.getElementById(key) != undefined) {
              if (
                document.getElementById(key).getElementsByTagName("mat-select")
                  .length > 0
              )
                (<any>(
                  document
                    .getElementById(key)
                    .getElementsByTagName("mat-select")[0]
                )).focus();
              else if (
                document
                  .getElementById(key)
                  .getElementsByTagName("gc-maskinput").length > 0
              )
                (<any>(
                  document
                    .getElementById(key)
                    .getElementsByTagName("gc-maskinput")[0]
                )).focus();
              else if (
                document.getElementById(key).getElementsByTagName("input")
                  .length > 1
              )
                (<any>(
                  document.getElementById(key).getElementsByTagName("input")[1]
                )).focus();
              else if (
                document.getElementById(key).getElementsByTagName("input")
              )
                (<any>(
                  document.getElementById(key).getElementsByTagName("input")[0]
                )).focus();

              throw "return";
            }
          });
        }
      });
    } catch (error) { }
  }

  getPincodeErrorMessage(Formgroup: FormGroup) {
    const control = Formgroup.controls["Pincode"];
    if (!control.errors) return "";

    if (control.errors["required"]) {
      return "Pincode is required";
    }

    if (control.errors["minlength"]) {
      return `Pincode must be ${control.errors["minlength"].requiredLength} digits`;
    }

    if (control.errors["maxlength"]) {
      return `Pincode cannot exceed ${control.errors["maxlength"].requiredLength} digits`;
    }

    if (control.errors["pattern"]) {
      return "Pincode must contain only numbers";
    }

    return "Invalid pincode";
  }

  async save(event, type = '') {
    this.submitted = true;
    this.hideSave = false;
    if (this.isPatientPrefixReq) {
      this.patientRegistrationformGroup
        .get("PatientprefixId")
        .setValidators([Validators.required]);
    } else {
      this.patientRegistrationformGroup
        .get("PatientprefixId")
        .clearValidators();
    }
    this.patientRegistrationformGroup.get("PatientprefixId").updateValueAndValidity();
    this.formGroup.markAllAsTouched();
    this.formGroup.updateValueAndValidity();
    if (this.patientContactDetailformGroup.controls["Pincode"].invalid) {
      const errorMsg = this.getPincodeErrorMessage(
        this.patientContactDetailformGroup,
      );
      this.formValidationService.showFailerToast(errorMsg);
      this.submitted = false;
      this.cdr.detectChanges();
      return;
    }

    if (
      this.patientEmergencyContactDetailformGroup.controls["Pincode"].invalid
    ) {
      // this.formValidationService.showFailerToast(this.translationService.translate("Common.InvalidPincode"));
      const errorMsg = this.getPincodeErrorMessage(
        this.patientEmergencyContactDetailformGroup,
      );
      this.formValidationService.showFailerToast(errorMsg);
      this.selectedtabIndex = 3;
      // this.focusOnInvalidControl(this.patientEmergencyContactDetailformGroup);
      // this.IsExpandContactDetail = true;
      this.submitted = false;
      this.cdr.detectChanges();
      return;
    }

    this.patientRegistrationformGroup.controls["Code"].setValue(
      this.item.patregi.code,
    );
    if (this.common.isFromTemplate) {
      this.common.templateData = this.item;
      this.common.isFromTemplate = false;
      return;
    }

    try {
      let button =
        event.srcElement.disabled === undefined
          ? event.srcElement.parentElement
          : event.srcElement;
      // setTimeout(function () {
      //   this.hideSave = false;
      //   (button as HTMLElement).removeAttribute('disabled');
      // }, 500);
      ////this.formGroup.controls["Code"].setValue(this.item.Code);
      this.item.patregi.status = this.item.patregi.status.toUpperCase();
      this.formGroup.markAllAsTouched();

      if (
        this.item.patregi.lastName != undefined &&
        this.item.patregi.lastName.length > 0
      ) {
        this.item.patregi.lastName = this.item.patregi.lastName.trim();
      }
      if (
        this.item.patientGuardianDetails.guardianFirstName != undefined &&
        this.item.patientGuardianDetails.guardianFirstName.length > 0
      ) {
        this.item.patientGuardianDetails.guardianFirstName =
          this.item.patientGuardianDetails.guardianFirstName.trim();
      }
      if (
        this.item.patientGuardianDetails.guardianLastName != undefined &&
        this.item.patientGuardianDetails.guardianLastName.length > 0
      ) {
        this.item.patientGuardianDetails.guardianLastName =
          this.item.patientGuardianDetails.guardianLastName.trim();
      }

      this.IsValidDate(this.item.patregi.registrationDate, "RegistrationDate");
      this.IsValidDate(
        this.item.patientReferralDetails.referringDate,
        "ReferringDate",
      );
      if (this.item.patregi.dob != undefined) {
        this.IsValidDate(this.item.patregi.dob, "dob");
        this.item.patregi.dob = moment(this.item.patregi.dob).utc(true);
        //  this.item.patregi.dob = moment.utc(this.item.patregi.dob)
      } else {
        if (
          this.item.patientGuardianDetails.regCategory ===
          "ACCIDENTANDEMERGENCYCATEGORY"
        ) {
          this.accidentValidation();
          this.DobReq = false;
          this.patientRegistrationformGroup.get("dob").setValidators(null);
          this.patientRegistrationformGroup
            .get("dob")
            .setErrors({ required: false });
        } else {
          this.DobReq = true;
          // this.patientpetregComponent.DobReq = true;
          this.patientRegistrationformGroup
            .get("dob")
            .setValidators([Validators.required]);
          this.patientRegistrationformGroup
            .get("dob")
            .setErrors({ required: true });
          this.patientDeathDetailformGroup.controls["dob"].setErrors({
            incorrect: true,
          });
          this.hideSave = false;
          this.submitted = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
        this.patientRegistrationformGroup.updateValueAndValidity();
      }
      if (this.item.patientDeathDetail.checkedDeceased) {
        var dateobj = moment(this.item.patientDeathDetail.deceasedDatetime);
        if (dateobj.isValid() === false) {
          this.patientDeathDetailformGroup.controls["DateOfDeath"].setErrors({
            incorrect: true,
          });
        }
        this.patientDeathDetailformGroup
          .get("DeathReason")
          .setValidators([Validators.required]);
      } else {
        this.patientDeathDetailformGroup.get("DateOfDeath").setErrors(null);
        this.patientDeathDetailformGroup.get("DeathReason").setValidators(null);
      }

      if (
        this.item.patientDeathDetail.deceasedDatetime &&
        (this.item.patientDeathDetail.deceasedDatetime.toString() ===
          "Invalid date" ||
          this.item.patientDeathDetail.deceasedDatetime == null)
      ) {
        this.item.patientDeathDetail.deceasedDatetime = null;
      } else {
        var ddateFromat = moment(
          this.item.patientDeathDetail.deceasedDatetime,
        ).format(this.common.momentFormat);
        let newDate = new Date(ddateFromat);
        this.item.patientDeathDetail.deceasedDatetime = newDate;
      }
      // button.setAttribute('disabled', true);
      this.patientDeathDetailformGroup.updateValueAndValidity();

      if (
        this.patientRegistrationformGroup.controls["Year"].value >= 0 &&
        this.patientRegistrationformGroup.controls["Year"].value < 126
      ) {
        this.patientRegistrationformGroup.controls["Year"].setErrors(null);
      } else {
        this.patientRegistrationformGroup.controls["Year"].setErrors({
          CustomError: true,
        });
        this.hideSave = false;
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      this.patientRegistrationformGroup.updateValueAndValidity();
      if (this.formGroup.invalid) {
        this.hideSave = false;
        this.newBornvalidation();
        if (this.patientRegistrationformGroup.invalid) {
          this.focusOnInvalidControl(this.patientRegistrationformGroup);
          for (const name in this.patientRegistrationformGroup.controls) {
            if (this.patientRegistrationformGroup.controls[name].invalid) {
              console.log(name);
            }
          }
          this.hideSave = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else if (
          this.formGroup.controls["patientContactDetail"] != null &&
          this.formGroup.controls["patientContactDetail"].invalid == true
        ) {
          // this.step = 2;
          if (this.patientContactDetailformGroup.controls["MobileNo"].invalid) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.contact"),
            );
            this.selectedtabIndex = 0;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          } else {
            this.selectedtabIndex = 2;
            this.focusOnInvalidControl(this.patientContactDetailformGroup);
            this.IsExpandContactDetail = true;
            this.hideSave = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }
        } else if (
          this.formGroup.controls["patientEmergencyContactDetails"] != null &&
          this.formGroup.controls["patientEmergencyContactDetails"].invalid ==
          true
        ) {
          // this.step = 3;
          this.selectedtabIndex = 3;
          this.focusOnInvalidControl(
            this.patientEmergencyContactDetailformGroup,
          );
          this.IsExpandEmgContactDetail = true;
          this.hideSave = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else if (
          this.formGroup.controls["patientfertilityinformationDetail"] !=
          null &&
          this.formGroup.controls["patientfertilityinformationDetail"]
            .invalid == true
        ) {
          // this.step = 3;
          this.selectedtabIndex = 4;
          this.focusOnInvalidControl(this.patientfertilityinformationformGroup);
          this.IsExpandFertilityInformation = true;
          this.hideSave = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else if (this.patientDeathDetailformGroup.invalid) {
          for (const name in this.patientDeathDetailformGroup.controls) {
            this.focusOnInvalidControl(this.patientDeathDetailformGroup);
            if (this.patientDeathDetailformGroup.controls[name].invalid) {
              console.log(name);
            }
          }
          // this.step = 7;
          this.IsExpandPatientDeathDetail = true;
          this.hideSave = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else {
          // button.setAttribute('disabled', true);
          this.hideSave = true;
        }
      } else {
        // button.setAttribute('disabled', true);
        this.hideSave = true;
      }
      if (this.personalidentification) {
        this.patientPersonalIdentificationDetails =
          this.personalidentification.getData();
        if (
          this.isIdentificationRequired === true &&
          this.IsPersonalIdentification == true &&
          this.patientPersonalIdentificationDetails.length === 0
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "Common.PersonalIdentificationMsg",
            ),
          );
          this.hideSave = false;
          this.submitted = false;
          this.selectedtabIndex = 1;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        } else {
          this.item.patientPersonalIdentificationDetails =
            this.personalidentification.getData();
          if (
            this.item.patientPersonalIdentificationDetails.find(
              (x) =>
                x.identificationTypeId == undefined && x.identificationNo == "",
            )
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "Common.PersonalIdentificationMsg",
              ),
            );
            this.hideSave = false;
            this.submitted = false;
            this.selectedtabIndex = 1;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          } else if (this.personalidentification.tableComponent.isEditMode()) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "showSuccessToast.PersolnalIdGrid",
              ),
            );
            this.hideSave = false;
            this.submitted = false;
            this.selectedtabIndex = 1;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }
        }
      }

      if (this.item.patientDeathDetail.checkedDeceased == true) {
        this.item.patientDeathDetail.deceased = true;
      } else {
        this.item.patientDeathDetail.deceased = false;
      }

      this.item.patientContactDetail.contactType = "ContactDetail";
      this.item.patientEmergencyContactDetails.contactType = "EmergencyDetail";

      if (
        this.item.patientPhotographDetail.imagePath != undefined &&
        typeof this.item.patientPhotographDetail.imagePath != "string"
      ) {
        this.item.patientPhotographDetail.imagePath =
          this.item.patientPhotographDetail.imagePath.changingThisBreaksApplicationSecurity;
      }

      if (
        this.item.patientSignatureDetail.imagePath != undefined &&
        typeof this.item.patientSignatureDetail.imagePath != "string"
      ) {
        this.item.patientSignatureDetail.imagePath =
          this.item.patientSignatureDetail.imagePath.changingThisBreaksApplicationSecurity;
      }

      if (
        this.item.patientFingerPrintDetail != null &&
        this.item.patientFingerPrintDetail.imageList != null &&
        this.item.patientFingerPrintDetail.imageList.length > 0
      ) {
        this.item.patientFingerPrintDetail.imageList.forEach((element) => {
          if (
            element.imagePath != undefined &&
            typeof element.imagePath != "string"
          ) {
            element.imagePath =
              element.imagePath.changingThisBreaksApplicationSecurity;
          }
        });
      }

      if (this.item.patientContactDetail.residentType === "Urban") {
        this.item.patientContactDetail.districtId =
          "00000000-0000-0000-0000-000000000000";
        this.item.patientContactDetail.district =
          "00000000-0000-0000-0000-000000000000";
      } else if (this.item.patientContactDetail.residentType === "Rural") {
        this.item.patientContactDetail.cityId =
          "00000000-0000-0000-0000-000000000000";
        this.item.patientContactDetail.city =
          "00000000-0000-0000-0000-000000000000";
        this.item.patientContactDetail.houseNumber = "";
        this.item.patientContactDetail.street = "";
      }

      if (
        this.item.patregi.staffCode != null &&
        this.item.patregi.staffCode != undefined &&
        this.item.patregi.staffCode != ""
      )
        this.item.patregi.staffCode = this.item.patregi.staffCode["name"]
          ? this.item.patregi.staffCode["name"]
          : this.item.patregi.staffCode;

      // var dateFromat = moment(this.item.patregi.registrationDate).format(this.common.momentDateFormat);
      var dateFromat = moment(this.item.patregi.registrationDate).format(
        this.common.momentFormat,
      );
      // this.item.patregi.dob = moment(this.item.patregi.dob).format(this.common.momentFormat);
      this.item.patregi.registrationDate = moment.utc(
        dateFromat + " " + this.item.patregi.fromTime,
      );

      if (this.item.patientContactDetail) {
        if (
          this.item.patientContactDetail.countryId === undefined ||
          this.item.patientContactDetail.countryId === null ||
          this.item.patientContactDetail.countryId === ""
        ) {
          this.item.patientContactDetail.countryId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientContactDetail.stateId === undefined ||
          this.item.patientContactDetail.stateId === null ||
          this.item.patientContactDetail.stateId === ""
        ) {
          this.item.patientContactDetail.stateId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientContactDetail.cityId === undefined ||
          this.item.patientContactDetail.cityId === null ||
          this.item.patientContactDetail.cityId === ""
        ) {
          this.item.patientContactDetail.cityId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientContactDetail.districtId === undefined ||
          this.item.patientContactDetail.districtId === null ||
          this.item.patientContactDetail.districtId === ""
        ) {
          this.item.patientContactDetail.districtId =
            "00000000-0000-0000-0000-000000000000";
        }
      }

      if (this.item.patientEmergencyContactDetails) {
        if (
          this.item.patientEmergencyContactDetails.countryId === undefined ||
          this.item.patientEmergencyContactDetails.countryId === null ||
          this.item.patientEmergencyContactDetails.countryId === ""
        ) {
          this.item.patientEmergencyContactDetails.countryId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientEmergencyContactDetails.stateId === undefined ||
          this.item.patientEmergencyContactDetails.stateId === null ||
          this.item.patientEmergencyContactDetails.stateId === ""
        ) {
          this.item.patientEmergencyContactDetails.stateId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientEmergencyContactDetails.cityId === undefined ||
          this.item.patientEmergencyContactDetails.cityId === null ||
          this.item.patientEmergencyContactDetails.cityId === ""
        ) {
          this.item.patientEmergencyContactDetails.cityId =
            "00000000-0000-0000-0000-000000000000";
        }
        if (
          this.item.patientEmergencyContactDetails.districtId === undefined ||
          this.item.patientEmergencyContactDetails.districtId === null ||
          this.item.patientEmergencyContactDetails.districtId === ""
        ) {
          this.item.patientEmergencyContactDetails.districtId =
            "00000000-0000-0000-0000-000000000000";
        }
      }

      var DuplicatePatientData =
        await this.patientregistrationService.GetPatientByMobileDobName(
          this.item.patientContactDetail.mobileNo,
          moment(this.item.patregi.dob).format("YYYY-MM-DD"),
          this.item.patregi.firstName,
          this.item.patregi.lastName,
        );

      if (
        DuplicatePatientData != null &&
        DuplicatePatientData != undefined &&
        DuplicatePatientData != ""
      ) {
        if (this.item.patregi.id != DuplicatePatientData.id) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "PatientRegistration.DuplicatePatientFound",
            ),
          );
          this.hideSave = false;
          this.submitted = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
      }

      this.getDublicatePatientWithCheckMobileNo(
        this.item.patientContactDetail.mobileNo,
        this.item.patregi.id == undefined ? "" : this.item.patregi.id,
      ).then(async (status: any) => {
        if (status == "cancel") {
          this.hideSave = false;
          //  this.item.patientContactDetail.mobileNo = "";
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
        if (!this.item?.patregi?.patientprefixId) {
          if (this.item?.patregi?.gender == 'MALE') {
            this.item.patregi.patientprefixId = '17d34334-0ce1-4d46-9b3e-b02020d31ed5';
          } else if (this.item?.patregi?.gender == 'FEMALE') {
            this.item.patregi.patientprefixId = '67055fae-c44f-4c7c-ab03-1279e84b2197';
          } else {
            this.item.patregi.patientprefixId = '17108010-6573-498b-875d-2c5000fac844';
          }
        }
        // this.item.patregi.patientprefixId = '00000000-0000-0000-0000-000000000000';
        if (this.item.patregi.id) {
          this.patientregistrationService.update(this.item).then(
            (response: any) => {
              this.hideSave = true;
              this.formValidationService.showSuccessToast(
                this.translationService.translate("showSuccessToast.updated"),
              );
              if (this.IsModal) {
                this.CallBackOnSubmit.emit(true);
              } else if (this.IsPatientModal) {
                if (type === 'register') {
                  // For Save & Create Appointment, emit patient data with register flag
                  const patientData = {
                    ...this.item,
                    register: true,
                    id: this.item?.patregi?.id || response?.id,
                    patregi: { ...this.item.patregi, id: this.item?.patregi?.id || response?.id }
                  };
                  this.CallBackOnSubmit.emit(patientData);
                  if (this.IsSaveAppointment)
                    this.router.navigate(['/dashboard'], { queryParams: { patientId: patientData?.id } });
                } else {
                  // For Save & Close, just emit true to close the modal
                  this.CallBackOnSubmit.emit(true);
                }
              }
              else {
                const data = {
                  type: type,
                  patientId: response?.id,
                }
                this.backToList(type ? data : '');
              }
              this.hideSave = false;
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected,
              );

              if (rejected && rejected.errors)
                this.personalidentification.showError(rejected.errors);

              this.hideSave = false;
              this.submitted = false;
              (button as HTMLElement).removeAttribute("disabled");
            },
          );
        } else {
          // IF saveUnregisterPatient = false AND registration date/time is current → Call this.patientregistrationService.create(this.item)
          // ELSE (all other cases) → Call this.patientregistrationService.createunRegisterPatient(this.item)

          const isCurrentDateTime = moment(this.item.patregi.registrationDate).isSame(moment(), 'day') &&
            this.item.patregi.fromTime === moment().format('HH:mm');

          // Ensure configuration data is loaded, if not load it synchronously
          if (!this.configuationData || this.configuationData.length === 0) {
            console.warn('Configuration data not loaded, loading now...');
            await this.loadConfigurationData();
          }

          const saveUnregisterPatientIsTrue = this.configuationData?.some(config => config.saveUnregisterPatient === true && config.facilityId == this.item.patregi.facilityId);

          if (this.saveUnregisterPatient && !isCurrentDateTime) {
            this.sharedService.createunRegisterPatient(this.item).then(
              (response: any) => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate(
                    "showSuccessToast.recordsave",
                  ),
                );
                this.hideSave = true;
                this.AssignBlankModel();
                this.patientpetregComponent.year.setValue("");
                if (this.personalidentification) {
                  this.personalidentification.clearItem();
                }
                const data = {
                  type: type,
                  patientId: response?.id,
                }
                if (this.IsModal) {
                  this.CallBackOnSubmit.emit(true);
                } else if (this.IsPatientModal) {
                  if (type === 'register') {
                    // For Save & Create Appointment, emit patient data with register flag
                    const patientData = {
                      ...response,
                      register: true,
                      id: response?.id || response?.patregi?.id,
                      patregi: { ...response.patregi, id: response?.id || response?.patregi?.id }
                    };
                    this.CallBackOnSubmit.emit(patientData);
                    if (this.IsSaveAppointment)
                      this.router.navigate(['/dashboard'], { queryParams: { patientId: patientData?.id } });
                  } else {
                    // For Save & Close, just emit true to close the modal
                    this.CallBackOnSubmit.emit(true);
                  }
                } else {
                  if (this.option === undefined || this.option === "null") {
                    this.backToList(type ? data : '');
                  } else {
                    this.AssignBlankModel();
                    this.item.patregi.registrationDate = moment().toISOString();
                    if (this.item.patregi.registrationDate != undefined) {
                      var regdate = new Date(this.item.patregi.registrationDate);
                      regdate.setFullYear(regdate.getFullYear() + 1);
                      this.item.patregi.validTill = regdate;
                    }
                    this.patientpetregComponent.ageyear = 0;
                    this.patientpetregComponent.agemonth = 0;
                    this.patientpetregComponent.ageday = 0;
                    this.submitted = false;
                  }
                  this.backToList(type ? data : '');
                }
                this.hideSave = false;
              },
              (rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected,
                );
                if (rejected && rejected.errors)
                  this.personalidentification.showError(rejected.errors);
                this.hideSave = false;
                this.submitted = false;
                (button as HTMLElement).removeAttribute("disabled");
              },
            );
          } else {
            //   // Call this.patientregistrationService.create(this.item)
            this.patientregistrationService.create(this.item).then(
              (response: any) => {
                console.log('patientregistrationService.create response:', response);
                this.formValidationService.showSuccessToast(
                  this.translationService.translate(
                    "showSuccessToast.recordsave",
                  ),
                );
                this.hideSave = true;
                this.AssignBlankModel();
                this.patientpetregComponent.year.setValue("");
                if (this.personalidentification) {
                  this.personalidentification.clearItem();
                }
                if (this.IsModal) {
                  this.CallBackOnSubmit.emit(true);
                } else if (this.IsPatientModal) {
                  console.log('IsPatientModal true in create, type:', type);
                  if (type === 'register') {
                    // For Save & Create Appointment, emit patient data with register flag
                    const patientData = {
                      ...response,
                      register: true,
                      id: response?.id || response?.patregi?.id,
                      patregi: { ...response.patregi, id: response?.id || response?.patregi?.id }
                    };
                    console.log('Emitting patient data for register (create):', patientData);
                    this.CallBackOnSubmit.emit(patientData);
                    if (this.IsSaveAppointment)
                      this.router.navigate(['/dashboard'], { queryParams: { patientId: patientData?.id } });
                  } else {
                    // For Save & Close, just emit true to close the modal
                    console.log('Emitting true for save and close (create)');
                    this.CallBackOnSubmit.emit(true);
                  }
                } else {
                  const data = {
                    type: type,
                    patientId: response?.id,
                  }
                  this.backToList(type ? data : '');
                }
                this.hideSave = false;
              },
              (rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected,
                );
                if (rejected && rejected.errors)
                  this.personalidentification.showError(rejected.errors);
                this.hideSave = false;
                this.submitted = false;
                (button as HTMLElement).removeAttribute("disabled");
              },
            );
            // Call this.patientregistrationService.createunRegisterPatient(this.item) for all other cases
          }
        }
      });
    } catch (error) {
      this.hideSave = false;
      this.submitted = false;
    }
  }

  onStaffAndMothertypeCall(event: any) {
    var res = event;
    if (event != null) {
      if (event.name.toLowerCase() == "staff" || event.newborn == true) {
        // this.patientRegistrationformGroup.get("LastName").setErrors({ 'required': false });
        // this.patientRegistrationformGroup.get("GuardianFirstName").setErrors({ 'required': false });
        // this.patientRegistrationformGroup.get("GuardianLastName").setErrors({ 'required': false });
        this.patientRegistrationformGroup.updateValueAndValidity();
      } else {
        // this.patientRegistrationformGroup.get("LastName").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianFirstName").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianLastName").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.updateValueAndValidity();
      }
    }
  }

  onInfoSettingCallDetail(event: any) {
    if (event != null) {
      this.item.patientGuardianDetails.regCategory = event.regCategory;
      if (event.regCategory === "ACCIDENTANDEMERGENCYCATEGORY") {
        this.PatientPrefixReq = false;
        this.LastNameReq = false;
        this.DobReq = false;
        //this.GuardianRelationshipSalutationReq = false;
        // this.GuardianPrefixIdReq = false;
        // this.GuardianFirstNameReq = false;
        // this.GuardianLastNameReq = false;
        this.patientRegistrationformGroup
          .get("PatientprefixId")
          .setValidators(null);
        this.patientRegistrationformGroup
          .get("PatientprefixId")
          .setErrors({ required: false });
        this.patientRegistrationformGroup.get("LastName").setValidators(null);
        this.patientRegistrationformGroup
          .get("LastName")
          .setErrors({ required: false });
        // this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setValidators(null);
        // this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setErrors({ 'required': false });
        // this.patientRegistrationformGroup.get("GuardianPrefix").setValidators(null);
        // this.patientRegistrationformGroup.get("GuardianPrefix").setErrors({ 'required': false });
        // this.patientRegistrationformGroup.get("GuardianFirstName").setValidators(null);
        // this.patientRegistrationformGroup.get("GuardianFirstName").setErrors({ 'required': false });
        // this.patientRegistrationformGroup.get("GuardianLastName").setValidators(null);
        // this.patientRegistrationformGroup.get("GuardianLastName").setErrors({ 'required': false });
        this.patientRegistrationformGroup.get("dob").setValidators(null);
        this.patientRegistrationformGroup
          .get("dob")
          .setErrors({ required: false });
        this.patientRegistrationformGroup.get("Year").setValidators(null);
        this.patientRegistrationformGroup
          .get("Year")
          .setErrors({ required: false });

        this.patientRegistrationformGroup.updateValueAndValidity();

        this.patientpetregComponent.EmergencyBased = false;
        // this.item.patregi.dob = new Date();
      } else {
        this.PatientPrefixReq = true;
        this.LastNameReq = true;
        this.DobReq = true;
        // this.GuardianRelationshipSalutationReq = true;
        // this.GuardianPrefixIdReq = true;
        // this.GuardianFirstNameReq = true;
        // this.GuardianLastNameReq = true;

        this.patientRegistrationformGroup
          .get("PatientprefixId")
          .setValidators([Validators.required]);
        this.patientRegistrationformGroup
          .get("LastName")
          .setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianRelationshipSalutation").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianPrefix").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianFirstName").setValidators([Validators.required]);
        // this.patientRegistrationformGroup.get("GuardianLastName").setValidators([Validators.required]);
        this.patientRegistrationformGroup
          .get("dob")
          .setValidators([Validators.required]);
        this.patientRegistrationformGroup
          .get("Year")
          .setValidators([Validators.required]);

        this.patientRegistrationformGroup.updateValueAndValidity();
        this.patientpetregComponent.EmergencyBased = true;
      }
      if (event.regCategory === "GEENRALCATEGORY") {
        this.isIdentificationRequired = true;
      }
      let response = event as RegistrationtypeModel;
      let PersonalIdentification = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "PERSONALIDENTIFICATION",
      );
      let Contact = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "CONTACTDETAIL",
      );
      let EmgContact = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "EMERGENCYCONTACTDETAIL",
      );
      let Refferal = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "REFFERALDETAIL",
      );
      let BioMatrix = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "BIOMETRIXDETAIL",
      );
      let Insurance = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "INSURANCEDETAIL",
      );
      let PatientDeath = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "PATIENTDEATHDETAIL",
      );
      let FertilityInfo = response.registrationParamInfoDetail.find(
        (i) => i.patientRegistrationFeature === "FERTILITYINFORMATION",
      );

      if (FertilityInfo != undefined && FertilityInfo.expand == true) {
        this.IsExpandFertilityInformation = true;
      } else {
        this.IsExpandFertilityInformation = false;
      }

      if (
        PersonalIdentification != undefined &&
        PersonalIdentification.expand == true
      ) {
        this.IsExpandPersonalIdentification = true;
      } else {
        this.IsExpandPersonalIdentification = false;
      }

      if (Contact != undefined && Contact.expand == true) {
        this.IsExpandContactDetail = true;
        if (this.PatientContactDetailComponent)
          this.PatientContactDetailComponent.item.residentType == "Urban";
      } else {
        this.IsExpandContactDetail = false;
      }
      if (EmgContact != undefined && EmgContact.expand == true) {
        this.IsExpandEmgContactDetail = true;
      } else {
        this.IsExpandEmgContactDetail = false;
      }
      if (Refferal != undefined && Refferal.expand == true) {
        this.IsExpandReffDetail = true;
      } else {
        this.IsExpandReffDetail = false;
      }
      if (BioMatrix != undefined && BioMatrix.expand == true) {
        this.IsExpandBioMetrix = true;
      } else {
        this.IsExpandBioMetrix = false;
      }
      if (Insurance != undefined && Insurance.expand == true) {
        this.IsExpandInsurance = true;
      } else {
        this.IsExpandInsurance = false;
      }
      if (PatientDeath != undefined && PatientDeath.expand == true) {
        this.IsExpandPatientDeathDetail = true;
      } else {
        this.IsExpandPatientDeathDetail = false;
      }

      if (FertilityInfo != undefined && FertilityInfo.enable == true) {
        this.IsFertilityInformation = true;
      } else {
        this.IsFertilityInformation = false;
      }

      if (
        PersonalIdentification != undefined &&
        PersonalIdentification.enable == true
      ) {
        this.IsPersonalIdentification = true;
      } else {
        this.IsPersonalIdentification = false;
      }

      if (FertilityInfo != undefined && FertilityInfo.enable == true) {
        this.IsFertilityInformation = true;
        this.formGroup.addControl(
          "patientfertilityinformationDetail",
          this.patientfertilityinformationformGroup,
        );
        this.patientfertilityinformationformGroup.updateValueAndValidity();
        if (
          this.item.patientFertilityInformationDetail &&
          this.PatientFertilityInformationComponent
        ) {
          this.PatientFertilityInformationComponent.BindData(
            this.item.patientFertilityInformationDetail,
          );
        }
      } else {
        this.IsFertilityInformation = false;
        this.formGroup.removeControl("patientfertilityinformationDetail");
        this.patientfertilityinformationformGroup.updateValueAndValidity();
        if (!this.routeid) {
          this.item.patientFertilityInformationDetail =
            new PatientfertilityinformationdetailsModel();
        }
      }

      if (Contact != undefined && Contact.enable == true) {
        this.IsContactDetails = true;
        this.formGroup.addControl(
          "patientContactDetail",
          this.patientContactDetailformGroup,
        );
        this.patientContactDetailformGroup
          .get("MobileNo")
          .setValidators([
            Validators.required,
            Validators.pattern(this.ptrn.mobile),
            Validators.minLength(6),
            Validators.maxLength(15),
          ]);
        this.patientContactDetailformGroup
          .get("MobileNo")
          .updateValueAndValidity();
        this.patientContactDetailformGroup.updateValueAndValidity();
        if (
          this.item.patientContactDetail &&
          this.PatientContactDetailComponent
        ) {
          this.PatientContactDetailComponent.BindData(
            this.item.patientContactDetail,
          );
        }
      } else {
        this.IsContactDetails = false;
        this.formGroup.removeControl("patientContactDetail");
        this.patientContactDetailformGroup.get("MobileNo").setValidators(null);
        this.patientContactDetailformGroup
          .get("MobileNo")
          .updateValueAndValidity();
        this.patientContactDetailformGroup.updateValueAndValidity();
        if (!this.routeid) {
          this.item.patientContactDetail = new PatientcontactdetailsModel();
        }
      }
      if (EmgContact != undefined && EmgContact.enable == true) {
        this.IsEmergencyContactDetails = true;
        this.formGroup.addControl(
          "patientEmergencyContactDetails",
          this.patientEmergencyContactDetailformGroup,
        );
        if (
          this.item.patientEmergencyContactDetails &&
          this.patientEmergencyDetailComponentComponent
        ) {
          this.patientEmergencyDetailComponentComponent.BindData(
            this.item.patientEmergencyContactDetails,
          );
        }
      } else {
        this.IsEmergencyContactDetails = false;
        this.formGroup.removeControl("patientEmergencyContactDetails");
        if (!this.routeid) {
          this.item.patientEmergencyContactDetails =
            new PatientemergencycontactdetailsModel();
        }
      }
      if (Refferal != undefined && Refferal.enable == true) {
        this.IsReffrelDetail = true;
      } else {
        this.IsReffrelDetail = false;
        if (!this.routeid) {
          this.item.patientReferralDetails = new PatientrefferealdetailModel();
        }
      }
      if (BioMatrix != undefined && BioMatrix.enable == true) {
        this.IsBioMatrixDetail = true;
      } else {
        this.IsBioMatrixDetail = false;
        // this.patientBioMatricsComponent.itemPhoto = this.item.patientPhotographDetail = new PatientphotographdetailModel();
        // this.patientBioMatricsComponent.itemSign = this.item.patientSignatureDetail = new PatientsignaturedetailModel();
        // this.patientBioMatricsComponent.itemFingerPrint = this.item.patientFingerPrintDetail = new PatientfingerprintdetailModel();
        if (!this.routeid) {
          this.item.patientPhotographDetail =
            new PatientphotographdetailModel();
          this.item.patientSignatureDetail = new PatientsignaturedetailModel();
          this.item.patientFingerPrintDetail =
            new PatientfingerprintdetailModel();
        }
      }
      if (Insurance != undefined && Insurance.enable == true) {
        this.IsInsuranceDetail = true;
      } else {
        this.IsInsuranceDetail = false;
        if (!this.routeid) {
          this.item.patientInsuranceCardImage =
            new PatientinsurancecardimageModel();
        }
      }
      if (PatientDeath != undefined && PatientDeath.enable == true) {
        this.IsPatientDeathDetail = true;
      } else {
        this.IsPatientDeathDetail = false;
        if (!this.routeid) {
          this.item.patientDeathDetail = new PatientdeathdetailModel();
        }
      }
    } else {
      this.IsFertilityInformation = false;
      this.IsPersonalIdentification = false;
      this.IsContactDetails = false;
      this.IsEmergencyContactDetails = false;
      this.IsReffrelDetail = false;
      this.IsBioMatrixDetail = false;
      this.IsInsuranceDetail = false;
      this.IsPatientDeathDetail = false;
      this.formGroup.removeControl("patientContactDetail");
      this.formGroup.removeControl("patientEmergencyContactDetails");
    }
  }

  onChangeGender(event) {
    if (this.IsBioMatrixDetail) this.patientBioMatricsComponent.setAvtarImage();
  }
  onClearBasedOnCrNumber(event) {
    this.item.patientContactDetail = new PatientcontactdetailsModel();
    this.item.patientEmergencyContactDetails =
      new PatientemergencycontactdetailsModel();
    // this.item.patientReferralDetails = new PatientrefferealdetailModel();
    // this.item.patientInsuranceCardImage = new PatientinsurancecardimageModel();
  }
  onContactTextValueChange(field) {
    this.item.patientContactDetail[field.text] = field.value;
  }

  async getDublicatePatientWithCheckMobileNo(
    mobileNo: string,
    patientId: string,
  ): Promise<string> {
    return await new Promise((resolve) => {
      if (!mobileNo) {
        resolve("ok");
      } else {
        var pateintList =
          "<b>" +
          this.translationService.translate(
            "PatientRegistration.dublicatePaientMsg",
          ) +
          "<br><br>";
        this.sharedService
          .getPaientByMobileNumber(mobileNo, true, patientId)
          .then((response: any) => {
            this.patientinfoservice
              .fetch_Enum_Gender("Gender")
              .then((grnderResponse) => {
                this.genderData = grnderResponse;
                if (response.item1.length > 0) {
                  pateintList +=
                    "<div class='table-responsive Patients-table-responsive-sm'><table class='table Patients-Registered-pop table-bordered'><thead><tr><th style='width:114px;'>Name</th><th>CR Number</th><th style='width:90px;'>Age/Gender</th></tr></thead><tbody>";
                  response.item1.forEach((element) => {
                    if (this.genderData && this.genderData.length > 0) {
                      const gender = this.genderData.find(
                        (y) => y.id === element.gender,
                      );
                      if (element.dob) {
                        if (gender) {
                          element.gender = this.commonMethod.CalculateAgeGender(
                            element.dob,
                            gender.displayName,
                          );
                        }
                      } else {
                        element.gender = gender.displayName;
                      }
                    }
                    pateintList +=
                      "<tr><td style='width:30px;'>" +
                      element.name +
                      "</td><td style='width:15px;'>" +
                      element.code +
                      "</td><td style='width:15px;'>" +
                      element.gender +
                      "</td></td></tr>";
                  });

                  pateintList += "</tbody></table></div>";
                  pateintList +=
                    "<br>" +
                    this.translationService.translate(
                      "PatientRegistration.dublicatePaientMsg1",
                    ) +
                    "</b>";
                  Swal.fire({
                    title: "Warning",
                    html: pateintList,
                    cancelButtonText: "Cancel",
                    showCancelButton: true,
                    confirmButtonColor: "#d33",
                    cancelButtonColor: "#3085d6",
                    confirmButtonText: "Ok",
                    allowOutsideClick: false,
                  }).then((result) => {
                    if (result.value) {
                      resolve("ok");
                    } else {
                      resolve("cancel");
                    }
                  });
                } else {
                  resolve("ok");
                }
              });
          });
      }
    });
  }

  async startCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.formValidationService.showFailerToast(
          "Camera not supported. Please use file upload",
        );
        return;
      }

      this.cameraStarted = true;
      this.cdr.detectChanges();

      await new Promise((resolve) => setTimeout(resolve, 100));

      this.stream = await navigator.mediaDevices.getUserMedia({ video: true });

      if (this.video?.nativeElement) {
        this.video.nativeElement.srcObject = this.stream;
      } else {
        this.cameraStarted = false;
        if (this.stream) {
          this.stream.getTracks().forEach((track) => track.stop());
        }
        this.formValidationService.showFailerToast(
          "Camera initialization failed. Please use file upload",
        );
      }
    } catch (error) {
      console.error("Camera error:", error);
      this.cameraStarted = false;
      this.formValidationService.showFailerToast(
        "Camera access denied. Please use file upload above",
      );
    }
  }

  scanId() {
    const modalRef = this.modalService.open(AadhaarQRScannerComponent, {
      size: 'lg',
      backdrop: 'static'
    });
    modalRef.componentInstance.item = this.item;

    modalRef.result.then((result) => {
      if (result) {
        console.log('Data received from scanner:', result);
        this.item = result;
        this.patchFormWithScannedData();
        this.cdr.detectChanges();
      }
    }).catch((error) => {
      console.log('Modal dismissed');
    });
  }

  private patchFormWithScannedData() {
    console.log('Patching form with scanned data:', this.item);
    const normalizedDob = this.item?.patregi?.dob
      ? moment(this.item.patregi.dob).toDate()
      : null;
    const rawGender = this.item?.patregi?.gender || '';
    const normalizedGender = rawGender
      ? rawGender.toString().trim().toUpperCase()
      : '';

    // Patch patient registration form
    const ageParts = this.commonMethod.CalculateAge(this.item.patregi.dob);

    this.patientRegistrationformGroup.patchValue({
      FirstName: this.item.patregi.firstName || '',
      MiddleName: this.item.patregi.middleName || '',
      LastName: this.item.patregi.lastName || '',
      Gender: normalizedGender || '',
      dob: normalizedDob,
      AgeType: this.item.patregi.ageType || '',
      PatientprefixId: this.item.patregi.patientprefixId || '',
    });

    if (normalizedDob) {
      this.item.patregi.dob = normalizedDob;
      this.item.patregi.ageType = this.item.patregi.ageType || 'EXACT';
      console.log('callllllllllllllllllllllllll*************************')
    }
    this.patientpetregComponent.calculateage();
    if (normalizedGender) {
      this.item.patregi.gender = normalizedGender;
    }

    // Patch contact detail form
    this.patientContactDetailformGroup.patchValue({
      MobileNo: this.item.patientContactDetail.mobileNo || '',
      EmailId: this.item.patientContactDetail.emailId || '',
      HouseNumber: this.item.patientContactDetail.houseNumber || '',
      Street: this.item.patientContactDetail.street || '',
      Location: this.item.patientContactDetail.location || '',
      Pincode: this.item.patientContactDetail.pincode || ''
    });

    // Update country data if mobile number is present
    if (this.item.patientContactDetail.telephoneCode) {
      this.countryData = this.item.patientContactDetail.telephoneCode;
    }

    // Trigger change detection and form validation
    this.patientRegistrationformGroup.updateValueAndValidity();
    this.patientContactDetailformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();

    // Update contact detail component if available
    if (this.PatientContactDetailComponent) {
      this.PatientContactDetailComponent.BindData(this.item.patientContactDetail);
    }

    // Update child patregi component: sync form, gender dropdown, and age fields
    if (this.patientpetregComponent) {
      this.patientpetregComponent.syncPatientRegistrationFormFromItem();
      if (this.item.patregi.gender) {
        this.patientpetregComponent.onGenderSelectedChange(this.item.patregi.gender);
      }
      // if (normalizedDob) {
      //   setTimeout(() => {
      //     if (this.patientpetregComponent) {
      //       const dobMoment = moment(normalizedDob);
      //       // Set dob directly on child model — avoids the internal ._d property access in onDateChange
      //       this.patientpetregComponent.item.dob = dobMoment;
      //       this.patientpetregComponent.item.ageType = 'EXACT';
      //       this.patientpetregComponent.agetype = 'EXACT';
      //       this.patientpetregComponent.calculateage();
      //       console.log('callllllllllllllllllll********************');
      //       // MatTextboxComponent.setValue() only updates fieldValue, not the bound fControl.
      //       // Patch the form controls directly so the Year/Month/Day inputs render the values.
      //       // this.patientRegistrationformGroup.patchValue({
      //       //   Year: this.patientpetregComponent.ageyear || 0,
      //       //   Month: this.patientpetregComponent.agemonth || 0,
      //       //   Day: this.patientpetregComponent.ageday || 0
      //       // }, { emitEvent: false });
      //       this.cdr.detectChanges();
      //     }
      //   }, 100);
      // }
    }

    console.log('Form patched successfully');
  }

  async uploadAadhaarImage(event: any, side: "front" | "back") {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      if (side === "front") {
        this.aadhaarFrontImage = e.target.result;
      } else {
        this.aadhaarBackImage = e.target.result;
      }
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  removeAadhaarImage(side: "front" | "back") {
    if (side === "front") {
      this.aadhaarFrontImage = "";
      if (this.frontInput) this.frontInput.nativeElement.value = "";
    } else {
      this.aadhaarBackImage = "";
      if (this.backInput) this.backInput.nativeElement.value = "";
    }

    // Reset form if both images are removed
    if (!this.aadhaarFrontImage && !this.aadhaarBackImage) {
      this.item.patregi.firstName = "";
      this.item.patregi.middleName = "";
      this.item.patregi.lastName = "";
      this.item.patregi.dob = null;
      this.item.patregi.gender = "";
      this.item.patientContactDetail.mobileNo = "";
      this.item.patientContactDetail.emailId = "";
      this.item.patientContactDetail.houseNumber = "";
      this.item.patientContactDetail.street = "";
      this.item.patientContactDetail.location = "";
      this.item.patientContactDetail.pincode = "";
      this.item.patientPhotographDetail.imagePath = null;
    }

    this.cdr.detectChanges();
  }

  async processAadhaarImages() {
    if (!this.aadhaarFrontImage && !this.aadhaarBackImage) return;

    SwalLoaderUtility.showLoader();

    // Try both images
    const imagesToProcess = [];
    if (this.aadhaarBackImage) imagesToProcess.push(this.aadhaarBackImage);
    if (this.aadhaarFrontImage) imagesToProcess.push(this.aadhaarFrontImage);

    let allExtractedData = {
      firstName: null,
      middleName: null,
      lastName: null,
      dob: null,
      gender: null,
      mobileNo: null,
      emailId: null,
      houseNumber: null,
      street: null,
      location: null,
      pincode: null,
    };

    for (const imageToProcess of imagesToProcess) {
      const img = new Image();
      await new Promise((resolve) => {
        img.onload = async () => {
          console.log("Processing image, size:", img.width, "x", img.height);
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const jsQR = (window as any).jsQR;

          if (jsQR) {
            const code = jsQR(
              imageData.data,
              imageData.width,
              imageData.height,
            );
            if (code && code.data) {
              this.item.aadhaarQrData = code.data;
              this.item.patientPhotographDetail.imagePath =
                this.sanitizer.bypassSecurityTrustUrl(imageToProcess);
              this.parseAadhaarData();
              SwalLoaderUtility.hideLoader();
              resolve(true);
              return;
            }
          }

          const Tesseract = (window as any).Tesseract;
          if (Tesseract) {
            try {
              const processedCanvas = this.preprocessImage(canvas);
              const result = await Tesseract.recognize(
                processedCanvas.toDataURL(),
                "eng",
                {
                  logger: (m) => console.log(m),
                  tessedit_char_whitelist:
                    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 /:@.-,",
                },
              );
              const text = result.data.text;
              const extractedData = this.ocrService.extractPatientInfo(text);
              console.log("Extracted from image:", extractedData);

              // Merge data
              if (extractedData.firstName)
                allExtractedData.firstName = extractedData.firstName;
              if (extractedData.dob) allExtractedData.dob = extractedData.dob;
              if (extractedData.gender)
                allExtractedData.gender = extractedData.gender;
              if (extractedData.mobileNo)
                allExtractedData.mobileNo = extractedData.mobileNo;
              /*   if (extractedData.emailId && !extractedData.emailId.includes('uidai.gov.in'))
                allExtractedData.emailId = extractedData.emailId;
              if (extractedData.houseNumber)
                allExtractedData.houseNumber = extractedData.houseNumber;
              if (extractedData.street)
                allExtractedData.street = extractedData.street;
              if (extractedData.location)
                allExtractedData.location = extractedData.location; */
              if (extractedData.pincode)
                allExtractedData.pincode = extractedData.pincode;
            } catch (error) {
              console.error("OCR error:", error);
            }
          }
          resolve(true);
        };
        img.src = imageToProcess;
      });
    }

    // Apply all extracted data
    console.log("=== MERGED DATA ===", allExtractedData);

    if (allExtractedData.firstName) {
      const nameParts = this.ocrService.splitName(allExtractedData.firstName);
      this.item.patregi.firstName = nameParts.firstName;
      this.item.patregi.middleName = nameParts.middleName;
      this.item.patregi.lastName = nameParts.lastName;
    }

    let calculatedAge = 0;
    if (allExtractedData.dob) {
      const dobMatch = allExtractedData.dob.match(
        /(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/,
      );
      if (dobMatch) {
        let year = parseInt(dobMatch[3]);
        if (year < 100) year += year > 50 ? 1900 : 2000;
        this.item.patregi.dob = moment([
          year,
          parseInt(dobMatch[2]) - 1,
          parseInt(dobMatch[1]),
        ]);
        if (this.patientpetregComponent) {
          this.patientpetregComponent.calculateage();
          calculatedAge = this.patientpetregComponent.ageyear || 0;
        }
      }
    }

    if (allExtractedData.gender) {
      const genderMap = {
        MALE: "MALE",
        FEMALE: "FEMALE",
        M: "MALE",
        F: "FEMALE",
      };
      this.item.patregi.gender =
        genderMap[allExtractedData.gender.toUpperCase()] || "MALE";
      setTimeout(() => {
        this.setPatientPrefixBasedOnGenderAndAge(
          this.item.patregi.gender,
          calculatedAge,
        );
      }, 1000);
    }

    if (allExtractedData.mobileNo) {
      this.item.patientContactDetail.mobileNo = allExtractedData.mobileNo;
      this.item.patientContactDetail.telephoneCode = "91";
      this.countryData = "91";
    }

    if (allExtractedData.emailId) {
      this.item.patientContactDetail.emailId = allExtractedData.emailId;
    }

    if (allExtractedData.houseNumber) {
      console.log("Setting houseNumber:", allExtractedData.houseNumber);
      this.item.patientContactDetail.houseNumber = allExtractedData.houseNumber;
    }

    if (
      allExtractedData.street &&
      !this.isGarbageText(allExtractedData.street)
    ) {
      console.log("Setting street:", allExtractedData.street);
      this.item.patientContactDetail.street = allExtractedData.street;
    }

    if (
      allExtractedData.location &&
      !this.isGarbageText(allExtractedData.location)
    ) {
      console.log("Setting location:", allExtractedData.location);
      this.item.patientContactDetail.location = allExtractedData.location;
    }

    if (allExtractedData.pincode) {
      console.log("Setting pincode:", allExtractedData.pincode);
      this.item.patientContactDetail.pincode = allExtractedData.pincode;
    }

    console.log("=== FINAL CONTACT DETAIL ===", this.item.patientContactDetail);

    this.item.patientPhotographDetail.imagePath =
      this.sanitizer.bypassSecurityTrustUrl(
        this.aadhaarFrontImage || this.aadhaarBackImage,
      );
    this.cdr.detectChanges();

    const hasData =
      allExtractedData.firstName ||
      allExtractedData.dob ||
      allExtractedData.gender ||
      allExtractedData.mobileNo;
    SwalLoaderUtility.hideLoader();

    if (!hasData) {
      this.formValidationService.showFailerToast(
        "OCR failed - Image quality too poor. Please enter data manually.",
      );
    } else {
      this.formValidationService.showSuccessToast(
        "Patient data extracted successfully",
      );
    }
  }

  async uploadImage(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    SwalLoaderUtility.showLoader();
    const reader = new FileReader();
    reader.onload = async (e: any) => {
      const imageBase64 = e.target.result;

      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const jsQR = (window as any).jsQR;

        if (jsQR) {
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            this.item.aadhaarQrData = code.data;
            this.item.patientPhotographDetail.imagePath =
              this.sanitizer.bypassSecurityTrustUrl(imageBase64);
            this.parseAadhaarData();
            return;
          }
        }

        const Tesseract = (window as any).Tesseract;
        if (Tesseract) {
          try {
            const processedCanvas = this.preprocessImage(canvas);

            // Show processed image for debugging
            console.log("Processed image:", processedCanvas.toDataURL());

            const result = await Tesseract.recognize(
              processedCanvas.toDataURL(),
              "eng",
              {
                logger: (m) => console.log(m),
                tessedit_char_whitelist:
                  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 /:@.-",
              },
            );
            const text = result.data.text;
            console.log("OCR Raw Text:", text);
            console.log("OCR Confidence:", result.data.confidence);

            const extractedData = this.ocrService.extractPatientInfo(text);
            console.log("Extracted Data:", extractedData);

            if (extractedData.firstName) {
              const nameParts = this.ocrService.splitName(
                extractedData.firstName,
              );
              this.item.patregi.firstName = nameParts.firstName;
              this.item.patregi.middleName = nameParts.middleName;
              this.item.patregi.lastName = nameParts.lastName;
            }

            let calculatedAge = 0;
            if (extractedData.dob) {
              const dobMatch = extractedData.dob.match(
                /(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/,
              );
              if (dobMatch) {
                let year = parseInt(dobMatch[3]);
                if (year < 100) year += year > 50 ? 1900 : 2000;
                this.item.patregi.dob = moment([
                  year,
                  parseInt(dobMatch[2]) - 1,
                  parseInt(dobMatch[1]),
                ]);
                if (this.patientpetregComponent) {
                  this.patientpetregComponent.calculateage();
                  calculatedAge = this.patientpetregComponent.ageyear || 0;
                }
              }
            }

            if (extractedData.gender) {
              const genderMap = {
                MALE: "MALE",
                FEMALE: "FEMALE",
                M: "MALE",
                F: "FEMALE",
              };
              this.item.patregi.gender =
                genderMap[extractedData.gender.toUpperCase()] || "MALE";

              setTimeout(() => {
                this.setPatientPrefixBasedOnGenderAndAge(
                  this.item.patregi.gender,
                  calculatedAge,
                );
              }, 1000);
            }

            if (extractedData.mobileNo) {
              this.item.patientContactDetail.mobileNo = extractedData.mobileNo;
              this.item.patientContactDetail.telephoneCode = "91";
              this.countryData = "91";
            }

            if (extractedData.emailId) {
              this.item.patientContactDetail.emailId = extractedData.emailId;
            }

            if (extractedData.houseNumber) {
              this.item.patientContactDetail.houseNumber =
                extractedData.houseNumber;
            }

            if (extractedData.street) {
              this.item.patientContactDetail.street = extractedData.street;
            }

            if (extractedData.location) {
              this.item.patientContactDetail.location = extractedData.location;
            }

            if (extractedData.pincode) {
              this.item.patientContactDetail.pincode = extractedData.pincode;
            }

            this.item.patientPhotographDetail.imagePath =
              this.sanitizer.bypassSecurityTrustUrl(imageBase64);
            this.cdr.detectChanges();

            const hasData =
              extractedData.firstName ||
              extractedData.dob ||
              extractedData.gender ||
              extractedData.mobileNo;

            SwalLoaderUtility.hideLoader();

            if (!hasData) {
              this.formValidationService.showFailerToast(
                "OCR failed - Image quality too poor. Please enter data manually in the form below.",
              );
            } else {
              this.formValidationService.showSuccessToast(
                "Patient data extracted successfully",
              );
            }
          } catch (error) {
            SwalLoaderUtility.hideLoader();
            console.error("OCR error:", error);
            this.formValidationService.showFailerToast(
              "OCR failed: " + error.message,
            );
          }
        } else {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.showFailerToast("OCR library not loaded");
        }
      };
      img.src = imageBase64;
    };
    reader.readAsDataURL(file);
  }

  preprocessImage(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext("2d");

    // Scale up first
    const scaledCanvas = document.createElement("canvas");
    scaledCanvas.width = canvas.width * 3;
    scaledCanvas.height = canvas.height * 3;
    const scaledCtx = scaledCanvas.getContext("2d");
    scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

    // Apply filters
    const imageData = scaledCtx.getImageData(
      0,
      0,
      scaledCanvas.width,
      scaledCanvas.height,
    );
    const data = imageData.data;

    // Grayscale + High Contrast
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const contrast = (gray - 128) * 2 + 128;
      const value = Math.max(0, Math.min(255, contrast));
      const threshold = value > 130 ? 255 : 0;
      data[i] = data[i + 1] = data[i + 2] = threshold;
    }

    scaledCtx.putImageData(imageData, 0, 0);
    return scaledCanvas;
  }

  stopCamera() {
    // this.stopQRScan();
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.cameraStarted = false;
    }
  }

  async captureOCR() {
    try {
      SwalLoaderUtility.showLoader();
      const video = this.video.nativeElement;
      const canvas = this.canvas.nativeElement;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      const processedCanvas = this.preprocessImage(canvas);
      const imageBase64 = processedCanvas.toDataURL();

      const Tesseract = (window as any).Tesseract;
      if (!Tesseract) {
        SwalLoaderUtility.hideLoader();
        this.formValidationService.showFailerToast("OCR library not loaded");
        return;
      }
      const result = await Tesseract.recognize(imageBase64, "eng", {
        logger: (m) => console.log(m),
        tessedit_char_whitelist:
          "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 /:@.-",
      });
      const text = result.data.text;
      console.log("OCR Raw Text:", text);
      console.log("OCR Confidence:", result.data.confidence);

      const extractedData = this.ocrService.extractPatientInfo(text);
      console.log("Extracted Data:", extractedData);

      if (extractedData.firstName) {
        const nameParts = this.ocrService.splitName(extractedData.firstName);
        this.item.patregi.firstName = nameParts.firstName;
        this.item.patregi.middleName = nameParts.middleName;
        this.item.patregi.lastName = nameParts.lastName;
      }

      let calculatedAge = 0;
      if (extractedData.dob) {
        const dobMatch = extractedData.dob.match(
          /(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/,
        );
        if (dobMatch) {
          let year = parseInt(dobMatch[3]);
          if (year < 100) year += year > 50 ? 1900 : 2000;
          this.item.patregi.dob = moment([
            year,
            parseInt(dobMatch[2]) - 1,
            parseInt(dobMatch[1]),
          ]);
          if (this.patientpetregComponent) {
            this.patientpetregComponent.calculateage();
            calculatedAge = this.patientpetregComponent.ageyear || 0;
          }
        }
      }

      if (extractedData.gender) {
        const genderMap = {
          MALE: "MALE",
          FEMALE: "FEMALE",
          M: "MALE",
          F: "FEMALE",
        };
        this.item.patregi.gender =
          genderMap[extractedData.gender.toUpperCase()] || "MALE";

        setTimeout(() => {
          this.setPatientPrefixBasedOnGenderAndAge(
            this.item.patregi.gender,
            calculatedAge,
          );
        }, 1000);
      }

      if (extractedData.mobileNo) {
        this.item.patientContactDetail.mobileNo = extractedData.mobileNo;
        this.item.patientContactDetail.telephoneCode = "91";
        this.countryData = "91";
      }

      if (extractedData.emailId) {
        this.item.patientContactDetail.emailId = extractedData.emailId;
      }

      if (extractedData.houseNumber) {
        this.item.patientContactDetail.houseNumber = extractedData.houseNumber;
      }

      if (extractedData.street) {
        this.item.patientContactDetail.street = extractedData.street;
      }

      if (extractedData.location) {
        this.item.patientContactDetail.location = extractedData.location;
      }

      if (extractedData.pincode) {
        this.item.patientContactDetail.pincode = extractedData.pincode;
      }

      this.item.patientPhotographDetail.imagePath =
        this.sanitizer.bypassSecurityTrustUrl(canvas.toDataURL());
      this.cdr.detectChanges();
      this.stopCamera();

      const hasData =
        extractedData.firstName ||
        extractedData.dob ||
        extractedData.gender ||
        extractedData.mobileNo;

      SwalLoaderUtility.hideLoader();

      if (!hasData) {
        this.formValidationService.showFailerToast(
          "OCR failed - Image quality too poor. Please enter data manually in the form below.",
        );
      } else {
        this.formValidationService.showSuccessToast(
          "Patient data extracted successfully",
        );
      }
    } catch (error) {
      SwalLoaderUtility.hideLoader();
      console.error("OCR error:", error);
      this.formValidationService.showFailerToast(
        "OCR failed: " + error.message,
      );
      this.stopCamera();
    }
  }

  extractField(text: string, keywords: string[]): string {
    for (const keyword of keywords) {
      const regex = new RegExp(keyword + "\\s*:?\\s*([^\\n]+)", "i");
      const match = text.match(regex);
      if (match) return match[1].trim();
    }

    if (keywords.includes("Name") || keywords.includes("name")) {
      const lines = text
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l);
      for (const line of lines) {
        // Match name with spaces
        if (
          /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+[;,.]?$/.test(line) &&
          line.length > 5 &&
          line.length < 50
        ) {
          return line.replace(/[;,.]$/, "").trim();
        }
        // Match name without spaces
        const noSpaceMatch = line.match(
          /^([A-Z][a-z]+)([A-Z][a-z]+)([A-Z][a-z]+)[;,.]?$/,
        );
        if (noSpaceMatch) {
          return (
            noSpaceMatch[1] + " " + noSpaceMatch[2] + " " + noSpaceMatch[3]
          );
        }
      }
    }

    if (keywords.includes("DOB") || keywords.includes("dob")) {
      const dobMatch = text.match(/\b(\d{2})[\/-](\d{2})[\/-](\d{4})\b/);
      if (dobMatch) return dobMatch[0];
    }

    if (keywords.includes("Gender") || keywords.includes("gender")) {
      const genderMatch = text.match(/\b(MALE|FEMALE|Male|Female|Mage|M|F)\b/i);
      if (genderMatch) {
        const g = genderMatch[1].toUpperCase();
        return g === "MAGE" ? "MALE" : g;
      }
    }

    return "";
  }

  onQRImageUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        const jsQR = (window as any).jsQR;
        if (jsQR) {
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            this.item.aadhaarQrData = code.data;
            this.parseAadhaarData();
          } else {
            this.formValidationService.showFailerToast(
              "No QR code detected in image",
            );
          }
        } else {
          this.formValidationService.showFailerToast(
            "QR scanner library not loaded",
          );
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  parseAadhaarData() {
    if (!this.item.aadhaarQrData || this.item.aadhaarQrData.trim() === "") {
      this.formValidationService.showFailerToast(
        "Please paste Aadhaar QR XML data",
      );
      return;
    }

    console.log("Parsing Aadhaar data...");
    const aadhaarData = this.aadhaarService.decodeAadhaarQR(
      this.item.aadhaarQrData,
    );

    console.log("Decoded Aadhaar data:", aadhaarData);

    if (aadhaarData) {
      this.populateAadhaarData(aadhaarData);
    } else {
      console.error("Failed to decode Aadhaar QR");
      this.formValidationService.showFailerToast(
        "Invalid Aadhaar QR data. Please try uploading image or enter manually.",
      );
    }
  }

  populateAadhaarData(data: AadhaarData) {
    if (!data) return;

    SwalLoaderUtility.showLoader();

    console.log("Aadhaar Data Received:", data);
    console.log("Name:", data.name);
    console.log("Gender:", data.gender);
    console.log("DOB:", data.dob);

    if (data.name) {
      const nameParts = data.name
        .split(" ")
        .filter((part) => part.trim() !== "");
      console.log("Name Parts:", nameParts);

      if (nameParts.length > 0) {
        this.item.patregi.firstName = nameParts[0];
        this.patientRegistrationformGroup.patchValue({
          FirstName: nameParts[0],
        });

        if (nameParts.length > 2) {
          this.item.patregi.middleName = nameParts.slice(1, -1).join(" ");
          this.item.patregi.lastName = nameParts[nameParts.length - 1];
          this.patientRegistrationformGroup.patchValue({
            MiddleName: nameParts.slice(1, -1).join(" "),
            LastName: nameParts[nameParts.length - 1],
          });
        } else if (nameParts.length === 2) {
          this.item.patregi.lastName = nameParts[1];
          this.patientRegistrationformGroup.patchValue({
            LastName: nameParts[1],
          });
        }
      }
    }

    let calculatedAge = 0;
    if (data.dob) {
      const dobParts = data.dob.split("-");
      if (dobParts.length === 3) {
        const day = parseInt(dobParts[0]);
        const month = parseInt(dobParts[1]) - 1;
        const year = parseInt(dobParts[2]);
        this.item.patregi.dob = moment([year, month, day]);
        if (this.patientpetregComponent) {
          this.patientpetregComponent.calculateage();
          calculatedAge = this.patientpetregComponent.ageyear || 0;
        }
      }
    }

    if (data.gender) {
      const genderMap = { M: "MALE", F: "FEMALE", O: "OTHER" };
      const mappedGender =
        genderMap[data.gender.toUpperCase()] || data.gender.toUpperCase();
      console.log("Mapped Gender:", mappedGender);
      console.log("Age:", calculatedAge);
      this.item.patregi.gender = mappedGender;
      this.patientRegistrationformGroup.patchValue({ Gender: mappedGender });

      this.setPatientPrefixBasedOnGenderAndAge(mappedGender, calculatedAge);
    }

    if (data.address) {
      this.item.patientContactDetail.street = data.address;
    }

    this.item.patientContactDetail.telephoneCode = "91";
    this.countryData = "91";

    this.patientRegistrationformGroup.updateValueAndValidity();
    this.cdr.detectChanges();

    SwalLoaderUtility.hideLoader();
    this.formValidationService.showSuccessToast(
      "Aadhaar data populated successfully",
    );
  }

  private isGarbageText(text: string): boolean {
    if (!text || text.length < 3) return true;
    const specialCharCount = (text.match(/[^a-zA-Z0-9\s,.-]/g) || []).length;
    return specialCharCount / text.length > 0.1;
  }

  setPatientPrefixBasedOnGenderAndAge(
    gender: string,
    age: number,
    retryCount = 0,
  ) {
    if (
      !this.patientpetregComponent?.PrefixTypeData ||
      this.patientpetregComponent.PrefixTypeData.length === 0
    ) {
      if (retryCount < 10) {
        setTimeout(() => {
          this.setPatientPrefixBasedOnGenderAndAge(gender, age, retryCount + 1);
        }, 500);
      }
      return;
    }

    let prefixName = "";
    if (gender === "MALE") {
      prefixName = age < 18 ? "Master" : "Mr.";
    } else if (gender === "FEMALE") {
      prefixName = age < 26 ? "Ms." : "Mrs.";
    }

    const prefix = this.patientpetregComponent.PrefixTypeData.find(
      (p) => p.name?.toLowerCase() === prefixName.toLowerCase(),
    );

    if (prefix) {
      this.item.patregi.patientprefixId = prefix.id;
      this.patientRegistrationformGroup.patchValue({
        PatientprefixId: prefix.id,
      });
      if (this.patientpetregComponent.PatientprefixIdComponent) {
        this.patientpetregComponent.PatientprefixIdComponent.selected =
          prefix.id;
      }
      this.patientRegistrationformGroup.updateValueAndValidity();
      this.cdr.detectChanges();
      console.log(`Successfully set prefix to ${prefixName} (${prefix.id})`);
    } else {
      console.log("No matching prefix found for:", prefixName);
    }
  }
}
