import { DatePipe } from "@angular/common";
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
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  AppointmentDetailService,
  AppointmentOutPatientModel,
  AppointmentRecursive,
  AppointmentdetailModel,
  SharedService,
  PreviousAppointmentsComponent,
  PatienteligibilitydetailModel,
  ReferralDetailsModel,
  PackageDetailsModel,
  OtherDetailsModel,
  PreviousAppointmentsModel,
  AppointmentdetailComponent,
} from "cpoe-service-app";
import { PerfectScrollbarComponent } from "ngx-perfect-scrollbar";
import { RejectedResponse } from "pck-api";
import { CalendarViewComponent } from "pck-calendarview-app";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  RegexModel,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, Subject, of } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
  merge,
} from "rxjs/operators";
import momentImported from "moment";
import { CalendarView } from "angular-calendar";
import { Router } from "@angular/router";
const moment = momentImported;

@Component({
  selector: "widget-dashboard2-appoinement-details",
  templateUrl: "./dashboard2-appoinement-details.component.html",
  styleUrls: ["./dashboard2-appoinement-details.component.scss"],
})
export class Dashboard2AppoinementDetailsComponent implements OnInit {
  item: AppointmentdetailModel = new AppointmentdetailModel();
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("perfectScroll") perfectScroll: PerfectScrollbarComponent;
  @ViewChild("calendarcontent") calendarComponent: CalendarViewComponent;
  @ViewChild("modalContentfilemanager", { static: true })
  modalContentfilemanager: TemplateRef<any>;
  @ViewChild("previousAppointments", { static: true })
  previousAppointmentsComponent: PreviousAppointmentsComponent;
  @ViewChild("appointmentDetail", { static: true })
  appointmentDetailComponent: AppointmentdetailComponent;
  WeekDays: any = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  @Output() onCancelClick = new EventEmitter();
  @Output() childComponentRefresh = new EventEmitter<any>();
  @Output() OutPatientChange = new EventEmitter<{
    IsEditMode: boolean;
    IsCancelMode: boolean;
  }>();
  @Input() OutPatientItem: AppointmentOutPatientModel;
  @Input() calendarVisibility: boolean = true;
  @Input() callBackRequired: boolean;
  @Input() appointmentListData: any;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  step = 0;
  calendar: boolean = false;
  cancelResonRequired: boolean = false;
  searching = false;
  searchFailed = false;
  disbaled: boolean = false;
  appointmentDetailLable: string;
  patienteligibilityDetailLable: string;
  recurrenceTitle: string;
  referraldetail: string;
  previousAppointment: string;
  submitted = false;
  IsEditMode: boolean = false;
  IsCancelMode: boolean = false;
  diffTime: number = 15;
  actionName: string = "";
  appointmentId: string = "";
  primaryConsultantData: CommonDropdownModel[] = [];
  departmentData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  getServiceData: CommonDropdownModel[] = [];
  HospitalData: CommonDropdownModel[] = [];
  ClinicData: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  clinicDataDisplay: any = [];
  clinicTwoData: any = [];
  patientList: any = [];
  serviceList: any = [];
  ConsultantData: any;
  billingstatus: string;
  isAppointmentDateDisabled: boolean = false;
  visitNumberVisitIdDisebled: boolean = false;
  isVisibilitySelectPatient: boolean = false;
  isPatientServiceCheck: boolean = false;
  modalReference: NgbModalRef;
  text: string = "Appointment";
  appointmentDetailformGroup: FormGroup;
  referralDetailformGroup: FormGroup;
  PatientEligibilityDetailformGroup: FormGroup;
  ReferralDetailformGroup: FormGroup;
  PatientOtherDetailformGroup: FormGroup;
  formGroup: FormGroup;
  hospitalName: string;
  doctorName: string;
  clinicName: string;
  departmentName: string;
  otherdetail: string;
  ptrn: RegexModel = new RegexModel();
  view: string = "week";
  viewDate: Date = new Date();
  daysCount: number = 3;
  hideVisibilityAddPatient: boolean = true;
  flag: number = 1;
  statusChange: string = "";
  PatentNameforFile: any;
  PatentCodeforFile: any;
  filemanagerforPatientId: string;
  OrganisationData: any;
  patInsuraceData: any;
  appointmentConcept: any;
  checkSattlementsPermission: boolean = false;
  referredByData: any;
  referredBy: any;

  recursiveformGroup = new FormGroup({
    startTime: new FormControl("", Validators.required),
    endTime: new FormControl("", Validators.required),
    recurrenceType: new FormControl("", Validators.required),
    repeatEvery: new FormControl("", Validators.required),
    repeatOnDay: new FormControl("", Validators.required),
    startDate: new FormControl("", Validators.required),
    occurrence: new FormControl("", Validators.required),
    endDate: new FormControl("", Validators.required),
    hospital: new FormControl("", Validators.required),
  });

  constructor(
    private sharedservice: SharedService,
    private commonMethod: CommonMethod,
    public datepipe: DatePipe,
    public sanitizer: DomSanitizer,
    public modalService: NgbModal,
    private appointmentDetailService: AppointmentDetailService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private router: Router,
  ) { }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "F") {
      event.preventDefault();
      event.stopPropagation();

      // Try multiple methods to find and focus the search input
      setTimeout(() => {
        // Method 1: Try by ID
        let searchInput = document.getElementById("CRNumber") as HTMLInputElement;

        // Method 2: Try by querySelector in modal
        if (!searchInput) {
          const modal = document.querySelector(".modal.show");
          if (modal) {
            searchInput = modal.querySelector('input#CRNumber') as HTMLInputElement;
          }
        }

        // Method 3: Try by name attribute
        if (!searchInput) {
          searchInput = document.querySelector('input[name="item_motherCrNo"]') as HTMLInputElement;
        }

        // Method 4: Try by placeholder
        if (!searchInput) {
          const inputs = document.querySelectorAll('input[type="search"]');
          for (let input of Array.from(inputs)) {
            const placeholder = (input as HTMLInputElement).placeholder?.toLowerCase() || '';
            if (placeholder.includes('cr') || placeholder.includes('number')) {
              searchInput = input as HTMLInputElement;
              break;
            }
          }
        }

        if (searchInput && !searchInput.disabled) {
          searchInput.focus();
          searchInput.select();
        }
      }, 100);
    } else if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();

      // Try multiple selectors to find the save button
      let saveButton: HTMLElement | null = null;

      // Method 1: Look for button with class 'btn-add' in modal
      const modal = document.querySelector(".modal.show");
      if (modal) {
        saveButton = modal.querySelector('button.btn-add[type="submit"]') as HTMLElement;
      }

      // Method 2: Look for button with type="submit" in modal
      if (!saveButton && modal) {
        saveButton = modal.querySelector('button[type="submit"]') as HTMLElement;
      }

      // Method 3: Look for button with save text in modal
      if (!saveButton && modal) {
        const buttons = modal.querySelectorAll('button');
        for (let btn of Array.from(buttons)) {
          const btnText = btn.textContent?.toLowerCase() || '';
          if (btnText.includes('save')) {
            saveButton = btn as HTMLElement;
            break;
          }
        }
      }

      // Method 4: Look anywhere in document (fallback)
      if (!saveButton) {
        saveButton = document.querySelector('button.btn-add[type="submit"]') as HTMLElement;
      }

      // Click the button if found
      if (saveButton && !saveButton.hasAttribute('disabled')) {
        saveButton.click();
      }
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toUpperCase() === "X"
    ) {
      event.preventDefault();
      this.modalClose("appointmentsection", "cancel");
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.modalClose("appointmentsection", "cancel");
    }
  }

  ngOnInit(): void {
    console.log("item", this.item);

    var tenantId = this.commonMethod.getTokenValue("TenantId");
    this.sharedservice
      .getBussinessAcctountDetailsByTenantId(tenantId)
      .then((res: any) => {
        this.appointmentConcept = res.appointmentConcept;
      });
    this.bindFormGroup();
    this.appointmentDetailformGroup = this.formGroup.controls[
      "appointmentDetail"
    ] as FormGroup;
    this.PatientEligibilityDetailformGroup = this.formGroup.controls[
      "patientEligibilityDetail"
    ] as FormGroup;
    this.ReferralDetailformGroup = this.formGroup.controls[
      "referralDetail"
    ] as FormGroup;
    this.PatientOtherDetailformGroup = this.formGroup.controls[
      "patientOtherDetail"
    ] as FormGroup;
    this.modelAssign();
    this.patienteligibilityDetailLable = this.translationService.translate(
      "Appointmentdetail.PATIENTELIGIBILITYDETAIL",
    );
    this.appointmentDetailLable = this.translationService.translate(
      "Appointmentdetail.APPOINTMENTDETAIL",
    );
    this.referraldetail = this.translationService.translate(
      "Appointmentdetail.REFERRALDETAIL",
    );
    this.recurrenceTitle = this.translationService.translate(
      "Appointmentdetail.RecurrenceTitle",
    );
    this.otherdetail = this.translationService.translate(
      "Appointmentdetail.OTHERDETAIL",
    );
    this.previousAppointment = this.translationService.translate(
      "Appointmentdetail.PREVIOUSAPPOINTMENTS",
    );
  }

  /**
   * Keeps nested appointmentDetail FormGroup in sync with `item` so gc-mat-select /
   * validators reflect defaults when opening the modal (patch was missing after load).
   */
  private syncAppointmentDetailFormFromItem(): void {
    if (!this.appointmentDetailformGroup) {
      return;
    }
    const fg = this.appointmentDetailformGroup;
    fg.patchValue(
      {
        hospital: this.item?.facilityId ?? "",
        department: this.item?.departmentId ?? "",
        clinic: this.item?.clinicId ?? "",
        primaryConsultant: this.item?.doctorId ?? "",
        service: this.item?.serviceId ?? "",
        appointmentDate: this.item?.appointmentDate ?? "",
        appointmentTime: this.item?.startTime ?? "",
        appointmentStatus: this.item?.appointmentStatus || "BOOKED",
      },
      { emitEvent: false },
    );
    fg.updateValueAndValidity({ emitEvent: false });
  }

  bindFormGroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      Name: new FormControl(null),
      patientId: new FormControl(null),
      appointmentDetail: new FormGroup({
        hospital: new FormControl("", Validators.required),
        department: new FormControl("", Validators.required),
        clinic: new FormControl("", Validators.required),
        primaryConsultant: new FormControl("", Validators.required),
        appointmentDate: new FormControl("", Validators.required),
        appointmentTime: new FormControl("", Validators.required),
        appointmentCategory: new FormControl(null),
        appointmentStatus: new FormControl("", Validators.required),
        service: new FormControl("", Validators.required),
        patientCondition: new FormControl(null),
        patientTracking: new FormControl(null),
        IsReferralPatient: new FormControl(""),
        PatientComplaint: new FormControl(null),
        EpisodNumber: new FormControl(null),
        ExternalPatient: new FormControl(null),
        IsRecurrence: new FormControl(null),
        ReferredFrom: new FormControl(""),
        ReferredByName: new FormControl(""),
        ReferralReasonRemarks: new FormControl(null),
      }),
      patientEligibilityDetail: new FormGroup({
        IsAppointmentEligibility: new FormControl(null),
        EligibilityType: new FormControl(null),
        EligibilityCode: new FormControl(null),
        EligibilityName: new FormControl(""),
        SponsorType: new FormControl(""),
        Active: new FormControl(""),
      }),
      patientOtherDetail: new FormGroup({
        OtherDetails: new FormControl(null),
        CancellationReasons: new FormControl(null),
      }),
      referralDetail: new FormGroup({
        AppointmentType: new FormControl(null),
        ReferredFrom: new FormControl(""),
        ReferredByName: new FormControl(""),
        Address: new FormControl(null),
        CityId: new FormControl(null),
        stateId: new FormControl(null),
        CountryId: new FormControl(null),
        PhoneNumber: new FormControl(null, [
          Validators.pattern(this.ptrn.mobile),
          Validators.minLength(10),
          Validators.maxLength(15),
        ]),
        Email: new FormControl("", [Validators.email]),
        ReferralReasonRemarks: new FormControl(null),
      }),
    });
  }

  displayClinic(departmentId) {
    if (!departmentId) {
      this.item.clinicId = null;
      this.item.doctorId = null;
      this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(null);
      this.clinicDataDisplay = [];
      this.primaryConsultantData = [];
      return;
    }
    this.sharedservice
      .getClinicRC(
        "departmentId eq " + departmentId,
        "id,name,displayName,departmentId,clinicId",
      )
      .then((response: any) => {
        response.value = response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name,
            ) === i,
        );
        response.value.forEach((element) => {
          if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
            var data = this.clinicData.find((x) => x.id == element.clinicId)
              ? this.clinicData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        this.clinicDataDisplay = response.value;
        if (this.clinicDataDisplay && this.clinicDataDisplay.length > 0) {
          const clinicExists = this.clinicDataDisplay.find(clinic => clinic.clinicId === this.item.clinicId);
          if (clinicExists) {
            this.item.clinicId = this.item.clinicId;
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }
        } else {
          this.item.clinicId = null;
        }
        if (response.value.length == 1) {
          this.item.clinicId = response.value[0].clinicId;
          if (this.item.clinicId) {
            this.selectclinicId(this.item.clinicId);
          }
        } else if (this.item.clinicId) {
          this.selectclinicId(this.item.clinicId);
        }
      });
  }

  getDepartment(facilityId) {
    this.commonMethod.getDepartment(facilityId).then((response: any) => {
      this.departmentData = response.value;
      if (response.value.length == 1) {
        if (this.item.departmentId != response.value[0].id) {
          this.item.departmentId = response.value[0].id;
          this.displayClinic(this.item.departmentId);
        }
      }
    });
  }

  selecthospitalData(event) {
    this.item.facilityId = event;
    this.setServiceData(event);
    this.getDepartment(this.item.facilityId);
  }

  selectdepartment(event) {
    this.item.departmentId = event;
    this.displayClinic(this.item.departmentId);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "startDate")
      this.item.appointmentRecursive.startDate = datevalue;
    else if (fieldName === "endDate") {
      this.item.appointmentRecursive.endDate = datevalue;
    }
  }

  onSelection(e, v) {
    this.item.appointmentRecursive.repeatOnDay = v.selected.map(
      (item) => item.value,
    );
  }

  radioChange(event: any) {
    this.item.appointmentRecursive.recurrenceType = event?.value;
  }

  selectclinicId(event) {
    this.item.clinicId = event;
    if (event != undefined) {
      // Store the current doctorId before making API calls
      const currentDoctorId = this.item.doctorId;
      this.sharedservice
        .getClinicId("clinicId eq(" + event + " )", "clinicId")
        .then((response: any) => {
          var id = response.value.find((x) => x.clinicId);
          this.sharedservice.getDoctoreList(id.clinicId).then((response) => {
            this.primaryConsultantData = response;
            if (this.primaryConsultantData && this.primaryConsultantData.length > 0) {
              const doctorExists = this.primaryConsultantData.find(doc => doc.id === currentDoctorId);
              if (doctorExists) {
                this.item.doctorId = currentDoctorId;
                this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(currentDoctorId);
              } else if (this.primaryConsultantData.length === 1) {
                this.item.doctorId = this.primaryConsultantData[0].id;
                this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(this.primaryConsultantData[0].id);
              } else {
                this.item.doctorId = null;
                this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(null);
              }
            }
          });
        });
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedservice.getPatientList(term).pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          }),
        ),
      ),
      tap(() => (this.searching = false)),
    );

  AppoinmentStatusEvent(event) {
    if (event.toLowerCase().toString() === "cancelled") {
      this.step = 4;
      this.formGroup.get("patientOtherDetail.CancellationReasons").enable();
      this.cancelResonRequired = true;
    } else {
      this.step = 0;
      this.formGroup.get("patientOtherDetail.CancellationReasons").disable();
      this.cancelResonRequired = false;
    }
    this.formGroup.updateValueAndValidity();
  }

  AppoinmentDateEvent(event) {
    const appotmentdatails = this.formGroup.get(
      "appointmentDetail",
    ) as FormGroup;
    appotmentdatails.controls["appointmentTime"].setErrors(null);
    appotmentdatails.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  setServiceData(facilityid, actionType?: string) {
    this.sharedservice
      .getFacilityBaseService(facilityid, "Consultations", "service")
      .then((response: any) => {
        response.forEach((element) => {
          element.name = element.serviceName;
          element.displayName = element.serviceSynonymName;
          element.serviceSynonymName = element.serviceSynonymName;
        });
        // this.getServiceData = response;
        this.getServiceData = response;
      })
      .then(() => {
        if (
          this.getServiceData &&
          this.getServiceData.length == 1 &&
          actionType
        ) {
          this.item.serviceId = this.getServiceData[0].id;
        } else if (this.IsEditMode == false && actionType) {
          this.item.serviceId = "";
        } else if (actionType && actionType != "add") {
          const service = this.getServiceData.find(
            (x) =>
              x.name.toLowerCase() ==
              "Follow Up Consultation".toLocaleLowerCase() ||
              x.name.toLowerCase() == "F/Up case (In-Person)".toLowerCase() ||
              x.name.toLowerCase() ==
              "F/Up case (Teleconsultation)".toLowerCase(),
          );
          if (service) this.item.serviceId = service.id;
        }
        // Service id is resolved asynchronously; re-sync the form control so the
        // ng-select reflects the auto-selected New Case service and the form-level
        // required validator (`controls['service']`) doesn't block save silently.
        this.appointmentDetailformGroup?.controls?.['service']?.setValue(
          this.item.serviceId ?? "",
          { emitEvent: false },
        );
      });
  }

  getPateint(patientId: string, appoinmentId?: any): Promise<any> {
    console.log("Paitent Dashboard CAlled");
    return new Promise((resolve) => {
      this.sharedservice.getPatientregistration(patientId).then((response) => {
        this.item.firstName = response["patregi"].firstName;
        this.item.lastName = response["patregi"].lastName;
        this.item.middleName = response["patregi"].middleName;
        this.item.displayName = response["patregi"].displayName;
        var getdate = this.datepipe
          .transform(
            new Date(response["patregi"].dob),
            this.commonMethod.datepipeFormat,
          )
          .toString();
        var timeDiff = Math.abs(
          Date.now() - new Date(response["patregi"].dob).getTime(),
        );
        this.item.dob =
          getdate +
          " (" +
          Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) +
          " Years)";
        this.item.gender = response["patregi"].gender;
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.item.displayCode = response["patregi"].code;
        this.item.motherCrNo = (
          (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
        ).trim();
        this.item.mobileNo = response["patientContactDetail"].mobileNo;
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

        this.item.patientId = response["patregi"].id;
        this.commonMethod
          .generateAddressFromObject(response["patientContactDetail"])
          .then((add) => {
            this.item.address = add;
          });
        if (appoinmentId) {
          this.sharedservice
            .fetchOdataVisitEntry("refId eq " + appoinmentId, "id,refId,code")
            .then((visitEntryResponse) => {
              if (visitEntryResponse.value.length > 0) {
                this.item.visitNumberId = visitEntryResponse.value[0].code;
              } else {
                this.item.visitNumberId = "";
              }
              resolve(response);
            });
        } else {
          resolve(response);
        }
      });
    });
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  CallBackGetSelectPatientId(event) {
    if (this.item.patientId) {
      this.item.patientId = event;
      this.LoadPreviousAppointmentList(this.item.patientId);
      this.LoadEligibilityData(this.item.patientId);
      this.CheckAppointmentDetailsByPatientId(event);
      this.GetPatientReferralDetail(event);
    } else {
      this.item.patientId = event;
      this.item.previousAppointmentsModel =
        new Array<PreviousAppointmentsModel>();
      this.item.patienteligibilitydetailModel =
        new PatienteligibilitydetailModel();
    }
  }

  public async GetPatientReferralDetail(patientId: string) {
    const response =
      await this.sharedservice.OutpatientConfigurationsfetchOdata(
        "facilityId eq " + this.item.facilityId + "",
        "*",
      );

    const referalDetailConfigurationDetails = response?.value.find(
      (x) => x.facilityId === this.item.facilityId,
    )?.autoFetchReferredBy;
    if (referalDetailConfigurationDetails) {
      const referralResponse = await this.sharedservice.getReferralss(
        "",
        "name,displayName,id,referredBy",
      );

      this.referredByData = referralResponse.value;
      this.referredByData.forEach((element) => {
        element.displayName = element.name;
      });

      const patientResponse =
        await this.sharedservice.getPatientregistration(patientId);

      console.log(patientResponse);
      if (
        patientResponse?.patientReferralDetails?.referredBy &&
        patientResponse?.patientReferralDetails?.referredBy !=
        "00000000-0000-0000-0000-000000000000"
      ) {
        this.item.isReferralPatient = true;
        const referredByData = this.referredByData.find(
          (x) => x.id === patientResponse?.patientReferralDetails?.referredBy,
        );
        if (referredByData?.referredBy) {
          if (referredByData.referredBy === "ReferredbyHospital") {
            this.item.referralDetailsModel.referredFrom = 1;
          } else if (referredByData.referredBy === "ReferredbyDoctor") {
            this.item.referralDetailsModel.referredFrom = 2;
          } else if (referredByData.referredBy === "ReferredbyOther") {
            this.item.referralDetailsModel.referredFrom = 3;
          }

          if (referredByData.referredBy)
            this.item.referralDetailsModel.referredByData =
              this.referredByData.filter(
                (x) => x.referredBy === referredByData.referredBy,
              );

          this.item.referralDetailsModel.referredByName = referredByData?.id;
        }
      } else {
        this.item.isReferralPatient = false;
        this.item.referralDetailsModel.referredByName =
          "00000000-0000-0000-0000-000000000000";
        this.item.referralDetailsModel.referredFrom = 2;
      }
    }
  }

  CheckAppointmentDetailsByPatientId(patientId: any) {
    if (patientId && !this.item.id) {
      var existAppointment = this.appointmentListData.find(
        (x) => x.patientId == patientId,
      );
      if (existAppointment) {
        if (this.getServiceData.length > 0) {
          var defaultService = this.getServiceData.find(
            (x) => x.id === "84120117-0850-42eb-9621-0ab321f60834",
          ); //F/Up case
          if (defaultService) {
            this.item.serviceId = defaultService.id;
          }
        }
      } else {
        if (this.getServiceData.length > 0) {
          var defaultService = this.getServiceData.find(
            (x) => x.id === "0ade0c5b-9851-4418-8e53-75c580fb44f4",
          ); //New case
          if (defaultService) {
            this.item.serviceId = defaultService.id;
          }
        }
      }
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.ConsultantData ||
        current.ConsultantData.length == 0 ||
        !current.HospitalData ||
        current.HospitalData.length == 0 ||
        !current.ClinicData ||
        current.ClinicData.length == 0 ||
        !current.departmentData ||
        current.departmentData.length == 0 ||
        !current.appointmentStatusData ||
        current.appointmentStatusData.length == 0 ||
        !current.clinicTwoData ||
        current.clinicTwoData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.geConsultingDoctorList(),
          this.commonMethod.getFacility(),
          this.commonMethod.getClinic(),
          this.commonMethod.getDepartment(),
          this.appointmentDetailService.fetch_Enum("AppointmentStatus"),
          this.sharedservice.getClinicRC(
            "",
            "id,name,displayName,departmentId,clinicId",
          ),
          this.sharedservice.getorganizations("", ""),
        ]).then(function (response: any) {
          current.ConsultantData = response[0];
          current.HospitalData = response[1].value;
          current.ClinicData = response[2].value;
          current.departmentData = response[3].value;
          current.appointmentStatusData = response[4];
          current.clinicTwoData = response[5].value;
          current.OrganisationData = response[6].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  setDoctorName(event) {
    this.doctorName = event;
  }

  getDisplayName(facilityId, clinicId, doctorId, serviceId, departmentId) {
    this.BindMasterData().then(() => {
      if (doctorId) {
        // Ensure primaryConsultantData is loaded for the dropdown
        if (!this.primaryConsultantData || this.primaryConsultantData.length === 0) {
          this.primaryConsultantData = this.ConsultantData;
        }

        const doctor = this.ConsultantData.find((x) => x.id == doctorId);
        this.doctorName = doctor ? doctor.name : "";
        this.item.doctorId = doctorId;
        this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(doctorId);
        this.item.facilityId = facilityId;
        if (facilityId) {
          const hospital = this.HospitalData.find((x) => x.id == facilityId);
          this.hospitalName = hospital ? hospital.displayName : "";
        }
        this.item.clinicId = clinicId;
        this.clinicTwoData.forEach((element) => {
          if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
            var data = this.clinicData.find((x) => x.id == element.clinicId);
            if (data) {
              element.displayName = data.displayName;
              element.name = data.displayName;
            }
          }
        });
        this.clinicName = this.clinicTwoData.find((x) => x.clinicId == clinicId)
          ? this.clinicTwoData.find((x) => x.clinicId == clinicId).displayName
          : "";
        this.item.serviceId = serviceId;
        this.item.departmentId = departmentId;
        const dept = this.departmentData.find((x) => x.id == departmentId);
        this.departmentName = dept ? dept.displayName : "";
        this.setDoctorName(this.doctorName);
        this.syncAppointmentDetailFormFromItem();
      } else {
        this.doctorName = "";
        this.item.doctorId = "";
        this.hospitalName = "";
        this.item.facilityId = "";
        this.clinicName = "";
        this.item.clinicId = "";
        this.item.serviceId = "";
        this.departmentName = "";
        this.item.departmentId = "";
        this.setDoctorName("");
        this.syncAppointmentDetailFormFromItem();
      }
    });
  }

  private BindPatientMasterData(
    patientIds: string[],
    facilityId: any,
  ): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getPatientListDist(patientIds),
        this.sharedservice.getFacilityBaseService(
          facilityId,
          "Consultations",
          "service",
        ),
        this.sharedservice.geConsultingDoctorList(),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.serviceList = response[1];
        current.ConsultantData = response[2];
        resolve();
      });
    });
  }

  OnRescheduleAppointment(eventid: string) {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.flag = 4;
    this.EnableDisableFormGroup();
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "reschedule";
    this.getAppointment(eventid, "reschedule");
  }

  OnCancelAppointment(eventid: string) {
    this.formGroup.addControl("referralDetail", this.ReferralDetailformGroup);
    this.formGroup.addControl(
      "patientEligibilityDetail",
      this.PatientEligibilityDetailformGroup,
    );
    this.IsEditMode = true;
    this.IsCancelMode = true;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.flag = 3;
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = true;
    this.setStep(4);
    this.step = 4;
    this.getAppointment(eventid, "cancel");
  }

  onSoapNotesAppointmentClick(eventid: string) {
    this.commonMethod.createVisitEntry(eventid).then((visitEntryResponce) => {
      this.getAppointment(eventid, "soapnotes", false);
    });
  }

  onPatientOrder(eventid) {
    this.getAppointment(eventid, "order");
  }

  onBilling(eventid) {
    this.getAppointment(eventid, "billing");
  }

  onsoapnotes(eventid) {
    this.getAppointment(eventid, "soapnotes");
  }

  updateStatus(event, isOpenPopup: boolean = true) {
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;

      this.IsValidDateSave(
        this.item.appointmentDate,
        "appointmentDate",
        "appointmentDetail",
      );
      if (
        this.item.isReferralPatient == false ||
        this.item.isReferralPatient == undefined
      ) {
        if (this.item.referralDetailsModel) {
          this.item.referralDetailsModel.referredByName = "";
          this.item.referralDetailsModel.address = "";
          this.item.referralDetailsModel.cityId = "";
          this.item.referralDetailsModel.stateId = "";
          this.item.referralDetailsModel.countryId = "";
          this.item.referralDetailsModel.phoneNumber = "";
          this.item.referralDetailsModel.email = "";
          this.item.referralDetailsModel.referralReasonRemarks = "";
          this.setDefaultGUIDforSave();
        }
        this.formGroup.removeControl("referralDetail");
      } else {
        this.formGroup.addControl(
          "referralDetail",
          this.ReferralDetailformGroup,
        );
      }
      if (
        this.item.referralDetailsModel.referredByName === "" &&
        this.item.isReferralPatient == true
      ) {
        this.item.referralDetailsModel.referredByName =
          "00000000-0000-0000-0000-000000000000";
      }

      if (this.item.patienteligibilitydetailModel.eligibilityType == 1) {
        this.formGroup.removeControl("patientEligibilityDetail");
      } else {
        this.formGroup.addControl(
          "patientEligibilityDetail",
          this.PatientEligibilityDetailformGroup,
        );
      }

      if (
        this.item.appointmentStatus.toLowerCase() ===
        "CANCELLED".toLowerCase() &&
        (this.item.otherDetailsModel.cancellationReasons == "" ||
          this.item.otherDetailsModel.cancellationReasons == null)
      ) {
        this.PatientOtherDetailformGroup.controls[
          "CancellationReasons"
        ].setValidators([Validators.required]);
        this.step = 4;
      } else {
        this.PatientOtherDetailformGroup.controls[
          "CancellationReasons"
        ].setValidators(null);
      }

      this.PatientOtherDetailformGroup.controls[
        "CancellationReasons"
      ].updateValueAndValidity();
      this.formGroup.updateValueAndValidity();

      this.item.status = "ACTIVE";
      if (
        (this.item.id == null || this.item.id == undefined) &&
        !this.IsEditMode
      ) {
        this.appointmentDetailService.create(this.item).then(
          (data) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            this.fromGroupModal();
            this.OnChangeView({
              view: this.view,
              viewDate: this.viewDate,
              daysCount: this.daysCount,
            });
            this.modalService.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        if (this.appointmentId && this.IsEditMode && this.appointmentId != "") {
          this.item.id = this.appointmentId;
        }
        this.appointmentDetailService.update(this.item).then(
          () => {
            if (isOpenPopup)
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg"),
              );
            this.fromGroupModal();
            this.OnChangeView({
              view: this.view,
              viewDate: this.viewDate,
              daysCount: this.daysCount,
            });
            this.modalService.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) { }
  }

  fileManagerModalpopup(
    eventid: string,
    actiontype: string,
    isOpenPopup: boolean = true,
  ) {
    this.filemanagerforPatientId = eventid;
    var modalpopup = this.commonMethod.OpenNgbModal(
      this.modalContentfilemanager,
      false,
      true,
      this.formGroup,
      "lg",
      "appointment-custom",
    );
    modalpopup.result.then(
      () => { },
      (resolve) => {
        this.OnModalContentClose();
        this.resetupModal();
        this.visitNumberVisitIdDisebled = false;
      },
    );
  }

  OnselectileManager(eventid, row) {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.PatentNameforFile = row.displayName;
    this.PatentCodeforFile = row.crNumber;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "file";
    this.fileManagerModalpopup(eventid, "file");
  }

  setStep(index: number) {
    if (index === 1 && this.OutPatientItem) {
      if (this.item.departmentId == "" || this.item.departmentId == undefined) {
        this.item.departmentId = this.OutPatientItem.departmentId;
      }
      if (this.item.clinicId == "" || this.item.clinicId == undefined) {
        this.item.clinicId = this.OutPatientItem.clinicId;
      }
      if (this.item.doctorId == "" || this.item.doctorId == undefined) {
        this.item.doctorId = this.OutPatientItem.primaryConsultant;
      }
      if (this.item.serviceId == "" || this.item.serviceId == undefined) {
        this.item.serviceId = this.OutPatientItem.serviceId;
      }
      if (this.item.facilityId == "" || this.item.facilityId == undefined) {
        this.item.facilityId = this.OutPatientItem.hospital;
      }
      if (this.item.serviceId == "" || this.item.serviceId == undefined) {
        this.item.serviceId = this.OutPatientItem.serviceId;
      }
    }
    this.step = index;
  }

  OnUpdateStatusAppointment(
    eventid: string,
    upStatus: string,
    isOpenPopup: boolean = true,
  ) {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.appointmentId = eventid;
    this.item.appointmentStatus = upStatus;
    this.statusChange = upStatus;
    this.getAppointment(eventid, "updatestatus", isOpenPopup);
  }

  checkPermission() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Setup" ||
          x.Name == "Billing Reports" ||
          x.Name == "CPOE" ||
          x.Name == "CB" ||
          x.Name == "AP",
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonMethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
  }

  getAppointment(
    eventid: string,
    actiontype: string,
    isOpenPopup: boolean = true,
  ) {
    this.checkPermission();
    if (actiontype == "updatestatus") {
      this.item.appointmentStatus = this.statusChange;
      this.IsEditMode = true;
      this.updateStatus(this.item, isOpenPopup);
      return;
    }
    this.appointmentDetailService.getAppointment(eventid).then((response) => {
      this.setServiceData(response.facilityId);
      if (
        response.appointmentStatus.toString() === "BOOKED" ||
        response.appointmentStatus.toString() === "CONFIRMED" ||
        response.appointmentStatus.toString() === "SHOW" ||
        response.appointmentStatus.toString() === "CONSULTATIONINPROGRESS" ||
        response.appointmentStatus.toString() === "CONSULTATIONCOMPLETED" ||
        response.appointmentStatus.toString() === "VISITCLOSED" ||
        actiontype.toString().toLowerCase() === "edit" ||
        actiontype.toString().toLowerCase() === "reschedule" ||
        actiontype.toString().toLowerCase() === "updatestatus" ||
        actiontype.toString().toLowerCase() === "soapnotes" ||
        actiontype.toString().toLowerCase() === "soapnotesreport" ||
        actiontype.toString().toLowerCase() === "billing"
      ) {
        this.item = response;
        if (
          this.item.appointmentCategoryId ===
          "00000000-0000-0000-0000-000000000000"
        ) {
          this.item.appointmentCategoryId = "";
        }
        this.item.appointmentDate = this.datepipe.transform(
          response.appointmentDate,
          this.commonMethod.inputMomentDateFormat,
        );
        this.setDefaultBlank();

        this.getPateint(this.item.patientId, eventid).then(() => {
          this.getDisplayName(
            this.item.facilityId,
            this.item.clinicId,
            this.item.doctorId,
            this.item.serviceId,
            this.item.departmentId,
          );
          if (actiontype == "cancel") {
            this.item.appointmentStatus = "CANCELLED";
            this.setStep(5);
          }
          if (actiontype == "updatestatus") {
            this.item.appointmentStatus = this.statusChange;
            this.IsEditMode = true;
            this.updateStatus(this.item, isOpenPopup);
            return;
          }

          // if (actiontype == "soapnotes") {
          //   var isSummury = false;
          //   var status = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
          //   if (!status.includes(this.item.appointmentStatus))

          //     this.OnUpdateStatusAppointment(
          //       eventid,
          //       "CONSULTATIONINPROGRESS",
          //       false
          //     );
          //   this.router.navigate([
          //     "/cpoe/patient-soap-notes",
          //     this.item.id,
          //     this.item.patientId,
          //     this.item.motherCrNo,
          //     this.item.visitNumberId,
          //     isSummury,
          //     this.item.doctorId,
          //     "OUTPATIENT",
          //   ]);
          //   return;
          // }

          if (actiontype == "soapnotes") {
            var isSummury = false;
            var status = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
            if (this.checkSattlementsPermission == true) {
              if (!status.includes(this.item.appointmentStatus))
                this.OnUpdateStatusAppointment(
                  eventid,
                  "CONSULTATIONINPROGRESS",
                  false,
                );
              this.router.navigate([
                "/cpoe/patient-soap-notes",
                this.item.id,
                this.item.patientId,
                this.item.displayCode,
                this.item.visitNumberId,
                isSummury,
                this.item.doctorId,
                "OUTPATIENT",
              ]);
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.BillNotAllowed"),
              );
            }
            return;
          }
          if (actiontype == "Nursingsoapnotes") {
            var isSummury = false;
            var NursingWorkBench: string = "NursingWorkBench";
            var status = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
            if (!status.includes(this.item.appointmentStatus))
              this.OnUpdateStatusAppointment(
                eventid,
                "CONSULTATIONINPROGRESS",
                false,
              );
            this.router.navigate([
              "/cpoe/patient-soap-notes",
              this.item.id,
              this.item.patientId,
              this.item.displayCode,
              this.item.visitNumberId,
              isSummury,
              this.item.doctorId,
              "OUTPATIENT",
              NursingWorkBench,
            ]);
            return;
          }

          if (actiontype == "soapnotesreport") {
            var isSummury = true;
            this.router.navigate([
              "/cpoe/patient-soap-notes",
              this.item.id,
              this.item.patientId,
              this.item.displayCode,
              this.item.visitNumberId,
              isSummury,
              this.item.doctorId,
              "OUTPATIENT",
            ]);
            return;
          } else if (actiontype == "Nursingsoapnotesreport") {
            var isSummury = true;
            var NursingWorkBench: string = "NursingWorkBench";
            this.router.navigate([
              "/cpoe/patient-soap-notes",
              this.item.id,
              this.item.patientId,
              this.item.displayCode,
              this.item.visitNumberId,
              isSummury,
              this.item.doctorId,
              "OUTPATIENT",
              NursingWorkBench,
            ]);
            return;
          }
          if (actiontype == "order") {
            this.router.navigate([
              "/cpoe/patientorder",
              this.item.patientId,
              this.item.displayCode,
              this.item.visitNumberId,
            ]);
            return;
          }
          if (actiontype == "billing") {
            var emloyeeId = this.commonMethod.getTokenValue("employeeId");
            if (
              // emloyeeId == "" ||
              // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
              // emloyeeId == this.item.doctorId ||
              this.checkSattlementsPermission == true
            ) {
              this.CheckInvoiceCreated(this.item).then((res: any) => {
                if (!res) {
                  this.sharedservice
                    .invoicemastersfetchOdata(
                      "appointmentId eq " + this.item.id,
                      "appointmentId,id",
                    )
                    .then((billresponse: any) => {
                      this.router.navigate([
                        "/accounts/invoice/edit",
                        billresponse.value[0].id,
                        this.item.id,
                        this.item.patientId,
                        this.item.displayCode,
                        this.item.visitNumberId,
                        true,
                        this.item.visitTypeId || this.item.visitType,
                        this.item.entryFrom,
                      ]);
                    });
                } else {
                  this.router.navigate([
                    "/accounts/invoice/create",
                    this.item.id,
                    this.item.patientId,
                    this.item.displayCode,
                    this.item.visitNumberId,
                    this.item.visitTypeId || this.item.visitType,
                    this.item.entryFrom,
                  ], { queryParams: { isDashboard: true } });
                }
              });
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.BillNotAllowed"),
              );
            }
            return;
          }
          if (this.item.patientId) {
            this.LoadPreviousAppointmentList(this.item.patientId);
          }
          this.modelAssign();
          if (isOpenPopup) this.appointmentModalpopup();
        });
      } else {
        if (response.appointmentStatus.toString() === "CANCELLED") {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.CanceledAppointment",
            ),
          );
          return;
        }
      }
    });
  }

  private CheckInvoiceCreated(event: any): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getInviceCreatedOrNot(event.patientId, event.id)
        .then((response: any) => {
          if (response == "COMPLETED") {
            resolve(false);
          } else {
            resolve(true);
          }
        });
    });
  }

  public LoadPreviousAppointmentList(patientId: string, actionType?: string) {
    this.item.previousAppointmentsModel =
      new Array<PreviousAppointmentsModel>();
    var date = new Date(this.item.appointmentDate);
    var day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    var lastDay = moment(day).format(this.commonMethod.momentFormat).toString();
    this.appointmentDetailService
      .getPreviousAppointmentList(
        lastDay,
        patientId,
        "",
        this.item.clinicId,
        this.item.doctorId,
        "",
      )
      .then((response: any) => {
        if (
          actionType &&
          actionType.toLowerCase() == "getLastRecord".toLowerCase()
        ) {
          var data = response[0];
          this.item.patientId = data.patientId;
          this.item.departmentId = data.departmentId;
          this.item.serviceId = data.serviceId;
          this.item.facilityId = data.facilityId;
          this.setServiceData(this.item.facilityId, actionType);
          this.item.doctorId = data.doctorId;
          this.item.clinicId = data.clinicId;
        } else
          this.BindMasterData().then(() => {
            response.forEach((element: AppointmentdetailModel) => {
              const consultantData = this.ConsultantData.find(
                (x) => x.id === element.doctorId,
              );
              if (consultantData) {
                element.doctorId = consultantData.name;
              } else {
                element.doctorId = "";
              }
              if (element.appointmentDate)
                element.appointmentDate =
                  this.datepipe.transform(
                    new Date(element.appointmentDate),
                    this.commonMethod.datepipeFormat,
                  ) +
                  " " +
                  this.datepipe.transform(
                    new Date("01/01/0001 " + element.startTime),
                    this.commonMethod.timeFormat,
                  );
              const appointmentStatus = this.appointmentStatusData.find(
                (x) => x.id == element.appointmentStatus,
              );
              if (appointmentStatus)
                element.appointmentStatus = appointmentStatus.displayName;
            });
            this.item.previousAppointmentsModel = response;
          });
      });
  }

  public LoadEligibilityData(patientId: string) {
    this.sharedservice
      .getPatientregistration(patientId)
      .then((response: any) => {
        const pardata = response.patientInsuranceDetail.filter(
          (x) => x.status == "Active",
        );
        console.log(pardata);
        if (pardata) {
          this.patInsuraceData = pardata;
        }
        if (this.patInsuraceData) {
          this.BindMasterData().then(() => {
            this.patInsuraceData.forEach((element) => {
              const OrganisationName = this.OrganisationData.find(
                (x) => x.id === element.organizationName,
              );
              if (OrganisationName) {
                element.orgName = OrganisationName.displayName;
              }
            });
            console.log(this.patInsuraceData);
            this.appointmentDetailService.PatEligibilityData.next(
              this.patInsuraceData,
            );
            // this.patEligibilityData.emit(this.patInsuraceData);
            // if(this.PatienteligibilitydetailComponent.tableComponent) {
            // }
          });
        }
      });
  }

  OnEditAppointment(eventid: string, status: string = "") {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.billingstatus = status;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.flag = 2;
    this.EnableDisableFormGroup();
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "edit";
    this.getAppointment(eventid, "edit");
  }

  EnableDisableFormGroup() {
    if (this.IsEditMode || this.IsCancelMode) {
      if (this.formGroup.controls["appointmentDetail"]) {
        this.formGroup.controls["appointmentDetail"].disable();
        const fg = this.formGroup.get("appointmentDetail") as FormGroup;
        if (this.IsEditMode) {
          if (
            this.actionName == "reschedule" &&
            (this.item.appointmentStatus == "BOOKED" ||
              this.item.appointmentStatus == "CONFIRMED")
          ) {
            fg.controls["appointmentDate"].enable();
            fg.controls["appointmentTime"].enable();
            fg.controls["appointmentStatus"].disable();
            this.isAppointmentDateDisabled = false;
          } else {
            fg.controls["appointmentDate"].disable();
            fg.controls["appointmentTime"].disable();
            fg.controls["appointmentStatus"].enable();
            fg.controls["patientTracking"].enable();
            this.isAppointmentDateDisabled = true;
          }
          if (this.billingstatus != "Invoiced") {
            fg.controls["service"].enable();
            // fg.controls["IsReferralPatient"].disable();
          }
          if (this.item.isReferralPatient === true) {
            fg.controls["IsReferralPatient"].enable();
            fg.controls["ReferredByName"].enable();
            fg.controls["ReferredFrom"].enable();
            fg.controls["ReferralReasonRemarks"].enable();
          } else {
            fg.controls["IsReferralPatient"].disable();
            fg.controls["ReferredByName"].disable();
            fg.controls["ReferredFrom"].disable();
            fg.controls["ReferralReasonRemarks"].disable();
          }
          fg.controls["PatientComplaint"].enable();
          fg.updateValueAndValidity();
        }
        this.disbaled = true;
      }

      if (this.formGroup.controls["patientEligibilityDetail"]) {
        this.formGroup.controls["patientEligibilityDetail"].disable();
      }

      if (
        this.formGroup.controls["referralDetail"] &&
        !this.item.isPatientServiceCheck
      ) {
      }

      if (this.formGroup.controls["patientOtherDetail"]) {
        this.formGroup.controls["patientOtherDetail"].disable();
        if (this.IsCancelMode) {
          this.formGroup.get("patientOtherDetail.CancellationReasons").enable();
        }
      }
    } else {
      if (this.formGroup.controls["appointmentDetail"]) {
        this.formGroup.controls["appointmentDetail"].enable();
        const fg = this.formGroup.get("appointmentDetail") as FormGroup;
        fg.controls["IsReferralPatient"].setValue(false);
        fg.updateValueAndValidity();
        this.disbaled = false;
      }

      if (this.formGroup.controls["patientEligibilityDetail"]) {
        this.formGroup.controls["patientEligibilityDetail"].enable();
      }

      if (this.formGroup.controls["referralDetail"]) {
        this.formGroup.controls["referralDetail"].enable();
      }

      if (this.formGroup.controls["patientOtherDetail"]) {
        this.formGroup.get("patientOtherDetail.CancellationReasons").disable();
        this.formGroup.get("patientOtherDetail.OtherDetails").enable();
      }
    }
    this.formGroup.updateValueAndValidity();
  }

  setDisplayNameHeader() {
    // Parent often sets `facilityId` only; some flows set `hospital` only — support both.
    var facilityId =
      this.OutPatientItem === undefined
        ? ""
        : (this.OutPatientItem.facilityId ||
          this.OutPatientItem.hospital ||
          "");
    var clinicId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.clinicId === undefined
        ? ""
        : this.OutPatientItem.clinicId;
    var doctorId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.primaryConsultant === undefined
        ? ""
        : this.OutPatientItem.primaryConsultant;
    var serviceId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.serviceId === undefined
        ? ""
        : this.OutPatientItem.serviceId;
    var departmentId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.departmentId === undefined
        ? ""
        : this.OutPatientItem.departmentId;
    this.getDisplayName(
      facilityId,
      clinicId,
      doctorId,
      serviceId,
      departmentId,
    );
  }

  setDefaultBlank() {
    if (this.item.referralDetailsModel) {
      if (
        this.item.referralDetailsModel.countryId ===
        "00000000-0000-0000-0000-000000000000"
      ) {
        this.item.referralDetailsModel.countryId = "";
      }
      if (
        this.item.referralDetailsModel.stateId ===
        "00000000-0000-0000-0000-000000000000"
      ) {
        this.item.referralDetailsModel.stateId = "";
      }
      if (
        this.item.referralDetailsModel.cityId ===
        "00000000-0000-0000-0000-000000000000"
      ) {
        this.item.referralDetailsModel.cityId = "";
      }
      if (
        this.item.referralDetailsModel.referredByName ===
        "00000000-0000-0000-0000-000000000000"
      ) {
        this.item.referralDetailsModel.referredByName = "";
      }
    }
  }

  modelAssign() {
    if (
      this.item.patienteligibilitydetailModel === null ||
      this.item.patienteligibilitydetailModel === undefined
    ) {
      this.item.patienteligibilitydetailModel =
        new PatienteligibilitydetailModel();
    }
    if (
      this.item.referralDetailsModel === null ||
      this.item.referralDetailsModel === undefined
    ) {
      this.item.referralDetailsModel = new ReferralDetailsModel();
    }
    if (
      this.item.packageDetailsModel === null ||
      this.item.packageDetailsModel === undefined
    ) {
      this.item.packageDetailsModel = new Array<PackageDetailsModel>();
    }
    if (
      this.item.otherDetailsModel === null ||
      this.item.otherDetailsModel === undefined
    ) {
      this.item.otherDetailsModel = new OtherDetailsModel();
    }
    if (
      this.item.appointmentRecursive === null ||
      this.item.appointmentRecursive === undefined
    ) {
      this.item.appointmentRecursive = new AppointmentRecursive();
    }
  }

  resetupModal() {
    this.item = new AppointmentdetailModel();
    this.submitted = false;
    this.IsEditMode = false;
    this.IsCancelMode = false;
    this.appointmentId = "";
    this.modelAssign();
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    } else {
      if (new Date(inputDate).getFullYear().toString().length != 4) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
      } else {
        this.formGroup.controls[fcName].setErrors(null);
      }
    }
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  modalClose(content, action) {
    if (content === "recurrencecontent" && action === "submit") {
      this.submitted = true;
      if (this.recursiveformGroup.invalid) {
        this.IsValidDate(this.item.appointmentRecursive.startDate, "startTime");
        this.IsValidDate(this.item.appointmentRecursive.endDate, "endDate");
        return;
      }
      this.item.endTime = this.item.appointmentRecursive.endTime;
      this.modalReference.close(content);
    } else if (content === "recurrencecontent" && action === "cancel") {
      this.item.appointmentRecursive = new AppointmentRecursive();
      this.modalReference.close(content);
    } else if (content === "appointmentsection" && action === "cancel") {
      this.onCancel();
    }
    this.router.navigate(['/dashboard'], { queryParams: {} });
  }

  OnModalContentClose() {
    this.modalClose("appointmentsection", "cancel");
    this.formGroup.markAsUntouched();
  }

  appointmentModalpopup() {
    this.EnableDisableFormGroup();
    this.setDefaultBlank();
    this.OutPatientChange.emit({
      IsEditMode: this.IsEditMode,
      IsCancelMode: this.IsCancelMode,
    });
    if (!this.item.id) {
      this.item.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
      if (this.calendarVisibility)
        this.OutPatientItem.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
    }
    this.item.departmentId = this.OutPatientItem.departmentId;

    // Align `hospital` with `facilityId` when only one is set (dashboard preferences use facilityId).
    if (this.OutPatientItem) {
      const fac =
        this.OutPatientItem.facilityId ||
        this.OutPatientItem.hospital ||
        this.item.facilityId;
      if (fac) {
        this.OutPatientItem.facilityId = fac;
        this.OutPatientItem.hospital = fac;
        if (!this.item.facilityId) {
          this.item.facilityId = fac;
        }
      }
    }

    this.syncAppointmentDetailFormFromItem();

    // Load master data first
    this.BindMasterData().then(() => {
      this.syncAppointmentDetailFormFromItem();
      // Load clinic data if department is selected
      if (this.item.departmentId || this.OutPatientItem.departmentId) {
        const deptId = this.item.departmentId || this.OutPatientItem.departmentId;
        this.displayClinic(deptId);
      }

      // Load doctor data if clinic is selected
      if (this.item.clinicId || this.OutPatientItem.clinicId) {
        const clinicId = this.item.clinicId || this.OutPatientItem.clinicId;
        this.selectclinicId(clinicId);
      }
    });

    const outpatientFacility =
      this.OutPatientItem?.hospital || this.OutPatientItem?.facilityId;

    if (
      (this.OutPatientItem.clinicId &&
        this.OutPatientItem.departmentId &&
        outpatientFacility &&
        this.OutPatientItem.primaryConsultant &&
        this.OutPatientItem.serviceId) ||
      (this.item.clinicId &&
        this.item.departmentId &&
        this.item.facilityId &&
        this.item.doctorId &&
        this.item.serviceId)
    ) {
      var modalpopup = this.commonMethod.OpenNgbModal(
        this.modalContent,
        false,
        true,
        this.formGroup,
        "lg",
        "appointment-custom",
      );
      modalpopup.result.then(
        () => { },
        (resolve) => {
          this.OnModalContentClose();
          this.resetupModal();
          this.visitNumberVisitIdDisebled = false;
        },
      );
      if (this.perfectScroll) {
        this.perfectScroll.directiveRef.update();
        this.perfectScroll.directiveRef.scrollToBottom(0, 100);
      }
    }
  }

  OnChangeView(event: any) {
    this.view = event.view;
    this.viewDate = new Date(event.viewDate);
    var eventdate = new Date(event.viewDate);
    this.daysCount = event.daysCount;
    var year = eventdate.getFullYear(),
      month = eventdate.getMonth();
    var day = eventdate.getDate();
    var firstDay, lastDay;
    if (this.view == CalendarView.Month) {
      firstDay = new Date(year, month, 1);
      lastDay = new Date(year, month + 1, 0);
    } else if (this.view == CalendarView.Day) {
      firstDay = new Date(eventdate);
      lastDay = new Date(eventdate);
    } else if (this.view == CalendarView.Week) {
      firstDay = new Date(year, month, day, 0, 0, 0);
      if (this.daysCount === 0) this.daysCount = 7;
      lastDay = new Date(
        eventdate.setDate(eventdate.getDate() + (this.daysCount - 1)),
      );
    }

    var facilityId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.hospital === undefined
        ? ""
        : this.OutPatientItem.hospital;
    var clinicId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.clinicId === undefined
        ? ""
        : this.OutPatientItem.clinicId;
    var doctorId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.primaryConsultant === undefined
        ? ""
        : this.OutPatientItem.primaryConsultant;
    var departmentId =
      this.OutPatientItem === undefined ||
        this.OutPatientItem.departmentId === undefined
        ? ""
        : this.OutPatientItem.departmentId;
    if (!doctorId && doctorId != "") {
      this.calendarComponent.refreshView();
      this.calendarComponent.clearEvent();
      return;
    }
    this.appointmentDetailService
      .getAppointmentList(
        firstDay,
        lastDay,
        "",
        facilityId,
        clinicId,
        doctorId,
        "",
        departmentId,
      )
      .then((response: any) => {
        var list: AppointmentdetailModel[];
        list = response;
        if (list.length === 0) {
          this.calendarComponent.refreshView();
          this.calendarComponent.clearEvent();
          return;
        }

        var appointmentPatientList = list.filter(
          (item, i, arr) =>
            arr.findIndex((t) => t.patientId === item.patientId) === i,
        );
        var patientids = appointmentPatientList.map((k) => k.patientId);

        this.BindPatientMasterData(patientids, facilityId).then(() => {
          if (this.calendarComponent) {
            this.calendarComponent.refreshView();
            this.calendarComponent.clearEvent();
          }
          list.forEach((element) => {
            const patientName = this.patientList.find(
              (x) => x.id === element.patientId,
            );
            if (this.serviceList) {
              const service = this.serviceList.find(
                (x) => x.id === element.serviceId,
              );
              const doctor = this.ConsultantData.find(
                (x) => x.id === element.doctorId,
              );

              var titleString = "";
              if (patientName) {
                var patient_displayName = patientName.displayName;
                var service_displayName = service ? service.displayName : "";
                var doctor_displyaName = doctor ? doctor.name : "";
                titleString =
                  "" +
                  patient_displayName +
                  " - " +
                  service_displayName +
                  ", " +
                  doctor_displyaName;
              }
            }
            if (this.calendarComponent) {
              this.calendarComponent.addEvent(
                element.id,
                element.appointmentDate,
                element.startTime,
                element.endTime,
                titleString,
                element.appointmentStatus,
              );
            }
          });
          if (this.calendarComponent) {
            this.calendarComponent.refreshView();
          }
        });
      });
  }

  async addAppointmentData(
    event: any,
    actionType?: string,
    pateintId?: string,
    doctorId?: string,
    departmentId: string = "",
    facilityid: string = "",
    clinicId: string = "",
  ) {
    this.isAppointmentDateDisabled = false;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = false;
    this.flag = 1;
    this.step = 0;
    this.item.appointmentDate = this.datepipe.transform(
      event,
      this.commonMethod.inputMomentDateFormat,
    );
    var eventDate = new Date(event);
    var getHours = event.getHours();
    var getMinutes = event.getMinutes();
    if (getHours < 10) {
      getHours = "0" + getHours;
    }
    this.item.startTime =
      getHours + ":" + (getMinutes < 10 ? "0" + getMinutes : getMinutes);
    let startTime;
    if (
      this.appointmentConcept &&
      this.appointmentConcept.toLowerCase() == "slot"
    ) {
      startTime = this.item.startTime;
      this.item.startTime = null;
    }

    var addMinutes = Number(this.diffTime);
    if (Number(this.diffTime) == 60) {
      var addHours = Number(this.diffTime) / 60;
      eventDate.setHours(getHours + addHours);
    } else {
      eventDate.setMinutes(getMinutes + Number(this.diffTime));
    }
    this.item.endTime =
      eventDate.getHours() +
      ":" +
      (eventDate.getMinutes() < 10
        ? "0" + eventDate.getMinutes()
        : eventDate.getMinutes());
    this.item.appointmentRecursive.startTime = this.item.startTime;
    if (
      this.appointmentConcept &&
      this.appointmentConcept.toLowerCase() == "slot"
    ) {
      this.item.appointmentRecursive.startTime = startTime;
    }
    this.item.appointmentRecursive.endTime = this.item.endTime;

    // Apply context filters before header/datasource logic (was previously after setDisplayNameHeader).
    if (facilityid) {
      this.item.facilityId = facilityid;
    }
    if (departmentId) {
      this.item.departmentId = departmentId;
    }
    if (clinicId) {
      this.item.clinicId = clinicId;
    }
    if (doctorId) {
      this.item.doctorId = doctorId;
    }

    this.setDisplayNameHeader();
    // this.item.departmentId = departmentId;

    if (
      actionType &&
      pateintId &&
      actionType.toLowerCase() == "consultationdashboard"
    ) {
      await this.getPateint(pateintId);
      this.LoadPreviousAppointmentList(pateintId, "getLastRecord");
    }
    if (facilityid) {
      this.item.facilityId = facilityid;
    }
    if (
      this.item.serviceId == "" ||
      this.item.serviceId == "0ade0c5b-9851-4418-8e53-75c580fb44f4"
    ) {
      this.setServiceData(this.item.facilityId, "add");
    } else if (facilityid != "") {
      this.setServiceData(facilityid, "getLastRecord");
    } else {
      this.setServiceData(this.item.facilityId, "getLastRecord");
    }
    if (doctorId) {
      this.item.doctorId = doctorId;
      this.item.clinicId = clinicId;
    }
    this.syncAppointmentDetailFormFromItem();
    this.appointmentModalpopup();
  }

  IsValidDateSave(inputDate, fcName, fgname) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (inputDate.toString() !== "Invalid date") {
          if (dateobj.isValid() === false) {
            const fg = this.formGroup.get(fgname) as FormGroup;
            fg.controls[fcName].setErrors({ incorrect: true });
          } else {
            const fg = this.formGroup.get(fgname) as FormGroup;
            fg.controls[fcName].setErrors(null);
          }
        } else {
          const fg = this.formGroup.get(fgname) as FormGroup;
          fg.controls[fcName].setErrors({ incorrect: true });
        }
      } else {
      }
    } catch {
      const fg = this.formGroup.get(fgname) as FormGroup;
      fg.controls[fcName].setErrors({ incorrect: true });
    }
  }

  fromGroupModal() {
    this.formGroup.markAsDirty();
    this.formGroup.markAsUntouched();
  }

  setDefaultGUIDforSave() {
    if (this.item.referralDetailsModel) {
      if (this.item.referralDetailsModel.countryId === "") {
        this.item.referralDetailsModel.countryId =
          "00000000-0000-0000-0000-000000000000";
      }
      if (this.item.referralDetailsModel.stateId === "") {
        this.item.referralDetailsModel.stateId =
          "00000000-0000-0000-0000-000000000000";
      }
      if (this.item.referralDetailsModel.cityId === "") {
        this.item.referralDetailsModel.cityId =
          "00000000-0000-0000-0000-000000000000";
      }
      if (this.item.referralDetailsModel.referredByName === "") {
        this.item.referralDetailsModel.referredByName =
          "00000000-0000-0000-0000-000000000000";
      }
    }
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
      this.formGroup.markAllAsTouched();
      this.submitted = true;

      this.IsValidDateSave(
        this.item.appointmentDate,
        "appointmentDate",
        "appointmentDetail",
      );
      if (
        this.item.isReferralPatient == false ||
        this.item.isReferralPatient == undefined
      ) {
        if (this.item.referralDetailsModel) {
          this.item.referralDetailsModel.referredByName = "";
          this.item.referralDetailsModel.address = "";
          this.item.referralDetailsModel.cityId = "";
          this.item.referralDetailsModel.stateId = "";
          this.item.referralDetailsModel.countryId = "";
          this.item.referralDetailsModel.phoneNumber = "";
          this.item.referralDetailsModel.email = "";
          this.item.referralDetailsModel.referralReasonRemarks = "";
          this.setDefaultGUIDforSave();
        }
        this.formGroup.removeControl("referralDetail");
      } else {
        this.formGroup.addControl(
          "referralDetail",
          this.ReferralDetailformGroup,
        );
      }

      // if(this.item.patienteligibilitydetailModel.eligibilityType == 1) {
      //   this.formGroup.removeControl("patientEligibilityDetail");
      // } else {
      //   this.formGroup.addControl("patientEligibilityDetail", this.PatientEligibilityDetailformGroup);
      // }

      if (
        this.item.appointmentStatus.toLowerCase() ===
        "CANCELLED".toLowerCase() &&
        (this.item.otherDetailsModel.cancellationReasons == "" ||
          this.item.otherDetailsModel.cancellationReasons == null)
      ) {
        this.PatientOtherDetailformGroup.controls[
          "CancellationReasons"
        ].setValidators([Validators.required]);
        this.step = 4;
      } else {
        this.PatientOtherDetailformGroup.controls[
          "CancellationReasons"
        ].setValidators(null);
      }

      this.PatientOtherDetailformGroup.controls[
        "CancellationReasons"
      ].updateValueAndValidity();
      this.formGroup.updateValueAndValidity();

      if (this.formGroup.invalid) {
        buttonElement.removeAttribute("disabled");
        if (this.formGroup.controls["appointmentDetail"].invalid == true) {
          this.step = 0;
          this.formGroup.controls["appointmentDetail"].markAllAsTouched();
          this.formGroup.controls["appointmentDetail"].updateValueAndValidity();
          this.formGroup.updateValueAndValidity();
        } else if (
          this.item.patienteligibilitydetailModel.eligibilityType == 2 &&
          this.formGroup.controls["patientEligibilityDetail"].invalid == true
        ) {
          this.step = 1;
        } else if (
          this.item.isPatientServiceCheck == true &&
          this.formGroup.controls["referralDetail"].invalid == true
        ) {
          this.step = 2;
        }
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      // Check if required fields are present
      if (!this.item.facilityId || !this.item.departmentId || !this.item.clinicId || !this.item.doctorId) {
        if (!this.item.facilityId)
          this.formValidationService.showFailerToast("Please select Facility");
        else if (!this.item.departmentId)
          this.formValidationService.showFailerToast("Please select Department");
        else if (!this.item.clinicId)
          this.formValidationService.showFailerToast("Please select Clinic");
        else if (!this.item.doctorId)
          this.formValidationService.showFailerToast("Please select Doctor");
        return;
      }

      if (
        this.item.appointmentRecursive.repeatOnDay != undefined &&
        this.item.appointmentRecursive.repeatOnDay.length > 0
      ) {
        this.item.appointmentRecursive.repeatOnDay = JSON.stringify(
          this.item.appointmentRecursive.repeatOnDay,
        );
      } else {
        this.item.appointmentRecursive.repeatOnDay = "";
      }
      this.item.status = "ACTIVE";
      if (this.item.lastName)
        this.item.name = this.item.firstName + " " + this.item.lastName;
      else this.item.name = this.item.firstName;

      if (
        (this.item.id == null || this.item.id == undefined) &&
        !this.IsEditMode
      ) {
        if (
          this.item.patientId == null ||
          this.item.patientId == undefined ||
          this.item.patientId == "00000000-0000-0000-0000-000000000000"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.MsgForSelectPatient"),
          );
          buttonElement.removeAttribute("disabled");
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }

        this.appointmentDetailService.create(this.item).then(
          (data) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            this.fromGroupModal();
            this.OnChangeView({
              view: this.view,
              viewDate: this.viewDate,
              daysCount: this.daysCount,
            });
            this.modalService.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        if (this.appointmentId && this.IsEditMode && this.appointmentId != "") {
          this.item.id = this.appointmentId;
        }
        this.appointmentDetailService.update(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            this.fromGroupModal();
            this.OnChangeView({
              view: this.view,
              viewDate: this.viewDate,
              daysCount: this.daysCount,
            });
            this.modalService.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }

  selectdoctorIds(event) {
    if (event?.id)
      this.item.doctorId = event?.id;
    else
      this.item.doctorId = event;
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.onCancelClick.emit("Close");
  }
}
