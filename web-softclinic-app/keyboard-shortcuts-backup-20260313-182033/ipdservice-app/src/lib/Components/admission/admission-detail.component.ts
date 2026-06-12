import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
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
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { DirectAdmissionService } from "../../services/directadmission-service";
import { RejectedResponse } from "pck-api";
import { DomSanitizer } from "@angular/platform-browser";
import { AdmissionConsultantComponent } from "./admission-consultant/admission-consultant.component";
import { AdmissionAccompaniedComponent } from "./admission-accompanied/admission-accompanied.component";
import moment from "moment";
import { DatePipe } from "@angular/common";
@Component({
  selector: "ipd-admission-detail",
  templateUrl: "./admission-detail.component.html",
  styleUrls: ["./admission-detail.component.scss"],
})
export class AdmissionDetailComponent implements OnInit {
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

  item: DirectAdmission = new DirectAdmission();
  visitHistory = new visitHistoryModel();
  formGroup: FormGroup;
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
  patientConsent: string;
  summary: string;
  referredByName: string;
  showAll = true;
  ShowFilter = true;
  modalReference: NgbModalRef;
  ptrn: RegexModel = new RegexModel();
  oneditDisabled: boolean = false;
  insured = ["Insurance Approved", "Pregnant"];
  saveButtonHighlight = false;

  constructor(
    private router: Router,
    public sharedservice: SharedService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private directAdmissionService: DirectAdmissionService,
    public sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
  ) {}

  @HostListener("document:keydown", ["$event"])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && !event.shiftKey && event.key.toLowerCase() === "s") {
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
        this.oneditDisabled = true;
        this.directAdmissionService
          .getDirectAdmissionById(id)
          .then((response) => {
            this.item = response;
            if (response.packageDetails?.length > 0) {
              this.item.packageDetails = response.packageDetails;
            }
            if (this.admissionAccompanied) {
              this.admissionAccompanied.item = response.accompaninedDetail;
              this.admissionAccompanied.tableComponent.refresh();
            }
            this.admissionConsultant.item = response.otherConsultant;
            this.admissionConsultant.consultantList.refresh();
            this.GetPatientDetail(this.item.patientId);
            if (!this.item.accompaninedDetail) {
              this.item.accompaninedDetail = [];
            }
            if (this.item.admissionInfoType) {
              this.item.admissionInfoType = JSON.parse(
                this.item.admissionInfoType,
              );
            }

            if (this.item.admissionDate) {
              var _date = new Date(this.item.admissionDate);
              this.item.admissionTime =
                ("0" + _date.getHours()).slice(-2) +
                ":" +
                ("0" + _date.getMinutes()).slice(-2);
            }
          });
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
    });

    this.Bindformgroup();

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
          " Id='" + response["patientContactDetail"].countryId + "'",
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
          " Id='" + response["patientContactDetail"].countryId + "'",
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
          " Id='" + response["patientContactDetail"].countryId + "'",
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
      this.item.motherCrNo = response["patregi"].code;
      this.item.displayCode = this.item.motherCrNo;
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
    this.item.accompaninedDetail =
      new Array<AdmissionAccompaniedDetailsModel>();
    this.item.otherConsultant = new Array<AdmissionConsultantModel>();
    this.item.notesDetail = new AdmissionNotesModel();
    this.item.referralDetail = new AdmissionReferralDetailsModel();
    this.item.admissionEligibility = new Array<AdmissionEligibilityModel>();
    this.item.packageDetails = new Array<AdmissionPackageModel>();
  }

  Bindformgroup() {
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
      patientCondition: new FormControl("", Validators.required),
      referredBy: new FormControl(null),
      notesDetail: new FormGroup({
        notes: new FormControl(null),
      }),
      referralDetail: new FormGroup({}),
    });
  }

  onBackClick() {
    this.router.navigate(["ipdservice/directadmission"]);
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  onCodeChange(code) {
    this.item.code = code;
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

      // Temporarily enable all form controls before validation and submission
      this.enableAllFormControls();

      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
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

  private enableAllFormControls() {
    // Enable all form controls to ensure their values are included in form submission
    Object.keys(this.formGroup.controls).forEach((key) => {
      this.formGroup.controls[key].enable();
    });
  }
}
