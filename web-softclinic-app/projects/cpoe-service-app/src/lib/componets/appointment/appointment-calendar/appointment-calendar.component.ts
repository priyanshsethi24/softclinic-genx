import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ViewChild,
  TemplateRef,
  Input,
  AfterViewInit,
  EventEmitter,
  Output,
  HostListener,
} from "@angular/core";
import { DatePipe, Time } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
import {
  NgbModal,
  NgbTypeahead,
  ModalDismissReasons,
  NgbModalRef,
  NgbModalOptions,
} from "@ng-bootstrap/ng-bootstrap";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  timeout,
} from "rxjs/operators";
import { CalendarEvent, CalendarView } from "angular-calendar";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { PerfectScrollbarComponent } from "ngx-perfect-scrollbar";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  CommonMethod,
  ResourceTranslationService,
  MatSelectComponent,
  RegexModel,
  Filter,
  InlineEditableTableComponent,
} from "pck-general-components";
import { CalendarViewComponent } from "pck-calendarview-app";
import { PreviousAppointmentsComponent } from "../../appointment/previous-appointments/previous-appointments.component";
import { OtherDetailsModel } from "../../../models/other-details-model";
import { PackageDetailsModel } from "../../../models/package-details-model";
import { ReferralDetailsModel } from "../../../models/referral-details-model";
import {
  AppointmentdetailModel,
  AppointmentRCDetails,
  AppointmentRecursive,
} from "../../../models/appointmentdetail-model";
import { PreviousAppointmentsModel } from "../../../models/previous-appointments-model";
import { AppointmentOutPatientModel } from "../../../models/appointment-out-patient-model";
import { PatienteligibilitydetailModel } from "../../../models/patienteligibilitydetail-model";
import { AppointmentDetailService } from "../../../services/appointment-detail-service";
import { SharedService } from "../../../services/shared.service";
import momentImported from "moment";
import { NonAvailabilityDetailsModel } from "../../../models/non-availability-details-model";
import { AvailabilityDetailsModel } from "../../../models/availability-details-model";
import { PatienteligibilitydetailComponent } from "../patienteligibilitydetail/patienteligibilitydetail.component";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { NgxSpinnerService } from "ngx-spinner";
const moment = momentImported;

@Component({
  selector: "psa-appointment-calendar",
  templateUrl: "./appointment-calendar.component.html",
  styleUrls: ["./appointment-calendar.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentCalendarComponent implements OnInit, AfterViewInit {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("patientcontent", { static: true })
  patientcontent: TemplateRef<any>;
  @ViewChild("recurrencecontent", { static: true })
  recurrencecontent: TemplateRef<any>;
  @ViewChild("calendarcontent") calendarComponent: CalendarViewComponent;
  @ViewChild("previousAppointments", { static: true })
  previousAppointmentsComponent: PreviousAppointmentsComponent;
  @ViewChild("perfectScroll") perfectScroll: PerfectScrollbarComponent;
  @ViewChild("hospital") HospitalListComponent: MatSelectComponent;
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("modalContentfilemanager", { static: true })
  modalContentfilemanager: TemplateRef<any>;
  @ViewChild("patientEligibility")
  PatienteligibilitydetailComponent: PatienteligibilitydetailComponent;
  @Input() OutPatientItem: AppointmentOutPatientModel;
  @Input() callBackRequired: boolean;
  @Input() calendarVisibility: boolean = true;
  @Input() widgets: any;
  @Input() isDoctorDashboard: boolean = false;
  @Input() isAppointmentList: boolean = false;
  @Output() OutPatientChange = new EventEmitter<{
    IsEditMode: boolean;
    IsCancelMode: boolean;
  }>();
  @Output() childComponentRefresh = new EventEmitter<any>();

  modalReference: NgbModalRef;
  ptrn: RegexModel = new RegexModel();
  @Input() isFollowup: boolean;
  HospitalData: CommonDropdownModel[] = [];
  PrefixData: CommonDropdownModel[] = [];
  ClinicData: CommonDropdownModel[] = []; //For location into ftech data clinic only
  departmentData: CommonDropdownModel[] = [];
  getServiceData: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  hospitalData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = []; //For location into ftech data clinic only
  clinicDataDisplay: any = []; //For drop down clinic
  selectionTypeData: CommonDropdownModel[] = [];
  primaryConsultantData: CommonDropdownModel[] = [];
  genderData: CommonDropdownModel[] = [];
  ConsultantData: any;
  clinicTwoData: any = []; //For Display in use header of modal
  patientList: any = [];
  serviceList: any = [];
  serviceData: any;
  referredByData: any;

  initialLoad: boolean = true;

  RCNonAvilableData: NonAvailabilityDetailsModel[] = [];
  RCAvilableData: AvailabilityDetailsModel;

  item: AppointmentdetailModel = new AppointmentdetailModel();
  @Input() textString: string;
  @Input() searchModal: any;
  formGroup: FormGroup;
  filter = new Filter();
  isAppointmentDateDisabled: boolean = false;
  recursiveformGroup = new FormGroup({
    startTime: new FormControl("", Validators.required),
    endTime: new FormControl("", Validators.required),
    recurrenceType: new FormControl("", Validators.required),
    repeatEvery: new FormControl("", Validators.required),
    repeatOnDay: new FormControl("", Validators.required),
    startDate: new FormControl("", Validators.required),
    occurrence: new FormControl("", Validators.required),
    endDate: new FormControl("", Validators.required),
  });
  appointmentDetailformGroup: FormGroup;
  PatientEligibilityDetailformGroup: FormGroup;
  PatientOtherDetailformGroup: FormGroup;
  ReferralDetailformGroup: FormGroup;
  submitted = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  closeResult: string;
  hospitalName: string;
  doctorName: string;
  clinicName: string;
  departmentName: string;
  cancelResonRequired: boolean = false;
  step = 0;
  visitNumberVisitIdDisebled: boolean = false;
  modalData: { action: string; event: CalendarEvent };

  disbaled: boolean = false;
  refresh: Subject<any> = new Subject();
  events: CalendarEvent[] = new Array<CalendarEvent>();
  activeDayIsOpen: boolean = true;
  isVisibilitySelectPatient: boolean = false;
  hideVisibilityAddPatient: boolean = true;
  flag: number = 1;
  showAll = false;
  WeekDays: any = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  dropdownSettings: IDropdownSettings = {};
  diffTime: number = 15;
  text: string = "Appointment";
  view: string = "week";
  viewDate: Date = new Date();
  daysCount: number = 3;
  IsEditMode: boolean = false;
  IsCancelMode: boolean = false;
  appointmentDetailLable: string;
  patienteligibilityDetailLable: string;
  referraldetail: string;
  previousAppointmen: string;
  otherdetail: string;
  appointmentId: string = "";
  billdata: any;
  actionName: string = "";
  statusChange: string = "";
  recurrenceTitle: string;
  billingstatus: string;
  filemanagerforPatientId: string;
  PatentNameforFile: any;
  PatentCodeforFile: any;
  OrganisationData: any;
  patInsuraceData: any;
  appointmentListData: any;
  checkSattlementsPermission: boolean = false;

  // Store selected calendar slot details
  public selectedSlotDate: string;
  public selectedSlotStartTime: string;
  public selectedSlotEndTime: string = "";
  public selectedSlotDoctorId: string = "";
  public selectedSlotFacilityId: string = "";
  public selectedSlotDepartmentId: string = "";
  public selectedSlotClinicId: string = "";
  saveUnregisteredPatient: boolean;
  /** Disables Save while create/update appointment API is in flight */
  appointmentSaveInProgress = false;
  // @Output() patEligibilityData: EventEmitter<any> = new EventEmitter();
  constructor(
    private appointmentDetailService: AppointmentDetailService,
    private formValidationService: FormValidationService,
    private modal: NgbModal,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public sanitizer: DomSanitizer,
    public datepipe: DatePipe,
    private sharedservice: SharedService,
    private commonMethod: CommonMethod,
    private router: Router,
    private spinner: NgxSpinnerService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) { }

  private setAppointmentSaveInProgress(inProgress: boolean): void {
    this.appointmentSaveInProgress = inProgress;
    this.cdr.markForCheck();
  }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "F") {
      event.preventDefault();
      event.stopPropagation();
      this.focusSearchBox();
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
      if (
        saveButton &&
        !(saveButton as HTMLButtonElement).disabled
      ) {
        saveButton.click();
      }
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toUpperCase() === "X"
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.modalClose("appointmentsection", "cancel");
    }
  }

  focusSearchBox() {
    setTimeout(() => {
      // Try to find search input in any open modal
      let searchInput = document.querySelector(
        ".modal.show input[type='search']",
      ) as HTMLInputElement;
      if (!searchInput) {
        searchInput = document.querySelector(
          ".modal.show input[type='text']",
        ) as HTMLInputElement;
      }
      if (!searchInput) {
        searchInput = document.querySelector(
          ".modal.show #CRNumber",
        ) as HTMLInputElement;
      }
      if (!searchInput) {
        searchInput = document.querySelector("#CRNumber") as HTMLInputElement;
      }

      if (searchInput) {
        const currentValue = searchInput.value;
        searchInput.value = "";
        searchInput.focus();
        if (currentValue) {
          searchInput.value = currentValue;
          searchInput.select();
        }
      }
    }, 200);
  }

  ngOnInit() {
    if (!this.item.appointmentDate || !this.item.startTime) {
      console.log('Initializing appointment context with current date/time');
      const now = new Date();
      try {
        this.item.appointmentDate = this.datepipe.transform(now, this.commonMethod.inputMomentDateFormat);
        this.item.startTime = this.datepipe.transform(now, 'HH:mm');
        const endTime = new Date(now.getTime() + 15 * 60000);
        this.item.endTime = this.datepipe.transform(endTime, 'HH:mm');
        if (!this.item.appointmentDate || this.item.appointmentDate.includes('null')) {
          const day = now.getDate().toString().padStart(2, '0');
          const month = (now.getMonth() + 1).toString().padStart(2, '0');
          const year = now.getFullYear();
          this.item.appointmentDate = `${day}/${month}/${year}`;
        }
      } catch (error) {
        const now = new Date();
        const day = now.getDate().toString().padStart(2, '0');
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const year = now.getFullYear();
        this.item.appointmentDate = `${day}/${month}/${year}`;
        this.item.startTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        this.item.endTime = (now.getHours()).toString().padStart(2, '0') + ':' + (now.getMinutes() + 15).toString().padStart(2, '0');
      }
    }

    if (this.callBackRequired) {
      this.view = "day"; //On Dashboard Day view open
    }
    this.bindFormGroup();
    this.PatientEligibilityDetailformGroup = this.formGroup.controls[
      "patientEligibilityDetail"
    ] as FormGroup;
    this.PatientOtherDetailformGroup = this.formGroup.controls[
      "patientOtherDetail"
    ] as FormGroup;
    this.ReferralDetailformGroup = this.formGroup.controls[
      "referralDetail"
    ] as FormGroup;
    this.appointmentDetailformGroup = this.formGroup.controls[
      "appointmentDetail"
    ] as FormGroup;
    this.modelAssign();
    this.appointmentDetailLable = this.translationService.translate(
      "Appointmentdetail.APPOINTMENTDETAIL",
    );
    this.patienteligibilityDetailLable = this.translationService.translate(
      "Appointmentdetail.PATIENTELIGIBILITYDETAIL",
    );
    this.referraldetail = this.translationService.translate(
      "Appointmentdetail.REFERRALDETAIL",
    );
    this.previousAppointmen = this.translationService.translate(
      "Appointmentdetail.PREVIOUSAPPOINTMENTS",
    );
    this.otherdetail = this.translationService.translate(
      "Appointmentdetail.OTHERDETAIL",
    );
    this.recurrenceTitle = this.translationService.translate(
      "Appointmentdetail.RecurrenceTitle",
    );

    this.appointmentDetailService
      .getAppointmentDetailsByTenantId()
      .then((response) => {
        this.appointmentListData = response;
      });

    // if(this.formGroup.controls["referralDetail"]) {
    //   this.formGroup.controls["referralDetail"].disable();
    // } else {
    //   this.formGroup.controls["referralDetail"].enable();
    // }

    this.item.userid = this.commonMethod.getTokenValue("UserId");
    if (this.item.userid) {
      this.sharedservice.getSystemSetting(this.item.userid).then((response) => {
        if (response) {
          this.item.facilityId = response.facilityId;
          this.item.departmentId = response.departmentId;
          this.item.clinicId = response.clinicId;
          if (this.item.facilityId) {
            this.getDepartment(this.item.facilityId);
          }
          if (this.item.departmentId) {
            this.displayClinic(this.item.departmentId);
            console.log("displayClinic2");
          }
        }
      });
    }

    // this.sharedservice.getFacilityList("", "").then((response: any) => {
    //   this.hospitalData = response.value;
    // });

    this.commonMethod.getFacility().then((response: any) => {
      this.hospitalData = response.value;
    });

    if (!this.isDoctorDashboard) {
      if (!this.isAppointmentList) {
        this.sharedservice
          .getClinicList("locationTypeId eq 'CLINIC' ", "")
          .then((response: any) => {
            this.clinicData = response.value;
            //this.displayClinic();
          });

        this.sharedservice.geConsultingDoctorList().then((response: any) => {
          this.primaryConsultantData = response;
        });
      }
    }

    // this.sharedservice.getDepartmentList("", "").then((response: any) => {
    //   this.departmentData = response.value;
    //   if(response.value.length == 1) {
    //     this.item.departmentId = response.value[0].id;
    //   }
    // });
    this.commonMethod.getDepartment().then((response) => {
      this.departmentData = response.value;
      if (response.value.length == 1) {
        this.item.departmentId = response.value[0].id;
      }
    });

    this.OnChangeView({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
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
        IsReferralPatient: new FormControl(null),
        PatientComplaint: new FormControl(null),
        EpisodNumber: new FormControl(null),
        ExternalPatient: new FormControl(null),
        ReferredFrom: new FormControl(""),
        ReferredByName: new FormControl(""),
        ReferralReasonRemarks: new FormControl(null),
      }),
      patientEligibilityDetail: new FormGroup({
        IsAppointmentEligibility: new FormControl(null),
        EligibilityType: new FormControl(null),
        EligibilityCode: new FormControl(null),
        EligibilityName: new FormControl("", Validators.required),
        SponsorType: new FormControl("", Validators.required),
        Active: new FormControl("", Validators.required),
      }),
      patientOtherDetail: new FormGroup({
        OtherDetails: new FormControl(null),
        CancellationReasons: new FormControl(null),
      }),
      referralDetail: new FormGroup({
        AppointmentType: new FormControl(null),
        ReferredFrom: new FormControl(null),
        ReferredByName: new FormControl("", Validators.required),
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
        // Document: new FormControl("", Validators.required)
      }),
    });
  }

  ngAfterViewInit() {
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
    };
  }

  async setAppointmentDate(
    event: any,
    actionType?: string,
    pateintId?: string,
    doctorId: string = "",
    facilityid: string = "",
    isOpenModal: boolean = true
  ) {
    if (!event) {
      return;
    }
    let selectedDate: Date;

    try {
      if (typeof event === 'string') {
        selectedDate = new Date(event);
      } else if (event instanceof Date) {
        selectedDate = event;
      } else if (moment.isMoment(event)) {
        selectedDate = event.toDate();
      } else {
        selectedDate = new Date(event);
      }
      if (isNaN(selectedDate.getTime())) {
        console.error('Invalid date parsed from event:', event);
        return;
      }

      this.viewDate = new Date(selectedDate);

    } catch (error) {
      console.error('Error parsing date from event:', event, error);
      return;

    }
    this.selectedSlotDate = this.debugAndFormatDate(selectedDate);
    if (!this.selectedSlotDate) {
      console.error('Failed to format date, using fallback');
      try {
        const momentDate = moment(selectedDate);
        if (momentDate.isValid()) {
          this.selectedSlotDate = momentDate.format('DD/MM/YYYY');
        } else {
          console.error('Moment.js also failed to parse date');
          return;
        }
      } catch (error) {
        console.error('Fallback date formatting failed:', error);
        return;
      }
    }

    var eventDate = selectedDate;
    var getHours = eventDate.getHours();
    var getMinutes = eventDate.getMinutes();
    var hoursString: string;
    if (getHours < 10) {
      hoursString = "0" + getHours;
    } else {
      hoursString = getHours.toString();
    }
    this.selectedSlotStartTime = hoursString + ":" + (getMinutes < 10 ? "0" + getMinutes : getMinutes);
    var endDate = new Date(selectedDate);
    var addMinutes = Number(this.diffTime);
    if (Number(this.diffTime) == 60) {
      var addHours = Number(this.diffTime) / 60;
      endDate.setHours(getHours + addHours);
    } else {
      endDate.setMinutes(getMinutes + Number(this.diffTime));
    }
    var endHours = endDate.getHours();
    var endMinutes = endDate.getMinutes();
    var endHoursString = endHours < 10 ? "0" + endHours : endHours.toString();
    var endMinutesString = endMinutes < 10 ? "0" + endMinutes : endMinutes.toString();
    this.selectedSlotEndTime = endHoursString + ":" + endMinutesString;
    if (this.OutPatientItem && this.OutPatientItem.primaryConsultant) {
      this.selectedSlotDoctorId = this.OutPatientItem.primaryConsultant;
      this.item.doctorId = this.OutPatientItem.primaryConsultant;
    } else if (doctorId) {
      this.selectedSlotDoctorId = doctorId;
      this.item.doctorId = doctorId;
    }
    if (this.OutPatientItem && this.OutPatientItem.hospital) {
      this.selectedSlotFacilityId = this.OutPatientItem.hospital;
      this.item.facilityId = this.OutPatientItem.hospital;
    } else if (facilityid) {
      this.selectedSlotFacilityId = facilityid;
      this.item.facilityId = facilityid;
    }

    if (this.OutPatientItem) {
      if (this.OutPatientItem.departmentId) {
        this.selectedSlotDepartmentId = this.OutPatientItem.departmentId;
        this.item.departmentId = this.OutPatientItem.departmentId;
      }
      if (this.OutPatientItem.clinicId) {
        this.selectedSlotClinicId = this.OutPatientItem.clinicId;
        this.item.clinicId = this.OutPatientItem.clinicId;
      }
    }
    this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
    this.item.startTime = this.selectedSlotStartTime;
    this.item.endTime = this.selectedSlotEndTime;
    this.applySelectedSlotDetails();
    setTimeout(() => {
      this.updateFormWithSelectedSlotDetails();
    }, 100);
    this.OnChangeView({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });

    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = false;
    this.flag = 1;
    this.step = 0;
    if (this.calendarVisibility) {
      this.setDisplayNameHeader();
    } else {
      if (this.searchModal != null || this.searchModal != undefined) {
        this.displayClinic(this.searchModal.departmentId);
      } else {
        this.displayClinic(this.item.departmentId);
      }
    }
    if (
      actionType &&
      pateintId &&
      actionType.toLowerCase() == "consultationdashboard"
    ) {
      await this.getPateint(pateintId);
      this.LoadPreviousAppointmentList(pateintId, "getLastRecord");
      this.LoadEligibilityData(pateintId);
    }
    if (this.item.facilityId) {
      this.setServiceData(this.item.facilityId);
    }

    if (isOpenModal)
      this.appointmentModalpopup();
    else {
      this.item.serviceId = '84120117-0850-42eb-9621-0ab321f60834';
      this.createAppointment();
    }
  }

  appointmentModalpopup() {
    this.EnableDisableFormGroup();
    this.setDefaultBlank();
    this.OutPatientChange.emit({
      IsEditMode: this.IsEditMode,
      IsCancelMode: this.IsCancelMode,
    });

    if (this.hasValidSelectedSlotDetails() && !this.IsEditMode) {
      console.log('New appointment - applying selected slot details:', {
        date: this.selectedSlotDate,
        startTime: this.selectedSlotStartTime,
        endTime: this.selectedSlotEndTime
      });
      this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
      this.item.startTime = this.selectedSlotStartTime;
      this.item.endTime = this.selectedSlotEndTime;
    }
    this.applySelectedSlotDetails();
    setTimeout(() => {
      this.updateFormWithSelectedSlotDetails();
    }, 150);

    // if (this.item.serviceId == "" || this.item.serviceId == null) {
    //   this.item.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
    //   if (this.calendarVisibility)
    //     this.OutPatientItem.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
    // }
    if (this.searchModal != null || this.searchModal != undefined) {
      this.item.departmentId = this.searchModal.departmentId;
      this.item.facilityId = this.searchModal.facilityId || "";
      this.item.doctorId = this.searchModal.doctorId;
      this.item.clinicId = this.searchModal.clinicId;
    }
    if (
      !this.calendarVisibility ||
      (this.OutPatientItem &&
        this.OutPatientItem.clinicId &&
        this.OutPatientItem.departmentId &&
        this.OutPatientItem.hospital &&
        this.OutPatientItem.primaryConsultant) ||
      (this.item.clinicId &&
        this.item.departmentId &&
        this.item.facilityId &&
        this.item.doctorId) ||
      (this.item.appointmentDate && this.item.startTime)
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
        this.perfectScroll.directiveRef.update(); /*---for update scroll---*/
        this.perfectScroll.directiveRef.scrollToBottom(0, 100);
      }
    }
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

  OnModalContentClose() {
    this.modalClose("appointmentsection", "cancel");
    this.formGroup.markAsUntouched();
  }

  OnEditAppointment(eventid: string, status: string = "") {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.billingstatus = status;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.flag = 2;
    // // this.EnableDisableFormGroup();
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "edit";
    this.getAppointment(eventid, "edit");
  }

  OnselectileManager(eventid, row) {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.PatentNameforFile = row.displayName;
    this.PatentCodeforFile = row.crNumber;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    // this.flag = 5;
    // // this.EnableDisableFormGroup();
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "file";
    this.fileManagerModalpopup(eventid, "file");
  }

  OnRescheduleAppointment(eventid: string) {
    this.item.id = eventid;
    this.IsEditMode = true;
    this.appointmentId = eventid;
    this.isVisibilitySelectPatient = true;
    this.hideVisibilityAddPatient = true;
    this.flag = 4;
    this.visitNumberVisitIdDisebled = true;
    this.cancelResonRequired = false;
    this.setStep(1);
    this.step = 0;
    this.actionName = "reschedule";

    this.selectedSlotDate = "";
    this.selectedSlotStartTime = "";
    this.selectedSlotEndTime = "";
    this.selectedSlotDoctorId = "";
    this.selectedSlotFacilityId = "";
    this.selectedSlotDepartmentId = "";
    this.selectedSlotClinicId = "";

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
    ////this.EnableDisableFormGroup();
    this.setStep(4);
    this.step = 4;
    this.getAppointment(eventid, "cancel");
  }

  onSoapNotesAppointment(eventid: string) {
    this.getAppointment(eventid, "soapnotes", false);
  }

  onPatientOrder(eventid) {
    this.getAppointment(eventid, "order", false);
  }

  onBilling(eventid) {
    this.getAppointment(eventid, "billing", false);
  }

  /*only use for calendar view in bill and soap note redirection */
  onBillingClick(eventid) {
    this.commonMethod.createVisitEntry(eventid).then((visitEntryResponce) => {
      this.getAppointment(eventid, "billing", false);
    });
  }

  onSoapNotesAppointmentClick(eventid: string) {
    this.commonMethod.createVisitEntry(eventid).then((visitEntryResponce) => {
      this.getAppointment(eventid, "soapnotes", false);
    });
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
      // if(this.item.referralDetailsModel.referredByName === "" && this.item.isReferralPatient == true) {
      //   this.item.referralDetailsModel.referredByName = "00000000-0000-0000-0000-000000000000";
      // }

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

      if (this.item.appointmentRecursive) {
        this.item.appointmentRecursive.startTime = this.formatTimeForBackend(this.item.appointmentRecursive.startTime);
        this.item.appointmentRecursive.endTime = this.formatTimeForBackend(this.item.appointmentRecursive.endTime);
      }

      this.item.status = "ACTIVE";
      console.log(123);
      if (
        (this.item.id == null || this.item.id == undefined) &&
        !this.IsEditMode
      ) {
        console.log(11);
        this.appointmentDetailService.create(this.item).then(
          (data) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            this.generateQueueToken(data);
            this.fromGroupModal();
            this.OnChangeView({
              view: this.view,
              viewDate: this.viewDate,
              daysCount: this.daysCount,
            });
            this.modal.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            // (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        console.log(22);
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
            this.modal.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            // (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
      //this.calendarComponent.refreshView();
    } catch (error) {
      console.log("update");
      // (button as HTMLElement).removeAttribute('disabled');
    }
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

            setTimeout(() => {
              fg.controls["appointmentDate"].setValue(this.item.appointmentDate);
              fg.controls["appointmentTime"].setValue(this.item.startTime);
              fg.updateValueAndValidity();
            }, 50);
          } else {
            fg.controls["appointmentDate"].disable();
            fg.controls["appointmentTime"].disable();
            fg.controls["appointmentStatus"].enable();
            fg.controls["patientTracking"].enable();
            this.isAppointmentDateDisabled = true;
          }
          if (this.billingstatus != "Invoiced") {
            fg.controls["service"].enable();
            fg.controls["IsReferralPatient"].enable();
          }

          //fg.controls["appointmentStatus"].enable();
          fg.controls["PatientComplaint"].enable();
          fg.updateValueAndValidity();
        }
        this.disbaled = true;
      }

      if (this.formGroup.controls["patientEligibilityDetail"]) {
        this.formGroup.controls["patientEligibilityDetail"].disable();
        // this.PatientEligibilityDetailformGroup.disable();
      }

      if (
        this.formGroup.controls["referralDetail"] &&
        !this.item.isReferralPatient
      ) {
        //this.formGroup.controls["referralDetail"].disable();
      }

      // // else {
      // //   this.formGroup.controls["referralDetail"].enable();
      // // }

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

  checkPermission() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Setup" ||
          x.Name == "Billing Reports" ||
          x.Name == "CB",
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

    this.appointmentDetailService.getAppointment(eventid).then((response) => {
      /*  this.spinner.show('appointmentStatusSpinner'); */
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

        if (actiontype === "reschedule") {
          console.log('Reschedule - setting appointment date:', this.item.appointmentDate);
          console.log('Reschedule - setting start time:', this.item.startTime);
          console.log('Reschedule - setting end time:', this.item.endTime);

          setTimeout(() => {
            if (this.appointmentDetailformGroup) {
              this.appointmentDetailformGroup.controls['appointmentDate'].setValue(this.item.appointmentDate);
              this.appointmentDetailformGroup.controls['appointmentTime'].setValue(this.item.startTime);
              this.appointmentDetailformGroup.updateValueAndValidity();
              console.log('Reschedule - form updated with existing data');
            }
          }, 100);
        }

        this.setDefaultBlank();

        this.getPateint(this.item.patientId, eventid).then(() => {
          this.getDisplayName(
            this.item.facilityId,
            this.item.clinicId,
            this.item.doctorId,
            this.item.serviceId,
            this.item.departmentId,
          );
          //// this.modalReference.close();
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
          if (actiontype == "soapnotes") {
            var isSummury = false;
            var status = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
            if (!status.includes(this.item.appointmentStatus)) {
              this.item.appointmentStatus = "CONSULTATIONINPROGRESS";
              this.appointmentDetailService.update(this.item);
            }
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
          }
          if (actiontype == "Nursingsoapnotes") {
            var isSummury = false;
            var NursingWorkBench: string = "NursingWorkBench";
            var status = ["CONSULTATIONCOMPLETED", "VISITCLOSED"];
            if (!status.includes(this.item.appointmentStatus)) {
              this.item.appointmentStatus = "CONSULTATIONINPROGRESS";
              this.appointmentDetailService.update(this.item);
            }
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
              // emloyeeId == this.item.doctorId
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
                        this.item.visitType,
                      ]);
                    });
                } else {
                  this.router.navigate([
                    "/accounts/invoice/create",
                    this.item.id,
                    this.item.patientId,
                    this.item.displayCode,
                    this.item.visitNumberId,
                    this.item.visitType,
                  ]);
                }
              });
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.BillNotAllowed"),
              );
            }
            return;
          }
          if (isOpenPopup) {
            this.appointmentModalpopup();
          }
          /*   this.spinner.hide('appointmentStatusSpinner'); */
          this.modelAssign();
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

  openfunction() {
    this.modalService.open(this.patientcontent).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      },
    );
  }

  recurrenceopenfunction() {
    this.modalService.open(this.recurrencecontent).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      },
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
    /* 
    if(this.item.previousAppointmentsModel === null || this.item.previousAppointmentsModel === undefined) {
       this.item.previousAppointmentsModel = new Array<PreviousAppointmentsModel>();
     }
    */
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

  OnChangeView(event: any) {
    this.view = event.view;
    this.viewDate = new Date(event.viewDate);
    var eventdate = new Date(event.viewDate);

    if (isNaN(eventdate.getTime())) {
      console.error('Invalid date in OnChangeView:', event.viewDate);
      return;
    }

    this.daysCount = event.daysCount;
    var year = eventdate.getFullYear(),
      month = eventdate.getMonth();
    var day = eventdate.getDate();
    var firstDay, lastDay;

    if (this.view == CalendarView.Month) {
      firstDay = new Date(year, month, 1);
      lastDay = new Date(year, month + 1, 0);
      console.log("Month - " + firstDay + " - " + lastDay);
    } else if (this.view == CalendarView.Day) {
      firstDay = new Date(eventdate);
      lastDay = new Date(eventdate);
      console.log("Day - " + new Date(eventdate));
    } else if (this.view == CalendarView.Week) {
      firstDay = new Date(year, month, day, 0, 0, 0);
      if (this.daysCount === 0) this.daysCount = 7;
      lastDay = new Date(
        eventdate.setDate(eventdate.getDate() + (this.daysCount - 1)),
      );
      console.log("week -" + firstDay.toString() + " - " + lastDay.toString());
    }

    if (isNaN(firstDay.getTime()) || isNaN(lastDay.getTime())) {
      console.error('Invalid calculated dates:', { firstDay, lastDay });
      return;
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
    ////var serviceId = (this.OutPatientItem === undefined || this.OutPatientItem.serviceId === undefined ? "" : this.OutPatientItem.serviceId);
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

        facilityId =
          facilityId && facilityId != ""
            ? facilityId
            : this.item.facilityId &&
              (this.item.facilityId != null || this.item.facilityId != "")
              ? this.item.facilityId
              : "";
        this.BindPatientMasterData(patientids, facilityId).then(() => {
          if (this.initialLoad) {
            this.initialLoad = false;
            if (!this.isDoctorDashboard) {
              SwalLoaderUtility.showLoader();
            }
          }

          if (this.ConsultantData.length > 0) {
            console.log('Sample consultant data:', this.ConsultantData[0]);
          }
          if (list.length > 0) {
            console.log('Sample appointment data:', list[0]);
          }

          this.calendarComponent.refreshView();
          this.calendarComponent.clearEvent();
          list.forEach((element) => {
            const patientName = this.patientList.find(
              (x) => x.id === element.patientId,
            );

            let serviceData = null;
            if (this.serviceList && this.serviceList.length > 0) {
              serviceData = this.serviceList.find(
                (x) => x.id === element.serviceId,
              );
            }

            let titleString = "";
            if (this.ConsultantData && this.ConsultantData.length > 0) {
              const doctor = this.ConsultantData.find(
                (x) => x.id === element.doctorId,
              );

              if (patientName) {
                const patient_displayName = patientName.displayName || patientName.name || "Unknown Patient";
                const service_displayName = serviceData
                  ? (serviceData.displayName || serviceData.serviceSynonymName || serviceData.name || "")
                  : "";
                const doctor_displayName = doctor ? (doctor.displayName || doctor.name || "") : "";

                // Format: "Patient Name - Service, Doctor Name"
                titleString = patient_displayName;
                if (service_displayName) {
                  titleString += " - " + service_displayName;
                }
                if (doctor_displayName) {
                  titleString += ", " + doctor_displayName;
                }

                // Add indicator for CPOE patients
                if (patientName.isUnregistered) {
                  titleString += " (CPOE)";
                }
              } else {
                // Fallback if patient name not found - this should be less common now
                console.warn('Patient not found in loaded list:', element.patientId);
                // Try to get patient name from appointment data itself or use a more user-friendly fallback
                titleString = element.name || element.displayName || "Unknown Patient";
                if (serviceData && serviceData.displayName) {
                  titleString += " - " + serviceData.displayName;
                }
                const doctor = this.ConsultantData.find(
                  (x) => x.id === element.doctorId,
                );
                if (doctor && doctor.displayName) {
                  titleString += ", " + doctor.displayName;
                }
                // Add note that this patient data needs to be loaded
                //titleString += " (Loading...)";
              }
            } else {
              // Fallback if no consultant data
              console.warn('No consultant data loaded');
              titleString = patientName ? (patientName.displayName || patientName.name || "Unknown Patient") : "Unknown Patient";
              if (patientName && patientName.isUnregistered) {
                titleString += " (CPOE)";
              }
            }

            this.calendarComponent.addEvent(
              element.id,
              element.appointmentDate,
              element.startTime,
              element.endTime,
              titleString,
              element.appointmentStatus,
            );
          });
          this.calendarComponent.refreshView();
          if (!this.isDoctorDashboard) {
            SwalLoaderUtility.hideLoader();
          }
        });
      });
  }

  ClearEvent() {
    this.calendarComponent.refreshView();
    this.calendarComponent.clearEvent();
  }

  getTimezoneOffsetString(date: Date): string {
    const timezoneOffset = date.getTimezoneOffset();
    const hoursOffset = String(
      Math.floor(Math.abs(timezoneOffset / 60)),
    ).padStart(2, "0");
    const minutesOffset = String(Math.abs(timezoneOffset % 60)).padEnd(2, "0");
    const direction = timezoneOffset > 0 ? "-" : "+";

    return `T00:00:00${direction}${hoursOffset}:${minutesOffset}`;
  }

  private BindPatientMasterData(
    patientIds: string[],
    facilityId: any,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;

      if (!patientIds || patientIds.length === 0) {
        console.log('No patient IDs provided, resolving with empty data');
        current.patientList = [];
        current.serviceList = [];
        current.ConsultantData = [];
        resolve();
        return;
      }

      Promise.all<any>([
        this.sharedservice.getPatientListDistinct(patientIds),
        this.sharedservice.getFacilityBaseService(
          facilityId,
          "Consultations",
          "service",
        ),
        this.sharedservice.geConsultingDoctorList(),
      ]).then(function (response: any) {
        // Process patient data - try both regular and CPOE patients
        current.patientList = response[0] || [];

        // If we have missing patients, try to get them from CPOE service
        const foundPatientIds = current.patientList.map(p => p.id);
        const missingPatientIds = patientIds.filter(id => !foundPatientIds.includes(id));

        if (missingPatientIds.length > 0) {
          console.log('Some patients not found in main service, checking CPOE service:', missingPatientIds);
          // Try to get missing patients from CPOE service
          Promise.all(missingPatientIds.map(id =>
            current.sharedservice.getPatientregistrationcrnoFromCpoe(id).catch(() => null)
          )).then(cpoePatients => {
            const validCpoePatients = cpoePatients.filter(p => p && p.patregi);
            if (validCpoePatients.length > 0) {
              console.log('Found additional patients in CPOE service:', validCpoePatients.length);
              // Transform CPOE patients to match expected format
              const transformedPatients = validCpoePatients.map(p => ({
                id: p.patregi.id,
                name: p.patregi.displayName || p.patregi.firstName + ' ' + (p.patregi.lastName || ''),
                displayName: p.patregi.displayName || p.patregi.firstName + ' ' + (p.patregi.lastName || ''),
                firstName: p.patregi.firstName,
                lastName: p.patregi.lastName,
                code: p.patregi.code,
                isUnregistered: true
              }));
              current.patientList = [...current.patientList, ...transformedPatients];
            }

            console.log('Final patient list loaded:', current.patientList.length, 'patients');

            // Continue with service and consultant data processing
            current.serviceList = response[1] || [];
            if (current.serviceList && current.serviceList.length > 0) {
              current.serviceList.forEach((element) => {
                element.name = element.serviceName || element.name || "";
                element.displayName = element.serviceSynonymName || element.displayName || element.serviceName || "";
              });
            }
            console.log('Loaded service list:', current.serviceList.length, 'services');

            current.ConsultantData = response[2] || [];
            console.log('Loaded consultant data:', current.ConsultantData.length, 'consultants');

            resolve();
          }).catch(error => {
            console.error('Error loading CPOE patients:', error);
            // Continue anyway with what we have
            current.serviceList = response[1] || [];
            if (current.serviceList && current.serviceList.length > 0) {
              current.serviceList.forEach((element) => {
                element.name = element.serviceName || element.name || "";
                element.displayName = element.serviceSynonymName || element.displayName || element.serviceName || "";
              });
            }
            current.ConsultantData = response[2] || [];
            resolve();
          });
        } else {
          console.log('All patients found in main service');
          // Process service data
          current.serviceList = response[1] || [];
          if (current.serviceList && current.serviceList.length > 0) {
            current.serviceList.forEach((element) => {
              element.name = element.serviceName || element.name || "";
              element.displayName = element.serviceSynonymName || element.displayName || element.serviceName || "";
            });
          }
          console.log('Loaded service list:', current.serviceList.length, 'services');

          current.ConsultantData = response[2] || [];
          console.log('Loaded consultant data:', current.ConsultantData.length, 'consultants');

          resolve();
        }
      }).catch(function (error) {
        console.error('Error binding patient master data:', error);
        current.patientList = [];
        current.serviceList = [];
        current.ConsultantData = [];
        reject(error);
      });
    });
  }

  onItemSelect() { }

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

  nextStep() {
    this.step++;
    if (this.step === 3 && !this.item.isReferralPatient) {
      this.step++;
    }
  }

  prevStep() {
    if (!this.IsCancelMode) {
      this.step--;
      if (this.step === 3 && !this.item.isReferralPatient) {
        this.step--;
      }
    }
  }

  createAppointment() {
    if (this.hasValidSelectedSlotDetails()) {
      console.log('Creating appointment with selected slot details:', {
        date: this.selectedSlotDate,
        startTime: this.selectedSlotStartTime,
        endTime: this.selectedSlotEndTime
      });
      this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
      this.item.startTime = this.selectedSlotStartTime;
      this.item.endTime = this.selectedSlotEndTime;
      this.applySelectedSlotDetails();
    }

    if (this.item.appointmentRecursive) {
      this.item.appointmentRecursive.startTime = this.formatTimeForBackend(this.item.appointmentRecursive.startTime);
      this.item.appointmentRecursive.endTime = this.formatTimeForBackend(this.item.appointmentRecursive.endTime);
    }

    this.appointmentDetailService.create(this.item).then(
      (data) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg"),
        );
        this.generateQueueToken(data);
        this.fromGroupModal();
        this.OnChangeView({
          view: this.view,
          viewDate: this.viewDate,
          daysCount: this.daysCount,
        });
        this.modal.dismissAll();
        this.resetupModal();
        SwalLoaderUtility.hideLoader();

        if (this.callBackRequired) {
          this.childComponentRefresh.emit(true);
        }
      },
      (rejected: RejectedResponse) => {
        if (
          rejected.errors?.length > 0 &&
          rejected.errors[0].field.toLowerCase() === "serviceid"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "AddServices.ServiceRequiredAdd",
            ),
          );
        } else {
          this.formValidationService.BindServerErrors(
            this.formGroup,
            rejected,
          );
        }
        this.setAppointmentSaveInProgress(false);
      },
    );
  }

  save(event?: Event) {
    if (this.appointmentSaveInProgress) {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      return;
    }
    this.setAppointmentSaveInProgress(true);
    try {
      if (this.hasValidSelectedSlotDetails() && !this.IsEditMode) {
        console.log('Applying selected slot details before save:', {
          date: this.selectedSlotDate,
          startTime: this.selectedSlotStartTime,
          endTime: this.selectedSlotEndTime
        });
        this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
        this.item.startTime = this.selectedSlotStartTime;
        this.item.endTime = this.selectedSlotEndTime;
        this.applySelectedSlotDetails();
        this.updateFormWithSelectedSlotDetails();
      }

      this.formGroup.markAllAsTouched();

      // if (this.appointmentDetailformGroup.controls["service"].invalid)
      // {
      //   this.formValidationService.showFailerToast(this.translationService.translate("AddServices.ServiceRequiredAdd"));
      // }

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
      // if(this.item.referralDetailsModel.referredByName === "" && this.item.isReferralPatient == true) {
      //   this.item.referralDetailsModel.referredByName = "00000000-0000-0000-0000-000000000000";
      // }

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
          this.item.isReferralPatient == true &&
          this.formGroup.controls["referralDetail"].invalid == true
        ) {
          this.step = 2;
        }
      }

      if (
        this.item.appointmentRecursive.repeatOnDay != undefined &&
        this.item.appointmentRecursive.repeatOnDay.length > 0
      ) {
        // this.item.appointmentRecursive.repeatOnDay.forEach(element => {
        //   this.selected_day.push(element.item_id);
        // });
        this.item.appointmentRecursive.repeatOnDay = JSON.stringify(
          this.item.appointmentRecursive.repeatOnDay,
        );
      } else {
        this.item.appointmentRecursive.repeatOnDay = "";
      }

      if (this.item.appointmentRecursive) {
        this.item.appointmentRecursive.startTime = this.formatTimeForBackend(this.item.appointmentRecursive.startTime);
        this.item.appointmentRecursive.endTime = this.formatTimeForBackend(this.item.appointmentRecursive.endTime);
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
          this.setAppointmentSaveInProgress(false);
          return;
        }

        if (this.appointmentDetailformGroup.controls["service"].invalid) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("AddServices.ServiceRequiredAdd"),
          );
          this.setAppointmentSaveInProgress(false);
          return;
        }

        this.createAppointment();
      } else {
        if (this.appointmentId && this.IsEditMode && this.appointmentId != "") {
          this.item.id = this.appointmentId;
        }
        if (!this.item?.appointmentRecursive?.startTime || this.item?.appointmentRecursive?.startTime == '') {
          delete this.item.appointmentRecursive.startTime;
        }

        if (!this.item?.appointmentRecursive?.endTime || this.item?.appointmentRecursive?.endTime == '') {
          delete this.item.appointmentRecursive.endTime;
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
            this.modal.dismissAll();
            this.resetupModal();
            if (this.callBackRequired) {
              this.childComponentRefresh.emit(true);
            }
          },
          (rejected: RejectedResponse) => {
            this.setAppointmentSaveInProgress(false);
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
      //this.calendarComponent.refreshView();
    } catch (error) {
      this.setAppointmentSaveInProgress(false);
    }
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
        this.sharedservice.getPatientListWithUnregistered(term).pipe(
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

  f() {
    return this.formGroup.controls;
  }

  onselectpatient($event) {
    this.item.patientId = $event.item.id;
    this.item.name = $event.item.name;
    this.item.firstName = $event.item.firstName;
    this.item.lastName = $event.item.lastName;
    this.item.middleName = $event.item.middleName;
    this.item.displayName = $event.item.displayName;
    this.item.displayCode = $event.item.displayCode || $event.item.code;
    this.item.dob = $event.item.dob;
    this.item.gender = $event.item.gender;
    this.item.mobileNo = $event.item.mobileNo;
    this.item.address = $event.item.address;

    const appointmentDate = new Date(this.item.appointmentDate);
    const today = new Date();
    const isFutureDate = appointmentDate > today;

    if (isFutureDate) {
      this.checkSaveUnregisteredPatientConfiguration().then((saveUnregisteredPatient) => {
        this.saveUnregisteredPatient = saveUnregisteredPatient;
        if (saveUnregisteredPatient) {

          this.savePatientToCPOEService($event.item).then((savedPatient) => {

            this.item.patientId = savedPatient.id;
            this.item.isUnregistered = false;
            this.CallBackGetSelectPatientId(savedPatient.id);
          }).catch((error) => {
            console.error('Error saving patient to CPOE service:', error);
            this.CallBackGetSelectPatientId($event.item.id);
          });
        } else {
          console.log('Configuration does not allow saving unregistered patients');
          this.CallBackGetSelectPatientId($event.item.id);
        }
      });
    } else {
      console.log('Not a future date appointment');
      this.CallBackGetSelectPatientId($event.item.id);
    }
  }

  CallBackGetSelectPatientId(event) {
    console.log('=== CALLBACK DEBUG ===');
    console.log('CallBackGetSelectPatientId called with event:', event);
    console.log('Current item.patientId:', this.item.patientId);

    if (this.item.patientId && event) {
      const patientId = event;
      const isCPOEPatient = this.item.isUnregistered === false &&
        String(patientId).includes('CPOE-');

      if (isCPOEPatient) {
        this.loadPatientDataFromCPOE(patientId);
      } else {
        // Try patient service first, then CPOE service as fallback
        this.sharedservice.getPatientregistration(patientId).then((response) => {
          this.processPatientData(response, patientId);
        }).catch((error) => {
          console.log('Patient not found in main service, trying CPOE service:', error);
          this.loadPatientDataFromCPOE(patientId);
        });
      }
    } else {
      this.item.patientId = event;
      this.item.previousAppointmentsModel = new Array<PreviousAppointmentsModel>();
    }
    if (this.hasValidSelectedSlotDetails()) {
      this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
      this.item.startTime = this.selectedSlotStartTime;
      this.item.endTime = this.selectedSlotEndTime;

      this.applySelectedSlotDetails();
      this.updateFormWithSelectedSlotDetails();
    }

    console.log('=== END CALLBACK DEBUG ===');
  }

  private loadPatientDataFromCPOE(patientId: string) {
    this.sharedservice.getPatientregistrationcrnoFromCpoe(patientId).then((response) => {
      this.processPatientData(response, patientId);
    }).catch((error) => {
      console.error('Error loading patient from CPOE service:', error);
      // Fallback to patient service
      this.loadPatientDataFromPatientService(patientId);
    });
  }

  private loadPatientDataFromPatientService(patientId: string) {
    this.sharedservice.getPatientregistration(patientId).then((response) => {
      this.processPatientData(response, patientId);
    }).catch((error) => {
      console.error('Error loading patient from Patient service:', error);
    });
  }

  private processPatientData(response: any, patientId: string) {
    // Common patient data processing logic
    this.LoadPreviousAppointmentList(patientId);
    this.LoadEligibilityData(patientId);
    this.CheckAppointmentDetailsByPatientId(patientId);
    this.GetPatientReferralDetail(patientId);
  }

  CheckAppointmentDetailsByPatientId(patientId: any) {
    if (patientId && this.appointmentListData.length > 0 && !this.item.id) {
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

  public LoadPreviousAppointmentList(patientId: string, actionType?: string) {
    this.item.previousAppointmentsModel =
      new Array<PreviousAppointmentsModel>();
    /*--var lastDay = this.item.appointmentDate;--*/

    // Safely parse and format the appointment date
    let appointmentDate: Date;
    try {
      if (this.item.appointmentDate) {
        // Handle different date formats
        if (typeof this.item.appointmentDate === 'string') {
          // Check if it's in DD/MM/YYYY format
          if (this.item.appointmentDate.includes('/')) {
            const parts = this.item.appointmentDate.split('/');
            if (parts.length === 3) {
              // Convert DD/MM/YYYY to MM/DD/YYYY for Date constructor
              appointmentDate = new Date(`${parts[1]}/${parts[0]}/${parts[2]}`);
            } else {
              appointmentDate = new Date(this.item.appointmentDate);
            }
          } else {
            appointmentDate = new Date(this.item.appointmentDate);
          }
        } else {
          appointmentDate = new Date(this.item.appointmentDate);
        }

        // Validate the parsed date
        if (isNaN(appointmentDate.getTime())) {
          console.error('Invalid appointment date:', this.item.appointmentDate);
          appointmentDate = new Date(); // Use current date as fallback
        }
      } else {
        appointmentDate = new Date(); // Use current date if no appointment date
      }
    } catch (error) {
      console.error('Error parsing appointment date:', error);
      appointmentDate = new Date(); // Use current date as fallback
    }

    var day = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate() - 1);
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
          if (data != undefined) {
            this.item.patientId = data.patientId;
            this.item.departmentId = data.departmentId;
            // if (this.isFollowup == true &&
            //   data.serviceId != "84120117-0850-42eb-9621-0ab321f60834"
            // ) {
            //   this.item.serviceId = "84120117-0850-42eb-9621-0ab321f60834";
            // } else {
            //   this.item.serviceId = data.serviceId;
            // }

            this.item.facilityId = data.facilityId;
            this.setServiceData(this.item.facilityId, actionType);
            this.item.doctorId = data.doctorId;
            this.item.clinicId = data.clinicId;
          }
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
      })
      .catch((error) => {
        console.error('Error loading previous appointments:', error);
        this.item.previousAppointmentsModel = new Array<PreviousAppointmentsModel>();
      });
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

  public LoadEligibilityData(patientId: string) {
    this.sharedservice
      .getPatientregistration(patientId)
      .then((response: any) => {
        const pardata = response.patientInsuranceDetail.filter(
          (x) => x.status == "Active",
        );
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
        current.clinicTwoData.length == 0 ||
        !current.OrganisationData ||
        current.OrganisationData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.geConsultingDoctorList(),
          // this.sharedservice.getFacilityList("", ""),
          // this.sharedservice.getClinicList("", ""),
          // this.sharedservice.getDepartmentList("", ""),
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

  public PatientOnclick(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { },
    );
  }

  public recurrenceOnclick(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { },
    );
    let appdate = new Date(this.item.appointmentDate);
    let datetime = new Date(
      appdate.getDate(),
      appdate.getMonth(),
      appdate.getFullYear(),
      this.item.startTime.split(":")[0],
      this.item.startTime.split(":")[1],
    );
    // Set startTime as string in HH:mm format for backend compatibility
    this.item.appointmentRecursive.startTime = this.item.startTime;
    datetime.setMinutes(datetime.getMinutes() + this.diffTime);
    var getHours = "";
    if (datetime.getHours() < 10) {
      getHours = "0" + datetime.getHours();
    } else {
      getHours = datetime.getHours().toString();
    }
    this.item.endTime =
      getHours +
      ":" +
      (datetime.getMinutes() == 0 ? "00" : datetime.getMinutes()); //this.datepipe.transform(datetime, 'hh:mm');
    // Set endTime as string in HH:mm format for backend compatibility
    this.item.appointmentRecursive.endTime = this.item.endTime;
    this.item.appointmentRecursive.recurrencestartdate = new Date(
      this.item.appointmentDate,
    );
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
      // Only clear selected slot details if user explicitly cancels
      if (action === "cancel") {
        this.clearSelectedSlotDetails();
      }
      this.setAppointmentSaveInProgress(false);
      this.onCancel();
    }
  }

  resetupModal() {
    // Store selected slot details before clearing - but only for new appointments
    const preservedSlotDate = this.selectedSlotDate;
    const preservedSlotStartTime = this.selectedSlotStartTime;
    const preservedSlotEndTime = this.selectedSlotEndTime;
    const preservedSlotDoctorId = this.selectedSlotDoctorId;
    const preservedSlotFacilityId = this.selectedSlotFacilityId;
    const preservedSlotDepartmentId = this.selectedSlotDepartmentId;
    const preservedSlotClinicId = this.selectedSlotClinicId;

    this.item = new AppointmentdetailModel();
    this.submitted = false;
    this.setAppointmentSaveInProgress(false);
    this.IsEditMode = false;
    this.IsCancelMode = false;
    this.appointmentId = "";

    // Only preserve selected slot details for new appointments from calendar
    // Clear them for edit/cancel operations
    if (this.actionName === "edit" || this.actionName === "cancel" || this.actionName === "reschedule") {
      this.selectedSlotDate = "";
      this.selectedSlotStartTime = "";
      this.selectedSlotEndTime = "";
      this.selectedSlotDoctorId = "";
      this.selectedSlotFacilityId = "";
      this.selectedSlotDepartmentId = "";
      this.selectedSlotClinicId = "";
      console.log('Cleared selected slot details for', this.actionName, 'operation');
    } else if (preservedSlotDate && preservedSlotStartTime) {
      // Preserve selected slot details for new appointments
      this.selectedSlotDate = preservedSlotDate;
      this.selectedSlotStartTime = preservedSlotStartTime;
      this.selectedSlotEndTime = preservedSlotEndTime;
      this.selectedSlotDoctorId = preservedSlotDoctorId;
      this.selectedSlotFacilityId = preservedSlotFacilityId;
      this.selectedSlotDepartmentId = preservedSlotDepartmentId;
      this.selectedSlotClinicId = preservedSlotClinicId;
      console.log('Preserved selected slot details for new appointment:', {
        date: this.selectedSlotDate,
        startTime: this.selectedSlotStartTime,
        endTime: this.selectedSlotEndTime
      });
    }

    // Reset action name
    this.actionName = "";

    /*--this.calendarComponent.setDoctorName("");--*/
    this.modelAssign();
  }

  get recursiveFGControl() {
    return this.recursiveformGroup.controls;
  }

  public OnSelectionChangeData() {
    this.getRCdetails().then(() => {
      this.OnChangeView({
        view: this.view,
        viewDate: this.viewDate,
        daysCount: this.daysCount,
      });
    });
    this.setDisplayNameHeader();
  }

  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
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

  IsValidDateSave(inputDate, fcName, fgname) {
    try {
      if (inputDate) {
        // Convert DD/MM/YYYY to backend format before validation
        let dateToValidate = inputDate;
        if (typeof inputDate === 'string' && inputDate.includes('/')) {
          const parts = inputDate.split('/');
          if (parts.length === 3 && parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            // Convert DD/MM/YYYY to MM/DD/YYYY for moment validation
            dateToValidate = `${parts[1]}/${parts[0]}/${parts[2]}`;
          }
        }

        var dateobj = moment(dateToValidate);
        if (dateToValidate.toString() !== "Invalid date") {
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

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  AppoinmentStatusEvent(event) {
    if (event.toLowerCase().toString() === "cancelled") {
      this.step = 4;
      this.formGroup.get("patientOtherDetail.CancellationReasons").enable();
      //  this.cancelResonRequired = true;
    } else {
      this.step = 0;
      this.formGroup.get("patientOtherDetail.CancellationReasons").disable();
      // this.cancelResonRequired = false;
    }
    this.formGroup.updateValueAndValidity();
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  setDisplayNameHeader() {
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

  getDisplayName(facilityId, clinicId, doctorId, serviceId, departmentId) {
    this.BindMasterData().then(() => {
      if (doctorId) {
        const doc = this.ConsultantData.find((x) => x.id == doctorId);
        this.doctorName = doc?.name ?? "";
        this.item.doctorId = doctorId;
        this.calendarComponent.setDoctorName(this.doctorName);
      } else {
        this.doctorName = "";
        this.item.doctorId = "";
        this.calendarComponent.setDoctorName("");
      }

      if (facilityId) {
        this.item.facilityId = facilityId;
        const fac = this.HospitalData.find((x) => x.id == facilityId);
        this.hospitalName = fac?.displayName ?? "";
      } else {
        this.hospitalName = "";
        this.item.facilityId = "";
      }

      if (clinicId) {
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
        const clin = this.clinicTwoData.find((x) => x.clinicId == clinicId);
        this.clinicName = clin?.displayName ?? "";
      } else {
        this.clinicName = "";
        this.item.clinicId = "";
      }

      // if (serviceId) this.item.serviceId = serviceId;
      // else this.item.serviceId = "";

      if (departmentId) {
        this.item.departmentId = departmentId;
        const dep = this.departmentData.find((x) => x.id == departmentId);
        this.departmentName = dep?.displayName ?? "";
      } else {
        this.departmentName = "";
        this.item.departmentId = "";
      }

      // Load facility-scoped departments + clinics, then patch reactive controls (edit / open modal).
      if (facilityId) {
        this.getDepartment(facilityId);
      } else {
        setTimeout(() => this.patchAppointmentLocationForm(), 0);
      }
    });
  }

  /** Keeps hospital / department / clinic FormControls and gc-mat-select in sync with `item` after async loads. */
  private patchAppointmentLocationForm(): void {
    if (!this.appointmentDetailformGroup || !this.item) {
      return;
    }
    const fg = this.appointmentDetailformGroup;
    if (this.item.facilityId) {
      fg.get("hospital")?.patchValue(this.item.facilityId, { emitEvent: false });
      if (this.HospitalListComponent) {
        this.HospitalListComponent.selected = this.item.facilityId;
      }
    }
    if (this.item.departmentId) {
      fg.get("department")?.patchValue(this.item.departmentId, {
        emitEvent: false,
      });
    }
    if (this.item.clinicId) {
      fg.get("clinic")?.patchValue(this.item.clinicId, { emitEvent: false });
    }
    fg.updateValueAndValidity({ emitEvent: false });
  }

  selecthospitalData(event) {
    this.item.facilityId = event;
    this.appointmentDetailformGroup
      .get("hospital")
      ?.patchValue(event ?? "", { emitEvent: false });
    if (this.HospitalListComponent) {
      this.HospitalListComponent.selected = event;
    }
    this.setServiceData(event);
    this.getDepartment(this.item.facilityId);
  }

  selectChangeserviceId(id) {
    this.item.serviceId = id;
  }

  selectdepartment(event) {
    this.item.departmentId = event;
    this.appointmentDetailformGroup
      .get("department")
      ?.patchValue(event ?? "", { emitEvent: false });
    this.displayClinic(this.item.departmentId);
  }

  selectclinicId(event) {
    this.item.clinicId = event;
    this.appointmentDetailformGroup
      .get("clinic")
      ?.patchValue(event ?? "", { emitEvent: false });
    if (event != undefined) {
      this.sharedservice
        .getClinicId("clinicId eq(" + event + " )", "clinicId")
        .then((response: any) => {
          var id = response.value.find((x) => x?.clinicId);
          this.sharedservice.getDoctoreList(id?.clinicId).then((response) => {
            this.primaryConsultantData = response;
            if (this.searchModal != null || this.searchModal != undefined) {
              this.item.doctorId = this.searchModal.doctorId;
            } else {
              if (this.primaryConsultantData)
                if (this.primaryConsultantData.length == 1) {
                  this.item.doctorId = this.primaryConsultantData[0].id;
                }
            }
          });
        });
      // const currentDoctorId = this.item.doctorId;
      // this.sharedservice
      //   .getClinicId("clinicId eq(" + event + " )", "clinicId")
      //   .then((response: any) => {
      //     var id = response.value.find((x) => x.clinicId);
      //     this.sharedservice.getDoctoreList(id.clinicId).then((response) => {
      //       console.log('=================>>>', this.item.doctorId, response)
      //       this.primaryConsultantData = response;
      //       if (this.primaryConsultantData && this.primaryConsultantData.length > 0) {
      //         const doctorExists = this.primaryConsultantData.find(doc => doc.id === currentDoctorId);
      //         if (doctorExists) {
      //           this.item.doctorId = currentDoctorId;
      //           this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(currentDoctorId);
      //         } else if (this.primaryConsultantData.length === 1) {
      //           this.item.doctorId = this.primaryConsultantData[0].id;
      //           this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(this.primaryConsultantData[0].id);
      //         } else {
      //           this.item.doctorId = null;
      //           this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(null);
      //         }
      //       }
      //     });
      //   });
    }
  }

  selectdoctorIds(event) {
    if (this.searchModal != null || this.searchModal != undefined) {
      this.item.doctorId = this.searchModal.doctorId;
    } if (event?.id)
      this.item.doctorId = event?.id;
    else
      this.item.doctorId = event;
  }

  setServiceData(facilityid, actionType?: string) {
    this.sharedservice
      .getFacilityBaseService(facilityid, "Consultations", "service")
      .then((response: any) => {
        if (response && response.length > 0) {
          response.forEach((element) => {
            // Ensure all required fields are properly set
            element.name = element.serviceName || element.name || "";
            element.displayName = element.serviceSynonymName || element.displayName || element.serviceName || element.name || "";
            element.serviceSynonymName = element.serviceSynonymName || element.displayName || element.serviceName || "";
          });
          this.getServiceData = response;

          // Set default service if needed
          if (this.getServiceData.length == 1 && !actionType) {
            this.item.serviceId = this.getServiceData[0].id;
          } else if (this.IsEditMode == false && !actionType) {
            this.item.serviceId = "";
          }
        } else {
          this.getServiceData = [];
        }
      })
      .catch((error) => {
        console.error('Error loading service data:', error);
        this.getServiceData = [];
      });
  }

  AppoinmentDateEvent(event) {
    // Simple approach - just clear errors and update validity
    const appotmentdatils = this.formGroup.get(
      "appointmentDetail",
    ) as FormGroup;
    appotmentdatils.controls["appointmentTime"].setErrors(null);
    appotmentdatils.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  displayClinic(departmentId) {
    if (!departmentId) {
      this.item.clinicId = null;
      this.item.doctorId = null;
      this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(null);
      this.clinicDataDisplay = [];
      this.primaryConsultantData = [];
      setTimeout(() => this.patchAppointmentLocationForm(), 0);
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
        const list = this.clinicDataDisplay || [];
        const existing = this.item.clinicId
          ? list.find((c) => c.clinicId === this.item.clinicId)
          : null;

        if (existing) {
          // Keep API clinic on edit when it exists in the department list.
        } else if (list.length === 1) {
          this.item.clinicId = list[0].clinicId;
        } else if (list.length === 0) {
          this.item.clinicId = null;
        }

        if (this.item.clinicId) {
          this.selectclinicId(this.item.clinicId);
        }

        setTimeout(() => this.patchAppointmentLocationForm(), 0);
      });
  }

  // getClinicId(id) {
  //   this.sharedservice.getClinicRC("departmentId eq " + id, "id,name,displayName,departmentId,clinicId").then((response: any) => {
  //     response.value = response.value.filter((thing, i, arr) => arr.findIndex(t => t.clinicId === thing.clinicId && t.departmentId == thing.departmentId && t.name) === i);
  //     response.value.forEach(element => {
  //       if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
  //         var data = this.clinicData.find(x => x.id == element.clinicId).displayName;
  //         if(data) {
  //           element.displayName = data;
  //           element.name = data;
  //         }
  //       }
  //     });
  //     if(response.value.length == 1) {
  //       this.item.clinicId = response.value[0].id
  //     }
  //     this.clinicDataDisplay = response.value;
  //   });
  // }

  getDepartment(facilityId) {
    if (!facilityId) {
      setTimeout(() => this.patchAppointmentLocationForm(), 0);
      return;
    }
    this.commonMethod.getDepartment(facilityId).then((response: any) => {
      this.departmentData = response.value || [];
      const rows = this.departmentData;
      if (rows.length === 1) {
        this.item.departmentId = rows[0].id;
        this.displayClinic(this.item.departmentId);
        return;
      }
      const deptId = this.item.departmentId;
      if (deptId && rows.some((d: any) => d.id === deptId)) {
        this.displayClinic(deptId);
      } else {
        setTimeout(() => this.patchAppointmentLocationForm(), 0);
      }
    });
  }

  getPateint(patientId: string, appoinmentId?: any): Promise<any> {
    return new Promise((resolve) => {
      this.sharedservice.getPatientregistration(patientId).then((response) => {
        this.item.firstName = response["patregi"].firstName;
        this.item.lastName = response["patregi"].lastName;
        this.item.middleName = response["patregi"].middleName;
        this.item.displayName = response["patregi"].displayName;
        // this.item.dob = response["patregi"].dob;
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

  fromGroupModal() {
    this.formGroup.markAsDirty();
    this.formGroup.markAsUntouched();
  }

  getRCdetails(): Promise<any> {
    return new Promise((resolve) => {
      this.filter.perPage = 50;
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
      const doctorId = this.OutPatientItem?.primaryConsultant || "";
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

      this.sharedservice
        .getResourceCalenderList(
          this.filter,
          "",
          "",
          facilityId,
          departmentId,
          doctorId,
        )
        .then((response: any) => {
          this.RCNonAvilableData = [];
          if (response.body.length > 0 && doctorId) {
            var RCdeatils = response.body[0];
            RCdeatils.startDate = moment(RCdeatils.fromDate).add(
              moment.duration(RCdeatils.rcAvailabilityDetails.fromTime),
            );
            RCdeatils.endDate = moment(RCdeatils.toDate).add(
              moment.duration(RCdeatils.rcAvailabilityDetails.toTime),
            );
            this.datepipe.transform(
              new Date(RCdeatils.toDate),
              this.commonMethod.datepipeFormat,
            );
            RCdeatils.startTime = RCdeatils.rcAvailabilityDetails.fromTime;
            RCdeatils.endTime = RCdeatils.rcAvailabilityDetails.toTime;
            /*For shrot data slottype is base on from time  */
            if (RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.length) {
              RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.forEach(
                (element) => {
                  element.slotTypes.sort((a, b) => {
                    var date = new Date();
                    var keyA = moment(date).add(moment.duration(a.fromTime));
                    var keyB = moment(date).add(moment.duration(b.fromTime));
                    // Compare the 2 dates
                    if (keyA < keyB) return -1;
                    if (keyA > keyB) return 1;
                    return 0;
                  });
                },
              );
            }
            if (RCdeatils.rcNonAvailabilityDetails.length > 0) {
              this.RCNonAvilableData = RCdeatils.rcNonAvailabilityDetails;
              RCdeatils.rcNonAvailabilityDetails.forEach((elementParent) => {
                if (elementParent?.rcNonAvailabilityAvailTimings?.length > 0) {
                  elementParent.rcNonAvailabilityAvailTimings.forEach(
                    (element) => {
                      element.slotTypes.sort((a, b) => {
                        var date = new Date();
                        var keyA = moment(date).add(
                          moment.duration(a.fromTime),
                        );
                        var keyB = moment(date).add(
                          moment.duration(b.fromTime),
                        );
                        // Compare the 2 dates
                        if (keyA < keyB) return -1;
                        if (keyA > keyB) return 1;
                        return 0;
                      });
                    },
                  );
                }
              });
            }
            if (
              RCdeatils?.rcAvailabilityDetails?.rcAvailabilityTimings?.length >
              0
            ) {
              var slot =
                RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.filter(
                  (f) => f.slotTypes.length > 0,
                )[0].slotTypes;
              if (slot?.length > 0) {
                this.diffTime = slot[0].maxSlot ? slot[0].maxSlot : 15;
              }
            }
            this.calendarComponent.setRCData(RCdeatils);
          } else {
            this.calendarComponent.setRCData("");
          }
          resolve(response.body);
        });
    });
  }

  translate(text: string) {
    return this.translationService.translate(text);
  }

  radioChange(event: any) {
    this.item.appointmentRecursive.recurrenceType = event?.value;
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

  private applySelectedSlotDetails() {
    if (this.selectedSlotDate) {
      this.item.appointmentDate = this.convertDateForBackend(this.selectedSlotDate);
      console.log('Applied selected slot date:', this.selectedSlotDate, 'converted to:', this.item.appointmentDate);
    }
    if (this.selectedSlotStartTime) {
      this.item.startTime = this.selectedSlotStartTime;
      console.log('Applied selected slot start time:', this.selectedSlotStartTime);
      if (this.item.appointmentRecursive) {
        this.item.appointmentRecursive.startTime = this.selectedSlotStartTime;
      }
    }
    if (this.selectedSlotEndTime) {
      this.item.endTime = this.selectedSlotEndTime;
      console.log('Applied selected slot end time:', this.selectedSlotEndTime);
      if (this.item.appointmentRecursive) {
        this.item.appointmentRecursive.endTime = this.selectedSlotEndTime;
      }
    }
    if (this.selectedSlotDoctorId) {
      this.item.doctorId = this.selectedSlotDoctorId;
    }
    if (this.selectedSlotFacilityId) {
      this.item.facilityId = this.selectedSlotFacilityId;
    }
    if (this.selectedSlotDepartmentId) {
      this.item.departmentId = this.selectedSlotDepartmentId;
    }
    if (this.selectedSlotClinicId) {
      this.item.clinicId = this.selectedSlotClinicId;
    }

    console.log('Applied slot details - Final item values:', {
      appointmentDate: this.item.appointmentDate,
      startTime: this.item.startTime,
      endTime: this.item.endTime
    });
  }

  private updateFormWithSelectedSlotDetails() {
    if (this.appointmentDetailformGroup) {
      if (this.selectedSlotDate) {
        console.log('Updating form appointmentDate control with:', this.selectedSlotDate);
        this.appointmentDetailformGroup.controls['appointmentDate'].setValue(this.selectedSlotDate);
        this.appointmentDetailformGroup.controls['appointmentDate'].markAsDirty();
        this.appointmentDetailformGroup.controls['appointmentDate'].markAsTouched();
        console.log('Form appointmentDate control value after update:', this.appointmentDetailformGroup.controls['appointmentDate'].value);
      }
      if (this.selectedSlotStartTime) {
        console.log('Updating form appointmentTime control with:', this.selectedSlotStartTime);
        this.appointmentDetailformGroup.controls['appointmentTime'].setValue(this.selectedSlotStartTime);
        this.appointmentDetailformGroup.controls['appointmentTime'].markAsDirty();
        this.appointmentDetailformGroup.controls['appointmentTime'].markAsTouched();
        console.log('Form appointmentTime control value after update:', this.appointmentDetailformGroup.controls['appointmentTime'].value);
      }
      if (this.selectedSlotFacilityId) {
        this.appointmentDetailformGroup.controls['hospital'].setValue(this.selectedSlotFacilityId);
        this.appointmentDetailformGroup.controls['hospital'].markAsDirty();
      }
      if (this.selectedSlotDepartmentId) {
        this.appointmentDetailformGroup.controls['department'].setValue(this.selectedSlotDepartmentId);
        this.appointmentDetailformGroup.controls['department'].markAsDirty();
      }
      if (this.selectedSlotClinicId) {
        this.appointmentDetailformGroup.controls['clinic'].setValue(this.selectedSlotClinicId);
        this.appointmentDetailformGroup.controls['clinic'].markAsDirty();
      }
      if (this.selectedSlotDoctorId) {
        this.appointmentDetailformGroup.controls['primaryConsultant'].setValue(this.selectedSlotDoctorId);
        this.appointmentDetailformGroup.controls['primaryConsultant'].markAsDirty();
      }

      this.appointmentDetailformGroup.updateValueAndValidity();

      setTimeout(() => {
        this.appointmentDetailformGroup.markAsDirty();
        this.appointmentDetailformGroup.updateValueAndValidity();
      }, 50);

      console.log('All form control values after update:', {
        appointmentDate: this.appointmentDetailformGroup.controls['appointmentDate'].value,
        appointmentTime: this.appointmentDetailformGroup.controls['appointmentTime'].value,
        hospital: this.appointmentDetailformGroup.controls['hospital'].value,
        department: this.appointmentDetailformGroup.controls['department'].value,
        clinic: this.appointmentDetailformGroup.controls['clinic'].value,
        primaryConsultant: this.appointmentDetailformGroup.controls['primaryConsultant'].value
      });
    }
  }

  private clearSelectedSlotDetails() {
    console.log('Explicitly clearing selected slot details');
    this.selectedSlotDate = "";
    this.selectedSlotStartTime = "";
    this.selectedSlotEndTime = "";
    this.selectedSlotDoctorId = "";
    this.selectedSlotFacilityId = "";
    this.selectedSlotDepartmentId = "";
    this.selectedSlotClinicId = "";
  }

  private debugAndFormatDate(event: any): string {
    console.log('debugAndFormatDate input:', event, 'Type:', typeof event);
    if (!event) {
      console.log('Empty event, returning empty string');
      return '';
    }
    const methods = [
      () => {
        if (moment.isMoment(event)) {
          return event.format('DD/MM/YYYY');
        }
        return null;
      },
      () => {
        const momentDate = moment(event);
        if (momentDate.isValid()) {
          return momentDate.format('DD/MM/YYYY');
        }
        return null;
      },
      () => {
        const dateObj = new Date(event);
        if (!isNaN(dateObj.getTime())) {
          return this.datepipe.transform(dateObj, 'dd/MM/yyyy');
        }
        return null;
      },
      () => {
        if (typeof event === 'string' && event.includes('/')) {
          const parts = event.split('/');
          if (parts.length === 3 && parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            return event;
          }
        }
        return null;
      },
      () => {
        const dateObj = new Date(event);
        if (!isNaN(dateObj.getTime())) {
          const day = dateObj.getDate().toString().padStart(2, '0');
          const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
          const year = dateObj.getFullYear();
          return `${day}/${month}/${year}`;
        }
        return null;
      }
    ];

    for (let i = 0; i < methods.length; i++) {
      try {
        const result = methods[i]();
        if (result && !result.includes('Invalid') && !result.includes('NaN') && result.length >= 8) {
          console.log(`Method ${i} succeeded with result:`, result);
          return result;
        }
      } catch (error) {
        console.log(`Method ${i} failed:`, error);
      }
    }

    console.log('All methods failed, returning empty string');
    return '';
  }

  private async checkSaveUnregisteredPatientConfiguration(): Promise<boolean> {
    try {
      const response = await this.sharedservice.OutpatientConfigurationsfetchOdata(
        "facilityId eq " + this.item.facilityId + "",
        "*"
      );

      const config = response?.value?.find(x => x.facilityId === this.item.facilityId);
      return config?.saveUnregisteredPatient === true;
    } catch (error) {
      console.error('Error checking configuration:', error);
      return false;
    }
  }

  private async savePatientToCPOEService(patientData: any): Promise<any> {
    try {
      const savedPatient = await this.sharedservice.getPatientregistrationcrnoFromCpoe(patientData.code || patientData.id);

      return savedPatient;
    } catch (error) {
      console.error('Error getting patient from CPOE service, creating new:', error);

      try {
        const cpoePatientData = {
          patregi: {
            firstName: patientData.firstName,
            lastName: patientData.lastName,
            middleName: patientData.middleName || '',
            displayName: patientData.displayName,
            code: patientData.code || 'CPOE-' + Date.now(),
            dob: patientData.dob,
            gender: patientData.gender,
            status: 'ACTIVE'
          },
          patientContactDetail: {
            mobileNo: patientData.mobileNo,
            address: patientData.address
          },
          facilityId: this.item.facilityId,
          status: 'ACTIVE',
          createdDate: new Date(),
          source: 'CPOE_APPOINTMENT'
        };

        const createdPatient = await this.appointmentDetailService.createunRegisterPatient(cpoePatientData);
        return createdPatient;
      } catch (createError) {
        console.error('Error creating patient in CPOE service:', createError);
        throw createError;
      }
    }
  }

  private generateQueueToken(appointmentResponse: any): void {
    if (!appointmentResponse || !appointmentResponse.id) return;
    const accessToken = localStorage.getItem('access_token');
    const headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + accessToken };
    const departmentId =
      appointmentResponse.departmentId ||
      appointmentResponse.DepartmentId ||
      this.item.departmentId;
    const request: Record<string, string> = {
      appointmentId: appointmentResponse.id,
      patientId: appointmentResponse.patientId || this.item.patientId,
      doctorId: appointmentResponse.doctorId || this.item.doctorId,
      counterNo: ''
    };
    if (departmentId) {
      request.departmentId = departmentId;
    }
    const deptName = this.departmentName || appointmentResponse.departmentName || appointmentResponse.DepartmentName || '';
    if (deptName) {
      request.departmentName = deptName;
    }
    this.http.post('/queuemanagement/api/queue/generate-from-appointment', request, { headers })
      .subscribe(() => { }, (err) => console.error('Queue token generation failed:', err));
  }

  private hasValidSelectedSlotDetails(): boolean {
    return !!(this.selectedSlotDate && this.selectedSlotStartTime);
  }
  private safeFormatDate(dateInput: any): string {
    if (!dateInput) {
      return '';
    }

    try {
      let dateObj: Date;

      if (typeof dateInput === 'string') {
        if (dateInput.includes('/')) {
          const parts = dateInput.split('/');
          if (parts.length === 3 && parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            dateObj = new Date(`${parts[1]}/${parts[0]}/${parts[2]}`);
          } else {
            dateObj = new Date(dateInput);
          }
        } else {
          dateObj = new Date(dateInput);
        }
      } else if (dateInput instanceof Date) {
        dateObj = dateInput;
      } else if (moment.isMoment(dateInput)) {
        dateObj = dateInput.toDate();
      } else {
        dateObj = new Date(dateInput);
      }

      if (isNaN(dateObj.getTime())) {
        console.error('Invalid date parsed:', dateInput);
        return '';
      }

      return dateObj.toDateString();
    } catch (error) {
      console.error('Error formatting date:', dateInput, error);
      return '';
    }
  }
  private formatTimeForBackend(timeInput: any): string {
    if (!timeInput) {
      return '';
    }

    try {
      if (typeof timeInput === 'string' && timeInput.includes(':')) {
        const parts = timeInput.split(':');
        if (parts.length === 2) {
          const hours = parseInt(parts[0], 10).toString().padStart(2, '0');
          const minutes = parseInt(parts[1], 10).toString().padStart(2, '0');
          return `${hours}:${minutes}`;
        }
      }

      if (typeof timeInput === 'object' && timeInput.hours !== undefined && timeInput.minutes !== undefined) {
        const hours = timeInput.hours.toString().padStart(2, '0');
        const minutes = timeInput.minutes.toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      }

      console.warn('Unexpected time format:', timeInput);
      return '';
    } catch (error) {
      console.error('Error formatting time:', timeInput, error);
      return '';
    }
  }

  private convertDateForBackend(dateInput: any): string {
    if (!dateInput) {
      return '';
    }

    try {
      let dateObj: Date;

      if (typeof dateInput === 'string') {
        if (dateInput.includes('/')) {
          const parts = dateInput.split('/');
          if (parts.length === 3 && parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            dateObj = new Date(`${parts[1]}/${parts[0]}/${parts[2]}`);
          } else {
            dateObj = new Date(dateInput);
          }
        } else {
          dateObj = new Date(dateInput);
        }
      } else if (dateInput instanceof Date) {
        dateObj = dateInput;
      } else if (moment.isMoment(dateInput)) {
        dateObj = dateInput.toDate();
      } else {
        dateObj = new Date(dateInput);
      }

      if (isNaN(dateObj.getTime())) {
        console.error('Invalid date parsed:', dateInput);
        return '';
      }

      // Use local calendar date instead of UTC ISO conversion to avoid day-shift issues.
      const year = dateObj.getFullYear();
      const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
      const day = dateObj.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Error converting date for backend:', dateInput, error);
      return '';
    }
  }
}
