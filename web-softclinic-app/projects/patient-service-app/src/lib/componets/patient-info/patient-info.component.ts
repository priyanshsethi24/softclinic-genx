import {
  Component,
  Input,
  OnInit,
  OnChanges,
  AfterViewInit,
  SimpleChanges,
  ViewChild,
  TemplateRef,
  Output,
  EventEmitter,
  ElementRef,
} from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { FormBuilder, FormGroup } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
} from "pck-general-components";
import { ImageItem } from "../../models/patientfingerprintdetail-model";
import { PatientphotographdetailModel } from "../../models/patientphotographdetail-model";
import { PatientregistrationService } from "../../services/patientregistration-service";
import {
  NgbModal,
  NgbModalRef,
  NgbTypeahead,
  ModalDismissReasons,
} from "@ng-bootstrap/ng-bootstrap";
import { Router } from "@angular/router";
import { PatientInfoService } from "../../services/patient-info-service";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { PatientAddressService } from "../../services/patient-address.service";
import { Guid } from "guid-typescript";

@Component({
  selector: "gc-patient-info",
  templateUrl: "./patient-info.component.html",
  styleUrls: ["./patient-info.component.scss"],
})
export class PatientInfoComponent implements OnInit, OnChanges, AfterViewInit {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("content", { static: true }) content: ElementRef;
  private languageComponentInternal?: MatSelectComponent;
  @ViewChild("LanguageDDL", { static: false })
  set languageDDL(component: MatSelectComponent) {
    this.languageComponentInternal = component;
    this.bindLanguageDropdownData();
  }
  @Input() item: any;
  @Input() preferedLanguage: any;
  @Input() expand = false;
  @Input() IsModal: boolean;
  @Input() IsPatientModal: boolean = false;
  @Output() getPateintClick = new EventEmitter<any>();
  @Output() languageChanged = new EventEmitter<any>();

  @Input() visitType: string;

  patientPhotographDetail: PatientphotographdetailModel =
    new PatientphotographdetailModel();
  photograph_imageList: Array<ImageItem>; // image list for the photograph
  photograph_imageItem: ImageItem = new ImageItem(); // item image list for the photograph
  itemPhoto: PatientphotographdetailModel; //item image model binding
  visitTypeData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];
  panelOpenState = false;
  step = 0;
  modalReference: NgbModalRef;
  closeResult: string;
  patientMotherCrNo: string;
  text: string;
  organizationName: any;
  organizationsTypeData: any;
  patientRegistrationformGroup: FormGroup;
  submitted = false;
  private languageOptions: CommonDropdownModel[] = [];

  private bindLanguageDropdownData(): void {
    if (!this.languageComponentInternal) return;
    if (!this.languageOptions || this.languageOptions.length === 0) return;
    this.languageComponentInternal.setDataSource(this.languageOptions);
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

  constructor(public sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService,
    private patientregistrationservice: PatientregistrationService,
    public commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    private router: Router,
    public sharedService: SharedService,
    private patientinfoservice: PatientInfoService,
    public datepipe: DatePipe,
    private patientAddressServie: PatientAddressService,
    private fb: FormBuilder
  ) {
    console.log("item", this.item);
    this.patientRegistrationformGroup = this.fb.group({
      Language: [null],
    });
  }

  ngOnInit() {
    if (!this.item.appointmentDate || !this.item.startTime) {
      console.log('Patient Registration - No appointment context, using current date/time');
      const now = new Date();
      this.item.appointmentDate = this.datepipe.transform(now, this.commonmethod.inputMomentDateFormat);
      this.item.startTime = this.datepipe.transform(now, 'HH:mm');
      const endTime = new Date(now.getTime() + 15 * 60000);
      this.item.endTime = this.datepipe.transform(endTime, 'HH:mm');
    }

    this.getPateintClick.emit(this.item.displayCode);
    this.panelOpenState = this.expand;
    this.patientregistrationservice
      .fetch_Enum("ApplicableVisitType")
      .then((response) => {
        this.visitTypeData = response;
      });
    this.getorganisationData();

    if (!this.preferedLanguage) {
      this.preferedLanguage = false;
    }

    // Load patient language if patient ID exists
    if (this.item.patientId) {
      // First get the complete patient registration record
      this.patientregistrationservice.getPatientregistration(this.item.patientId).then(
        (patientRecord) => {
          this.item.language = patientRecord.patregi?.language;

          // Update form control with the patient's language
          if (this.item.language) {
            this.patientRegistrationformGroup?.patchValue(
              { Language: this.item.language },
              { emitEvent: false }
            );

            // Force update the dropdown component if it exists
            if (this.languageComponentInternal) {
              setTimeout(() => {
                this.languageComponentInternal.selected(this.item.language);
              }, 200);
            }
          }
        },
        (error) => {
          console.log("Failed to get patient data by patient id");
        }
      );
    }

    if (this.item.patientId) {
      // First get the complete patient registration record
      this.patientregistrationservice.getPatientregistration(this.item.patientId).then(
        (patientRecord) => {
          this.item.language = patientRecord.patregi?.language;
        },
        (error) => {
          console.log("Faild to get patient data by patient id");
        }
      );
    }


    // if(this.visitType == 'Admission') {
    //   console.log(this.visitType);
    //   this.item.visitTypeId = "INPATIENT";
    // } else {
    //   if (!this.item.visitTypeId)
    //     this.item.visitTypeId = "OUTPATIENT";
    // }

    this.patientregistrationservice.fetch_Enum("Gender").then((response) => {
      this.GenderData = response;
    });

    this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
      "./assets/images/avatars/man-shape.png"
    );
    if (!this.item.imagePath)
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        this.item.imagePath
      );
  }
  ngAfterViewInit(): void {
    this.patientregistrationservice.fetch_Enum("Language").then((response) => {
      this.languageOptions = response;
      this.bindLanguageDropdownData();
    });
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item'] && changes['item'].currentValue) {
      const currentItem = changes['item'].currentValue;
      if (currentItem.imagePath && typeof currentItem.imagePath === 'string') {
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(currentItem.imagePath);
      } else if (!currentItem.imagePath) {
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
      }

      // Keep reactive-form control in sync with incoming `item.language`.
      const lang = this.item?.language;
      const languageId = lang?.id ?? lang;
      this.patientRegistrationformGroup?.patchValue(
        { Language: languageId },
        { emitEvent: false }
      );
    }

    // If language dropdown is conditionally rendered, bind the options once it appears.
    this.bindLanguageDropdownData();

    this.patientAddressServie.AddressServiceType.subscribe((value) => {
      console.log("Onchange");
      this.commonmethod.generateAddressFromObject(value).then((add) => {
        this.item.address = add;
      });
    });
  }

  openFile() {
    if (this.item.patientId) {
      let element: HTMLElement = document.getElementById(
        "btnOpenFile"
      ) as HTMLElement;
      element.click();
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("CertificateMaster.Patient")
      );
      return;
    }
  }
  // Photograph picked method
  public photographPicked(event) {
    this.photograph_imageList = new Array<ImageItem>();
    let fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      for (let index = 0; index < fileList.length; index++) {
        const file: File = fileList[index];
        this.photograph_handleInputChange(file); //turn into base64
        this.photograph_imageList.push(this.photograph_imageItem);
      }
    }
  }

  // handleInputChange for photograph
  photograph_handleInputChange(files: File) {
    var file = files;
    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.photograph_imageItem.imagePath = reader.result;
      this.photograph_imageItem.imageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.photograph_imageItem.imgbase64 = base64result;
    this.patientPhotographDetail.imageName =
      this.photograph_imageList[0].imageName;
    this.patientPhotographDetail.imagePath =
      this.photograph_imageList[0].imagePath;
    this.item.imagePath = this.photograph_imageList[0].imagePath;
    this.patientPhotographDetail.imgbase64 =
      this.photograph_imageList[0].imgbase64;
    this.item.id = this.item.patientId;
    this.item.patientPhotographDetail = this.patientPhotographDetail;
    if (this.item.patientPhotographDetail.imagePath != undefined &&
      typeof this.item.patientPhotographDetail.imagePath != "string"
    ) {
      this.item.patientPhotographDetail.imagePath =
        this.item.patientPhotographDetail.imagePath.changingThisBreaksApplicationSecurity;
    }
    this.patientregistrationservice.updateImage(this.item).then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("showSuccessToast.updated")
        );
        this.item.id = undefined;
      },
      (rejected: RejectedResponse) => {
        // this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  getorganisationData() {
    this.sharedService.getorganizations("", "").then((response: any) => {
      this.organizationsTypeData = response.value;
    });
  }
  CallBackOnSubmit(event) {
    this.getPateintInfo(event);
    this.modalReference.close();
  }
  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  openModal() {
    if (this.item.patientId) {
      this.modalReference = this.modalService.open(this.modalContent, {
        size: "lg",
        windowClass: "centre-popup-custom",
        centered: true,
      });

      //this.modalReference = this.modalService.open(this.modalContent, { size: 'xl' });
      this.modalReference.result.then(
        () => { },
        () => { }
      );
    }
  }

  getPateintInfo(event: any) {
    var timeDiff = Math.abs(Date.now() - new Date(event.patregi.dob).getTime());
    this.item.firstName = event.patregi.firstName;
    this.item.lastName = event.patregi.lastName;
    this.item.displayName = event.patregi.displayName;
    this.item.displayCode = event.patregi.code;
    this.item.language = event.patregi?.language;
    this.item.dob = this.datepipe.transform(
      event.patregi.dob,
      this.commonmethod.datepipeFormat
    );
    if (this.GenderData.length > 0)
      this.item.gender = this.GenderData.find(
        (x) => x.id === event.patregi.gender
      ).displayName;

    console.log("this.item.gender", this.item.gender);

    this.item.motherCrNo = this.item.firstName + " " + this.item.lastName;
    this.patientMotherCrNo = this.item.motherCrNo;
    this.item.mobileNo = event.patientContactDetail.mobileNo;
    this.item.patientId = event.id;
    this.item.organisationId = event.organisationId;
    this.item.ageGender = this.commonmethod.CalculateAgeGender(
      event.patregi.dob,
      this.item.gender,
      true
    );
    console.log("this.item.ageGender ", this.item.ageGender);
    this.getorganisationData();

    if (this.organizationsTypeData) {
      // var organizations = this.organizationsTypeData.find(x => x.id == event.patientInsuranceDetail.organizationName)
      // const organizations = this.organizationsTypeData.find(x => x.id == event.organisationId);
      const organizations = this.item.organizationName;
      if (organizations) {
        // this.item.organizationName = organizations.displayName;
        // this.organizationName = organizations.displayName;
        // if(organizations == '00000000-0000-0000-0000-000000000000') {
        //   this.item.organizationName = "Self";
        // }
      } else {
        this.item.organizationName = "";
        // this.organizationName = "Self";
      }
      console.log(this.item.organizationName);
    }
    // this.organizationName = event.patientInsuranceDetail.organizationName;

    if (
      event &&
      event["patientPhotographDetail"] &&
      event["patientPhotographDetail"].imagePath != null &&
      event["patientPhotographDetail"].imagePath != "" &&
      event["patientPhotographDetail"].imagePath != undefined
    )
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        event["patientPhotographDetail"].imagePath
      );
    else if (this.item.gender == "Female")
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        "./assets/images/avatars/female-shape.png"
      );
    else
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        "./assets/images/avatars/man-shape.png"
      );
    this.item.ageGender = this.commonmethod.CalculateAgeGender(
      event.patregi.dob,
      this.item.gender,
      true
    );

    var agecombi = this.commonmethod.CalculateAgeGender(
      event.patregi.dob,
      this.item.gender,
      false
    );
    this.item.dob = this.item.dob + " (" + agecombi + ")";
    this.item.age =
      Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";
    this.commonmethod
      .generateAddressFromObject(event["patientContactDetail"])
      .then((add) => {
        this.item.address = add;
      });
  }

  onLanguageSelectedChange(event: any) {
    // `gc-mat-select` sends the selected object (with `id`/`name`) here.
    this.item.language = event;
    const languageId = event?.id ?? event;
    this.patientRegistrationformGroup?.patchValue(
      { Language: languageId },
      { emitEvent: false }
    );

    // Update patient language in database
    if (this.item.patientId && languageId) {
      // First get the complete patient registration record
      this.patientregistrationservice.getPatientregistration(this.item.patientId).then(
        (patientRecord) => {
          // Update only the language field in the fetched record
          patientRecord.patregi.language = languageId;
          patientRecord.patregi.status = 'ACTIVE';

          // Now call the update API with the complete record
          this.patientregistrationservice.update(patientRecord).then(
            () => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("showSuccessToast.updated")
              );

              // Emit language change event to parent component
              this.languageChanged.emit({
                patientId: this.item.patientId,
                newLanguage: languageId,
                languageDisplayName: event?.name || event
              });
            },
            (rejected) => {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.UpdateFailed")
              );
            }
          );
        },
        (error) => {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.FetchFailed")
          );
        }
      );
    }
  }
}
