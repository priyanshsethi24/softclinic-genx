import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import {
  AppointmentOutPatientModel,
  SharedService,
  AppointmentdetailModel,
  AppointmentDetailService,
  SearchModel,
} from "cpoe-service-app";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  SharedService as PckSharedService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import jwt_decode from "jwt-decode";
import { Dashboard2AppoinementDetailsComponent } from "./dashboard2-appoinement-details/dashboard2-appoinement-details.component";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";
import { PatientInfo, PatientregistrationService } from "patient-service-app";
import { DashboardModel } from "../../model/dashboard-model";
import { WidgetTypes } from "../../model/widget";
import { DashboardService } from "../../services/dashboard.service";
import { RejectedResponse } from "pck-api";
import { SharedService as dashboardSharedService } from "../../services/shared.service";
import { from } from "rxjs";
import { finalize } from "rxjs/operators";

@Component({
  selector: "widget-dashboard2",
  templateUrl: "./dashboard2.component.html",
  styleUrls: ["./dashboard2.component.scss"],
})
export class Dashboard2Component implements OnInit, OnDestroy {
  listView: boolean;
  isApiInProgress: boolean = false;
  onload = true;
  apiCall: boolean = false;
  masterData: any = [];
  @Input() tableListName: string = "Dashboard2-list";
  item: AppointmentOutPatientModel = new AppointmentOutPatientModel();
  itemSearch: SearchModel = new SearchModel();
  patientInfo: PatientInfo = new PatientInfo();
  appointmentDetailsFormgroup: FormGroup;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("clinclist") public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("appointmentStatus")
  public appointmentStatusComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("dashboard2AppoinementDetailsComponent", { static: true })
  public dashboard2AppoinementDetailsComponent: Dashboard2AppoinementDetailsComponent;
  @Output() onPatientSelect = new EventEmitter<any>();

  primaryConsultantData: CommonDropdownModel[] = [];
  cliniDisplayData: CommonDropdownModel[];
  serviceData: any = [];
  dashboardAppointmentChanges: boolean = false;
  cityData: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  patientType: CommonDropdownModel[] = [];
  patientTrackingData: CommonDropdownModel[] = [];
  hospitalData: CommonDropdownModel[] = [];
  clinicData: any[] = [];
  departmentData: CommonDropdownModel[] = [];
  appointmentList: any;
  identificationData: any;
  faPlus = faPlus;
  isPagination: boolean = true;
  disbaled: boolean;
  selectedPatientId: string = "";
  selectedDoctorId: string = "";
  selectedFacilityId: string = "";
  selectedClinicId: string = "";
  selectedDepartmentId: string = "";
  selectedPatientTrackingId: string = "";
  selectedFileNo: string = "";
  selectedServiceId: string = "";
  selectedStatus: string = "";
  selectedGender: string = "";
  selectedIdentification: string = "";
  fromdate: string = "";
  selectContact: string = "";
  todate: string = "";
  patientList: any;
  billingStatusData: any;
  docId: string;
  appointStatusId: string;
  edit: string = "";
  page: DashboardModel[] = [];
  enumType = WidgetTypes;
  GetAllWidgetData: DashboardModel[] = [];
  isviewSummary: boolean = false;
  numberData: any;
  userDetails: any;
  isSlot: boolean = false;
  token = localStorage.getItem("access_token");
  decoded = jwt_decode(this.token);
  doctorData: CommonDropdownModel[] = [];
  referralsData: any;
  facilityData: any;
  colorConfiguration: any;
  formGroup = new FormGroup({
    Hospital: new FormControl(),
    Department: new FormControl(),
    Clinic: new FormControl(),
    Primary: new FormControl(),
    AppointmentStatus: new FormControl(),
    FromDate: new FormControl(),
    ToDate: new FormControl(),
  });
  modalReference: any;


  userPreferencesFacilityId: any;
  userPreferencesDepartmentId: any;
  userPreferencesClinicId: any;
  userPreferencesDoctorId: any;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    public commonmethod: CommonMethod,
    private pckSharedService: PckSharedService,
    public sharedservice: SharedService,
    private appointmentDetailService: AppointmentDetailService,
    public modalService: NgbModal,
    private datepipe: DatePipe,
    public dashboardService: DashboardService,
    public translationService: ResourceTranslationService,
    private dashboardSharedService: dashboardSharedService,
    private formValidationService: FormValidationService,
    private patientRegistrationService: PatientregistrationService,
  ) { }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.key.toUpperCase()) {
        case "S":
          event.preventDefault();
          this.searchAdmission(this.item);
          break;
        case "A":
          event.preventDefault();
          this.onAddAppointment(this.item);
          break;
      }
    }
  }

  async ngOnInit(): Promise<void> {
    this.setActioncolumn();

    // Preserve filter selections across every in-session exit from /dashboard
    // (3-dot menu → Billing / Edit / Reschedule / Consultation / File Manager /
    // Register / etc.). Cache is written in ngOnDestroy and lives on the shared
    // service for the page session; refresh resets to stored user preferences.
    const cachedFilters = this.sharedservice.dashboard2FilterCache;

    this.fromdate = cachedFilters?.fromdate ?? new Date().toDateString();
    this.todate = cachedFilters?.todate ?? new Date().toDateString();
    if (cachedFilters?.appointmentStatus !== undefined) {
      this.item.appointmentStatus = cachedFilters.appointmentStatus;
    }

    this.listView = true;
    // var token, decoded;
    // token = localStorage.getItem("access_token");
    // decoded = jwt_decode(token);
    this.item.userId = this.commonmethod.getTokenValue("UserId");

    await this.commonmethod
      .getFacilityUserRole(this.item.userId)
      .then((response: any) => {
        // this.facilityData = response;
        this.hospitalComponent.setDataSource(response);
      });

    await this.sharedservice.getReferralss("", "name,displayName,id,referredBy,location").then((response) => {
      this.referralsData = response.value;
    });

    this.pckSharedService.preferenceSubject.subscribe(async (response: any) => {
      if (response.facilityId) {
        // Priority: in-session cache → saved user preferences → "All".
        // Cached selections take precedence so returning from any 3-dot exit
        // restores the user's last filter state; on fresh load the saved
        // preference wins so doctors saved in User Preferences are honored
        // (#5418 reopen — user prefs were being ignored entirely).
        this.item.facilityId = cachedFilters?.facilityId ?? response.facilityId;
        this.formGroup.get('Hospital')?.patchValue(this.item.facilityId);
        this.item.departmentId = cachedFilters?.departmentId ?? response.departmentId;
        this.item.clinicId = cachedFilters?.clinicId ?? response.clinicId;
        this.item.primaryConsultant = cachedFilters?.primaryConsultant ?? response.doctorId ?? "";

        this.selectedDepartmentId = this.item.departmentId;
        this.selectedClinicId = this.item.clinicId;
        this.selectedDoctorId = cachedFilters?.selectedDoctorId ?? response.doctorId ?? "";

        // Also set user preferences variables
        this.userPreferencesFacilityId = response.facilityId;
        this.userPreferencesDepartmentId = response.departmentId;
        this.userPreferencesClinicId = response.clinicId;
        this.userPreferencesDoctorId = response.doctorId;
        // getDepartment() cascades Department → Clinic → Doctor with preference
        // values validated against each loaded list. Do not re-fire getClinic or
        // re-assign primaryConsultant here — those skip the "is it in the list?"
        // check and blank the dropdowns when a preference doesn't match.
        if (this.item.facilityId) {
          await this.getDepartment(this.item.facilityId);
        }
        this.formGroup.get("Primary")?.patchValue(this.item.primaryConsultant);
        this.prepareDataSource();
      } else {
        // BehaviorSubject still on its initial {} (refresh on /dashboard, or
        // user reached this route without HomePageComponent having published
        // yet). Fetch saved preferences and re-publish so the same subscriber
        // re-runs through the path-A branch above and applies the full
        // Facility → Department → Clinic → Doctor cascade with validation.
        // (#5735 — previously path-B applied only Facility, leaving the rest
        // on default values.)
        if (this.item.userId) {
          await this.sharedservice
            .getSystemSetting(this.item.userId)
            .then((response) => {
              if (response && response.facilityId) {
                this.pckSharedService.preferenceSubject.next(response);
              }
            });
        }
      }
    });
    // this.sharedservice.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
    //   this.cliniDisplayData = response.value;
    // });
    // this.sharedservice.getBussinessAcctountDetailsByTenantId(decoded.TenantId).then((res) => {
    //   if (res.appointmentConcept.toLowerCase() == 'slot') {
    //     this.isSlot = true;
    //   }
    // });

    // ----

    // this.pckSharedService.DeptListSubject.subscribe((value) => {
    //   this.departmentlistComponent?.setDataSource(value);
    // });
    // this.pckSharedService.ClinicListSubject.subscribe((value) => {
    //   this.clinclistComponent?.setDataSource(value);
    //   if(this.item.clinicId) {
    //     this.selectChangeclinicId(this.item.clinicId);
    //   }
    // });

    //-------------------
    // this.commonmethod
    //   .getFacilityUserRole(this.item.userId)
    //   .then((response: any) => {
    //     if(response.length > 1) {
    //       this.getDepartment(response[0].id);
    //     }
    //     this.hospitalComponent.setDataSource(response);
    //   });

    //-------------

    // this.sharedservice.fetch_Enum_From_CPOEService("AppointmentStatus").then((res) => {
    //   this.appointmentStatusData = res;
    //   this.appointmentStatusComponent.setDataSource(res);
    // });
    // this.itemSearch.appointmentStatus = 'BOOKED'

    this.appointmentList =
      await this.dashboardSharedService.getAppointmentDetailsByTenantId();

    // Call prepareDataSource after all API calls are complete
    this.prepareDataSource();
  }

  ngOnDestroy(): void {
    // Fires on every navigation away from /dashboard — 3-dot menu to Billing /
    // Edit / Reschedule / Consultation / File Manager / Register / etc. — so the
    // cache is populated uniformly regardless of which child page was opened.
    this.sharedservice.dashboard2FilterCache = {
      facilityId: this.item.facilityId,
      departmentId: this.item.departmentId,
      clinicId: this.item.clinicId,
      primaryConsultant: this.item.primaryConsultant,
      selectedDoctorId: this.selectedDoctorId,
      appointmentStatus: this.item.appointmentStatus,
      fromdate: this.fromdate,
      todate: this.todate,
    };
  }

  setActioncolumn() {
    this.actionColumns = [
      {
        icon: "person_add",
        title: "Common.Registerpatient",
        click: (row: any) => {
          this.registerPatient(row);
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          return !this.isPatientRegistered(row);
        },
      },
      {
        icon: "edit",
        title: "calendarview.EDITAPPOINTMENT",
        // title: this.translationService.translate("calendarview.EDITAPPOINTMENT"),
        click: (row: any) => {
          this.dashboard2AppoinementDetailsComponent.OnEditAppointment(
            row.id,
            row.billingStatus,
          );
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          if (row.appointmentStatus === "CANCELLED" || !this.isPatientRegistered(row)) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        icon: "calendar_month",
        title: (this.edit = "calendarview.RESCHEDULE"),
        // title: this.translationService.translate("calendarview.RESCHEDULE"),
        click: (row: any) => {
          this.dashboard2AppoinementDetailsComponent.OnRescheduleAppointment(
            row.id,
          );
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          return this.isPatientRegistered(row);
        },
      },
      {
        icon: "free_cancellation",
        title: "calendarview.CANCELAPPOINTMENT",
        // title: this.translationService.translate("calendarview.CANCELAPPOINTMENT"),
        click: (row: any) => {
          if (this.dashboard2AppoinementDetailsComponent)
            this.dashboard2AppoinementDetailsComponent.OnCancelAppointment(
              row.id,
            );
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          return this.isPatientRegistered(row);
        },
      },
      {
        icon: "medication",
        title: "calendarview.STARTCONSULTANTAION",
        // title: this.translationService.translate("calendarview.STARTCONSULTANTAION"),
        click: (row: any) => {
          this.commonmethod
            .externalToInternal(row.patientId)
            .then((patientResponce) => {
              this.commonmethod
                .createVisitEntry(row.id)
                .then((visitEntryResponce) => {
                  this.dashboard2AppoinementDetailsComponent.onsoapnotes(row.id);
                });
            });
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          if (
            row.appointmentStatus == "NO_SHOW" ||
            row.appointmentStatus == "CANCELLED" ||
            row.appointmentStatus == "MARKEDFORCANCELLATION" ||
            !this.isPatientRegistered(row)
          ) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        icon: "payment",
        title: (this.edit = "calendarview.BILLING"),
        // title: this.translationService.translate("calendarview.BILLING"),
        click: (row: any) => {
          this.commonmethod
            .externalToInternal(row.patientId)
            .then((patientResponce) => {
              this.commonmethod
                .createVisitEntry(row.id)
                .then((visitEntryResponce) => {
                  this.dashboard2AppoinementDetailsComponent.onBilling(row.id);
                });
            });
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          if (
            row.appointmentStatus == "NO_SHOW" ||
            row.appointmentStatus == "CANCELLED" ||
            row.appointmentStatus == "MARKEDFORCANCELLATION" ||
            row.billingStatus == "Invoiced" ||
            !this.isPatientRegistered(row)
          ) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        icon: "file_copy",
        title: "Common.filemanager",
        // title: this.translationService.translate("Common.filemanager"),
        click: (row: any) => {
          this.dashboard2AppoinementDetailsComponent.OnselectileManager(
            row.patientId,
            row,
          );
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          return this.isPatientRegistered(row);
        },
      },
      {
        icon: "print",
        title: "Common.PrintCaseSheet",
        // title: this.translationService.translate("Common.PrintCaseSheet"),
        click: (row: any) => {
          this.printCaseSheetDownload(row.id, row.name);
        },
        checkActionEnabled: true,
        enabled: (row: any) => {
          return this.isPatientRegistered(row);
        },
      },
    ];
  }

  addPatient(id?) {
    // Get patientId from route query parameters
    const patientId = this.route.snapshot.queryParams['patientId'] || id;
    if (patientId) {
      this.selectedPatientId = patientId;
      this.onAddAppointment(this.item, patientId);
    }
  }

  // ngAfterViewInit() {
  //   this.item.userId = this.commonmethod.getTokenValue("UserId");
  //   if(this.item.userId) {
  //     this.commonmethod
  //       .getFacilityUserRole(this.item.userId)
  //       .then((response) => {
  //         this.hospitalComponent.setDataSource(response);
  //       });
  //     this.pckSharedService.DeptListSubject.subscribe((value) => {
  //       this.departmentlistComponent.setDataSource(value);
  //     });
  //     this.pckSharedService.ClinicListSubject.subscribe((value) => {
  //       this.clinclistComponent.setDataSource(value);
  //       if(this.item.clinicId) {
  //         this.selectChangeclinicId(this.item.clinicId);
  //       }
  //     });
  //   }
  // }

  async getDepartment(facilityId) {
    await this.commonmethod
      .getDepartment(facilityId)
      .then(async (response: any) => {
        // Store all department data for later use
        this.departmentData = response.value;

        // Add "All" option to department list
        const allOption = { id: "All", name: "All", displayName: "All" };
        const departmentData = [allOption, ...response.value];
        this.departmentlistComponent.setDataSource(departmentData);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first department
          if (this.item.userId && this.userPreferencesDepartmentId) {
            const preferredDept = response.value.find(
              (dept) => dept.id === this.userPreferencesDepartmentId,
            );
            if (preferredDept) {
              this.item.departmentId = this.userPreferencesDepartmentId;
            } else {
              this.item.departmentId = "All"; // Default to "All" option
            }
          } else {
            this.item.departmentId = "All"; // Default to "All" option
          }
          this.selectedDepartmentId = this.item.departmentId;
          this.formGroup.get("Department")?.patchValue(this.item.departmentId);
          // Only get clinic if not "All" is selected
          if (this.item.departmentId !== "All") {
            await this.getClinic(this.item.departmentId);
          } else {
            // When "All" is selected, get doctors for all departments
            // await this.getDoctorsForAllDepartments();
          }
        }
        if (response.value.length == 0) {
          this.primaryConsultantData = null;
          this.departmentlistComponent.setDataSource([]);
          this.clinclistComponent.setDataSource([]);
          this.item.departmentId = "";
          this.item.clinicId = "";
          this.item.primaryConsultant = "";
          this.formGroup.get("Department")?.patchValue(null);
          this.formGroup.get("Clinic")?.patchValue(null);
        }
      });
  }

  async getDoctorsForAllDepartments() {
    const clinicList = this.clinclistComponent.dataSource || [];
    if (clinicList && clinicList.length > 0) {
      // Get all department IDs
      // const allDepartmentIds = clinicList.map(clinic => clinic.clinicId);
      const allClinicIds = clinicList
        .filter(clinic => clinic.clinicId && clinic.clinicId !== 'ALL')
        .map(clinic => clinic.clinicId);
      // Call the dashboard shared service with all department IDs
      await this.dashboardSharedService.getDoctorNamesByIds(allClinicIds)
        .then((response: any) => {
          this.primaryConsultantData = response || [];

          // Add "All" option at the beginning
          var alldata = { id: "", name: "All", displayName: "All" };
          this.primaryConsultantData.unshift(alldata);

          if (this.primaryConsultantData.length > 0) {
            this.item.primaryConsultant = "";
            this.selectedDoctorId = "";
          }
        })
        .catch((error) => {
          console.error('Error fetching doctors for all departments:', error);
          this.primaryConsultantData = [];
          var alldata = { id: "", name: "All", displayName: "All" };
          this.primaryConsultantData.unshift(alldata);
        });
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.todate = datevalue;
    } else {
      this.fromdate = null;
      this.todate = null;
    }
  }

  searchAdmission(event) {
    this.item.facilityId = event.facilityId;
    this.selectedDepartmentId = event.departmentId;
    this.selectedClinicId = event.clinicId;
    this.selectedDoctorId = event.primaryConsultant;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  async getClinic(departmentId) {
    await this.commonmethod
      .getClinic(departmentId)
      .then(async (response: any) => {
        response.value = await response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name,
            ) === i,
        );
        await response.value.forEach((element) => {
          if (
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            this.cliniDisplayData &&
            this.cliniDisplayData.length > 0
          ) {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId,
            )
              ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });

        // Add "All" option to clinic list
        const allOption = { clinicId: 'ALL', name: "All", displayName: "All" };
        const clinicData = [allOption, ...response.value];
        this.clinclistComponent.setDataSource(clinicData);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first clinic
          if (this.item.userId && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => (clinic.clinicId === this.userPreferencesClinicId || clinic.id === this.userPreferencesClinicId),
            );

            if (preferredClinic) {
              this.item.clinicId = preferredClinic?.clinicId;
            } else {
              this.item.clinicId = response.value[0].clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }
          this.selectedClinicId = this.item.clinicId;
          this.formGroup.get("Clinic")?.patchValue(this.item.clinicId);
          // if(this.item.clinicId) {
          //   this.selectChangeclinicId(this.item.clinicId);
          // }
        }
        // else if(this.item.clinicId) {
        //   this.selectChangeclinicId(this.item.clinicId);
        // }

        // if(this.item.clinicId) {
        //   await this.getDoctor(this.item.clinicId);
        // }

        if (this.item.clinicId) {
          await this.CommonPromiseAll(this.item.clinicId).then(() => {
            if (
              this.primaryConsultantData &&
              this.primaryConsultantData.length > 0
            ) {
              // Honor saved user preference if the doctor is in the loaded list (#5418 reopen).
              const preferredInList = this.userPreferencesDoctorId &&
                this.primaryConsultantData.some((d) => d.id === this.userPreferencesDoctorId);
              this.item.primaryConsultant = preferredInList ? this.userPreferencesDoctorId : "";
              this.selectedDoctorId = this.item.primaryConsultant;
              this.addPatient();
            }
          });
        }
      });
  }

  async getClinicByFacility() {
    await this.sharedservice
      .getClinicId("facilityId eq(" + this.item.facilityId + " )", "*").then(async (response: any) => {
        response.value = await response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name,
            ) === i,
        );
        await response.value.forEach((element) => {
          if (
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            this.cliniDisplayData &&
            this.cliniDisplayData.length > 0
          ) {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId,
            )
              ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        // Add "All" option to clinic list
        const allOption = { clinicId: 'ALL', name: "All", displayName: "All" };
        const clinicData = [allOption, ...response.value];
        this.clinclistComponent.setDataSource(clinicData);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first clinic
          if (this.item.userId && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => clinic.clinicId === this.userPreferencesClinicId,
            );

            if (preferredClinic) {
              this.item.clinicId = this.userPreferencesClinicId;
            } else {
              this.item.clinicId = response.value[0].clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }
          this.selectedClinicId = this.item.clinicId;
          this.formGroup.get("Clinic")?.patchValue(this.item.clinicId);
          // if(this.item.clinicId) {
          //   this.selectChangeclinicId(this.item.clinicId);
          // }
        }
        // else if(this.item.clinicId) {
        //   this.selectChangeclinicId(this.item.clinicId);
        // }

        // if(this.item.clinicId) {
        //   await this.getDoctor(this.item.clinicId);
        // }

        if (this.item.clinicId) {
          await this.CommonPromiseAll(this.item.clinicId).then(() => {
            if (
              this.primaryConsultantData &&
              this.primaryConsultantData.length > 0
            ) {
              // Honor saved user preference if the doctor is in the loaded list (#5418 reopen).
              const preferredInList = this.userPreferencesDoctorId &&
                this.primaryConsultantData.some((d) => d.id === this.userPreferencesDoctorId);
              this.item.primaryConsultant = preferredInList ? this.userPreferencesDoctorId : "";
              this.selectedDoctorId = this.item.primaryConsultant;
            }
          });
        }
      });
  }

  async selectChangeclinicId(id) {
    if (id != undefined) {
      this.item.clinicId = id;
      if (id === 'ALL') {
        // Handle "All" clinics selection
        this.item.primaryConsultant = "";
        this.primaryConsultantData = [];
        // Add "All" option to doctor list
        var alldata = { id: "", name: "All", displayName: "All" };
        this.primaryConsultantData.unshift(alldata);
        await this.getDoctorsForAllDepartments();
        // this.dashboardSharedService.getDoctorNamesByIds()
      } else {
        await this.sharedservice
          .getClinicId("clinicId eq(" + id + " )", "*")
          .then(async (response: any) => {
            var id = response.value.find((x) => x.clinicId);
            this.CommonPromiseAll(id.clinicId).then((response) => {
              this.item.primaryConsultant = "";
            });
          });
      }
    } else {
      this.primaryConsultantData = null;
      this.item.primaryConsultant = "";
      this.item.clinicId = "";
    }
  }

  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorList(),
      ]).then((response: any) => {
        if (response) {
          // Only doctors assigned to this clinic AND in consulting list (do not inject
          // preference-only doctors from consulting list — wrong facility would still show them).
          current.primaryConsultantData = response[0].filter((instanceB) =>
            response[1].some((instanceA) => instanceB.id === instanceA.id),
          );

          // Add "All" option at the beginning
          var alldata = { id: "", name: "All", displayName: "All" };
          current.primaryConsultantData.unshift(alldata);

          current.doctorData = response[1];
        }
        resolve();
      });
    });
  }

  async getDoctor(clinicId) {
    await this.sharedservice
      .getDoctoreList(clinicId)
      .then(async (response: any) => {
        this.primaryConsultantData = response.value;
        // var alldata = { id: "", name: "All", displayName: "All" };
        // this.primaryConsultantData.unshift(alldata);

        if (response.value.length > 0) {
          this.item.primaryConsultant = "";
        }
      });
  }

  async selectChangehospital(id, isUserPreference) {
    this.item.facilityId = id;
    this.tableComponent.refresh();
    this.item.hospital = id;
    if (isUserPreference == false) {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
    }
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.item.facilityId = "";
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
    } else {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      await this.getDepartment(id);
    }
  }

  async selectChangeDepartmentId(id) {
    this.item.departmentId = id;
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
    } else if (id == 'All') {
      // Handle "All" departments selection
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      await this.getClinicByFacility();
      // Get doctors for all departments
      // await this.getDoctorsForAllDepartments();
    } else {
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      await this.getClinic(id);
    }
  }

  selecprimaryConsultant(id) {
    this.item.primaryConsultant = id.id;
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.apiCall = false;
          from(this.ProcessDataMapping(filter))
            .pipe(finalize(() => SwalLoaderUtility.hideLoader()))
            .subscribe({
              next: (response: any) => resolve(response),
              error: (err: unknown) => reject(err),
            });
        }),
    );
    this.tableComponent.refresh();
  }

  SetValidation(event) {
    if (event.IsEditMode || event.IsCancelMode) {
      this.disbaled = true;
    } else {
      this.formGroup.markAllAsTouched();
      this.disbaled = false;
    }
    this.formGroup.updateValueAndValidity();
  }

  private BindPatientMasterData(
    patientIds: string[],
    appointmentId: string[],
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getPatientListDist(patientIds),
        this.commonmethod.getFacility(),
        this.commonmethod.getDepartment(),
        this.commonmethod.getClinic(),
        this.sharedservice.getStatetViseCityList("", ""),
        this.sharedservice.fetch_Enum_From_CPOEService("AppointmentStatus"),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.getInvoiceMastersOdata(
          "appointmentId in (" + appointmentId + ")",
          "id,name,displayName,appointmentId",
        ),
        this.appointmentDetailService.fetchOdataPatientTracking("", ""),
        this.sharedservice.getIdentificationType("", ""),
        this.sharedservice.fetctOdataServicesTenantMaster(
          "",
          "id,name,displayName,serviceId",
        ),
      ])
        .then(function (response: any) {
          current.patientList = response[0];
          current.hospitalData = response[1].value;
          current.departmentData = response[2].value;
          current.clinicData = response[3].value;
          current.cityData = response[4].value;
          current.appointmentStatusData = response[5];
          current.ganderdata = response[6];
          current.billingStatusData = response[7].value;
          current.patientTrackingData = response[8].value;
          current.identificationData = response[9].value;
          current.serviceData = response[10].value;
          resolve();
        })
        .catch((err) => reject(err));
    });
  }

  public setUserPreData() {
    if (this.item.userId) {
      this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
        if (response) {
          this.item.facilityId = response.facilityId;
          this.item.departmentId = response.departmentId;
          this.item.clinicId = response.clinicId;
          this.selectedDepartmentId = response.departmentId;
          this.selectedClinicId = response.clinicId;
          if (response.doctorId) {
            this.item.primaryConsultant = response.doctorId;
            this.selectedDoctorId = response.doctorId;
          }
        }
      });
    }
  }

  public ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      /*    if(this.isApiInProgress) {
           reject('API already in progress');
           return;
         }
         this.isApiInProgress = true; */
      const selectedId = "";
      const patientId = this.selectContact
        ? this.selectContact
        : this.selectedIdentification
          ? this.selectedIdentification
          : this.selectedPatientId
            ? this.selectedPatientId
            : this.selectedFileNo
              ? this.selectedFileNo
              : "";
      this.isPagination = true;
      filter.orderBy = "appointmentDate,startTime";
      if (this.onload == true) {
        filter.direction = "desc";
        this.onload = false;
      }
      // filter.direction = "desc";
      // if(this.selectedStatus == "") {
      //   this.selectedStatus = "BOOKED"
      // }

      this.appointmentDetailService
        .getAppointmentDetailList(
          filter,
          selectedId,
          patientId,
          this.item.facilityId,
          this.selectedClinicId == 'ALL' ? '' : this.selectedClinicId || this.item.clinicId,
          this.selectedDoctorId || this.item.primaryConsultant,
          this.selectedServiceId,
          this.selectedDepartmentId == 'All' ? '' : this.selectedDepartmentId || this.item.departmentId,
          this.selectedPatientTrackingId,
          this.selectedStatus,
          this.fromdate,
          this.todate,
        )
        .then(
          (response: any) => {
            if (this.apiCall == false) {
              this.masterData = response.body || [];
              if (this.masterData.length >= 0) {
                this.apiCall = true;
              }

              this.dashboardSharedService
                .getStatusColors(
                  "facilityId eq " + this.item.facilityId,
                  "confirmedCode,showCode,cancelledCode,bookedCode,noShowCode,startedCode,markCancellationCode,completedCode,visitClosedCode,requestedCode,isAppointmentBasedOnInsurance,insuranceDetails",
                )
                .then((colorResponse) => {
                  this.colorConfiguration = colorResponse.value;
                });

              var list: AppointmentdetailModel[];
              list = response.body || [];
              var count = response.headers.get("TotalCount");
              if (count > 10) this.isPagination = true;
              else this.isPagination = false;
              if (list.length == 0) {
                resolve(response);
                return;
              }
              const bodyRows = response.body || [];
              var appointmentId = bodyRows.map((x) => x.id);
              var appointmentPatientList = list.filter(
                (item, i, arr) =>
                  arr.findIndex((t) => t.patientId === item.patientId) === i,
              );
              var patientids = appointmentPatientList.map((k) => k.patientId);
              this.BindPatientMasterData(patientids, appointmentId).then(() => {
                response.body.forEach((element: any) => {
                  const patientName = this.patientList.find(
                    (x) => x.id === element.patientId,
                  );
                  if (patientName) {
                    const gandar = this.ganderdata.find(
                      (y) => y.id === patientName.patregi.gender,
                    );
                    if (gandar) {
                      if (gandar.id == "MALE") {
                        gandar.displayName = "M";
                      } else if (gandar.id == "FEMALE") {
                        gandar.displayName = "F";
                      } else {
                        gandar.displayName = "TG";
                      }
                      element.gender = this.commonmethod.CalculateAgeGender(
                        patientName.patregi.dob,
                        gandar.displayName,
                      );
                    }

                    element.name = patientName.displayName;

                    element.crNumber = patientName.code;
                    element.villageName =
                      patientName.patientContactDetail.village;

                    if (patientName.patientContactDetail != null) {
                      const city = this.cityData.find(
                        (x) => x.id === patientName.patientContactDetail.cityId,
                      );
                      if (city) {
                        element.cityName = city.displayName;
                      }

                      if (patientName.patientContactDetail.mobileNo) {
                        element.mobileNo =
                          patientName.patientContactDetail.mobileNo;
                      }
                    }

                    if (
                      element.referralDetailsModel?.referredByName &&
                      this.referralsData
                    ) {
                      const referralData = this.referralsData?.find(
                        (x) =>
                          x.id === element.referralDetailsModel?.referredByName,
                      );
                      if (referralData) {
                        element.referedBy = referralData.location
                          ? (referralData.displayName || referralData.name) + " -  (" + referralData.location + ")"
                          : (referralData.displayName || referralData.name);
                      }
                    } else {
                      element.referedBy = "";
                    }

                    if (
                      element?.patienteligibilitydetailModel?.eligibilityName
                    ) {
                      let insuranceName = element?.patienteligibilitydetailModel?.eligibilityName;
                      if (insuranceName) {
                        element.organisationName = insuranceName;
                      }
                    } else {
                      element.organisationName = "";
                    }

                    if (this.appointmentList && element.patientId) {
                      // 1. Filter all appointments of this patient
                      let patientAppointments = this.appointmentList.filter(
                        (x) => x.patientId === element.patientId,
                      );

                      // 2. Sort by created time (ascending → oldest first)
                      patientAppointments = patientAppointments.sort(
                        (a, b) =>
                          new Date(a.ceatedAt).getTime() -
                          new Date(b.ceatedAt).getTime(),
                      );

                      // 3. Identify the first-ever appointment
                      const firstAppointment = patientAppointments[0];

                      // 4. Set VisitType
                      if (
                        firstAppointment == undefined ||
                        element?.id === firstAppointment?.id
                      ) {
                        element.visitType2 = "NEW"; // First-ever appointment
                      } else {
                        element.visitType2 = "OLD"; // All other appointments
                      }
                    }

                    if (
                      patientName.patientFertilityInformationDetail &&
                      patientName.patientFertilityInformationDetail != null
                    ) {
                      element.fileNo =
                        patientName.patientFertilityInformationDetail.fileNo;
                    }

                    if (
                      patientName.patientPersonalIdentificationDetails.length >
                      0
                    ) {
                      const identificationNameFound =
                        this.identificationData.find(
                          (x) =>
                            x.id ===
                            patientName.patientPersonalIdentificationDetails[0]
                              .identificationTypeId,
                        );
                      if (identificationNameFound) {
                        element.patientIdentificationName =
                          identificationNameFound.displayName;
                      }
                      if (
                        patientName.patientPersonalIdentificationDetails[0]
                          .identificationNo
                      ) {
                        element.patientIdentificationNo =
                          patientName.patientPersonalIdentificationDetails[0].identificationNo;
                      }
                      element.patientIdentification =
                        element.patientIdentificationName +
                        "-" +
                        element.patientIdentificationNo;
                    }

                    const patientTYPE = this.patientType.find(
                      (x) => x.id === patientName.patienttypeId,
                    );
                    if (patientTYPE) {
                      if (
                        patientTYPE.displayName != null &&
                        patientTYPE.displayName != undefined &&
                        patientTYPE.displayName != ""
                      )
                        element.patientTypee = patientTYPE.displayName;
                      else element.patientTypee = patientTYPE.name;
                    }

                    const appointmentId = this.billingStatusData.find(
                      (x) => x.appointmentId == element.id,
                    );
                    if (appointmentId) {
                      element.billingStatus = "Invoiced";
                    } else {
                      element.billingStatus = "Pending for Invoice";
                    }
                  }

                  const patientTracking = this.patientTrackingData.find(
                    (x) => x.id == element.patientTrackingId,
                  );
                  if (patientTracking) {
                    element.patientTrackingName = patientTracking.name;
                    element.patientTrackingDisplay = this.formatPatientTrackingDisplay(element, patientTracking.name);
                  } else {
                    element.patientTrackingDisplay = "";
                  }

                  const Doctor = this.doctorData.find(
                    (x) => x.id === element.doctorId,
                  );
                  if (Doctor) {
                    if (Doctor.displayName) {
                      this.docId = element.doctorId;
                      element.doctorId = Doctor.displayName;
                    } else {
                      this.docId = element.doctorId;
                      element.doctorId = Doctor.name;
                    }
                  } else {
                    element.doctorId = "";
                  }

                  const appointmentStatus = this.appointmentStatusData.find(
                    (x) => x.id == element.appointmentStatus,
                  );
                  if (appointmentStatus) {
                    this.appointStatusId = element.appointmentStatus;
                    element.appointmentStatusDisplay =
                      appointmentStatus.displayName;
                  } else {
                    this.appointStatusId = element.appointmentStatus;
                    element.appointmentStatusDisplay = "";
                  }
                  // element.rowColor = element.appointmentStatus
                  //   .toLowerCase()
                  //   .replace(/\s/g, "");
                  if (
                    this.colorConfiguration != null ||
                    this.colorConfiguration != undefined
                  ) {
                    this.colorConfiguration.forEach((ele) => {

                      if (ele.isAppointmentBasedOnInsurance) {
                        try {
                          if (element?.patienteligibilitydetailModel?.organisationId &&
                            element?.patienteligibilitydetailModel?.organisationId != '00000000-0000-0000-0000-000000000000') {
                            let organizationId = element?.patienteligibilitydetailModel?.organisationId;
                            const insuranceDetails = JSON.parse(ele.insuranceDetails || '[]');
                            const matchedInsurance = insuranceDetails.find(ins =>
                              ins?.InsuranceId === organizationId && ins?.IsChecked === true
                            );
                            if (matchedInsurance?.ColorCode) {
                              element.colorCode = matchedInsurance.ColorCode;
                            }
                          }
                        } catch (error) {
                          console.warn('Insurance color configuration error:', error);
                        }
                      }
                      else {
                        if (element.appointmentStatus === "BOOKED") {
                          element.colorCode = ele.bookedCode;
                        }
                        if (element.appointmentStatus === "CONFIRMED") {
                          element.colorCode = ele.confirmedCode;
                        }
                        if (element.appointmentStatus === "SHOW") {
                          element.colorCode = ele.showCode;
                        }
                        if (element.appointmentStatus === "NO_SHOW") {
                          element.colorCode = ele.noShowCode;
                        }
                        if (element.appointmentStatus === "CANCELLED") {
                          element.colorCode = ele.cancelledCode;
                        }
                        if (
                          element.appointmentStatus === "MARKEDFORCANCELLATION"
                        ) {
                          element.colorCode = ele.markCancellationCode;
                        }
                        if (
                          element.appointmentStatus === "CONSULTATIONCOMPLETED"
                        ) {
                          element.colorCode = ele.completedCode;
                        }
                        if (element.appointmentStatus === "VISITCLOSED") {
                          element.colorCode = ele.visitClosedCode;
                        }
                        if (
                          element.appointmentStatus === "CONSULTATIONINPROGRESS"
                        ) {
                          element.colorCode = ele.startedCode;
                        }
                        if (element.appointmentStatus === "REQUESTED") {
                          element.colorCode = ele.requestedCode;
                        }
                      }
                    });
                  }

                  const Facility = this.hospitalData.find(
                    (x) => x.id === element.facilityId,
                  );
                  if (Facility) {
                    element.facilityId = Facility.name;
                  }
                  const Department = this.departmentData.find(
                    (x) => x.id === element.departmentId,
                  );
                  if (Department) {
                    element.departmentId = Department.name;
                  }
                  const Cilnic = this.clinicData.find(
                    (x) => x.id === element.clinicId,
                  );
                  if (Cilnic) {
                    element.clinicId = Cilnic.name;
                  }

                  const service = this.serviceData.find(
                    (x) => x.serviceId == element.serviceId,
                  );
                  if (service) {
                    element.serviceId = service.serviceId;
                    element.serviceName = service.displayName;
                  }

                  const appointmentStatusDisplay =
                    this.appointmentStatusData.find(
                      (x) => x.id == element.appointmentStatus,
                    );
                  if (appointmentStatusDisplay)
                    element.appointmentStatusDisplay =
                      appointmentStatusDisplay.displayName;

                  element.startTime = this.datepipe.transform(
                    new Date("01/01/0001 " + element.startTime),
                    this.commonmethod.timeFormat,
                  );

                  element.appointmentDate = this.datepipe.transform(
                    element.appointmentDate,
                    this.commonmethod.datepipeFormat,
                  );
                });
                resolve(response);
              })
                .catch((err) => reject(err));
            } else {
              resolve(response);
            }
          },
          (rejected: RejectedResponse) => {
            reject(rejected ?? new Error("Appointment detail request failed"));
          },
        )
        .catch((err) => reject(err));
    });
  }

  formatPatientTrackingDisplay(appointment: any, status: string): string {
    console.log("Json", appointment, status);
    if (!status) return '';
    let timeField = '';
    // Map status to corresponding time field
    switch (status) {
      case 'Arrived':
        timeField = appointment.arrivedTime;
        console.log("Time", timeField);
        break;
      case 'Billing Ready':
        timeField = appointment.billingReadyTime;
        break;
      case 'Checked Out':
        timeField = appointment.checkoutTime;
        break;
      case 'Consult In Progress ':
        timeField = appointment.consultInProgressTime;
        break;
      case 'Consult Ready':
        timeField = appointment.consultReadyTime;
        break;
      case 'Dispensary in Progress':
        timeField = appointment.dispensaryInProgressTime;
        break;
      case 'Dispensary Ready':
        timeField = appointment.dispensaryReadyTime;
        break;
      case 'Imaging in Progress':
        timeField = appointment.imagingInProgressTime;
        break;
      case 'Imaging Ready':
        timeField = appointment.imagingTime;
        break;
      case 'Lab In Progress ':
        timeField = appointment.labInProcessTime;
        break;
      case 'Lab Ready':
        timeField = appointment.labReadyTime;
        break;
      case 'Nurse Ready':
        timeField = appointment.nurseReadyTime;
        break;
      case 'Nursing In Progress':
        timeField = appointment.nursingInProgressTime;
        break;
      case 'Shots in Progress':
        timeField = appointment.shotsInProcessTime;
        break;
      case 'Shots Ready':
        timeField = appointment.shotsReadyTime;
        break;
      case 'Triage Ready':
        timeField = appointment.triageReadyTime;
        break;
      default:
        return status;
    }
    if (timeField) {
      try {
        // Handle UTC time format like "12:28:35.4263520" and convert to local time
        const timeStr = timeField.toString();
        const timeParts = timeStr.split(':');
        if (timeParts.length >= 2) {
          const today = new Date();
          today.setUTCHours(parseInt(timeParts[0], 10), parseInt(timeParts[1], 10), 0, 0);
          const hours = today.getHours().toString().padStart(2, '0');
          const minutes = today.getMinutes().toString().padStart(2, '0');
          return `${status} ${"- ("}${hours}:${minutes}${")"}`;
        }
      } catch (error) {
        console.warn('Error parsing time:', timeField, error);
      }
    }
    return status;
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedPatientId = selectedColumn.id;
      else this.selectedPatientId = "";
    }
    if (event.columnName === "facilityId") {
      if (selectedColumn) this.item.facilityId = selectedColumn.id;
      else this.item.facilityId = "";
    }
    if (event.columnName === "doctorId") {
      if (selectedColumn) this.selectedDoctorId = selectedColumn.id;
      else this.selectedDoctorId = "";
    }
    if (event.columnName === "departmentId") {
      if (selectedColumn) this.selectedDepartmentId = selectedColumn.id;
      else this.selectedDepartmentId = "";
    }
    if (event.columnName === "serviceName") {
      if (selectedColumn) this.selectedServiceId = selectedColumn.id;
      else this.selectedServiceId = "";
    }
    if (event.columnName === "clinicId") {
      if (selectedColumn) this.selectedClinicId = selectedColumn.id;
      else this.selectedClinicId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.selectContact = selectedColumn.id;
      else this.selectContact = "";
    }
    if (event.columnName === "appointmentStatusDisplay") {
      if (selectedColumn) this.selectedStatus = selectedColumn.id;
      else this.selectedStatus = "";
    }

    if (event.columnName === "ganderdata") {
      if (selectedColumn) this.selectedGender = selectedColumn.id;
      else this.selectedGender = "";
    }

    if (event.columnName === "patientIdentification") {
      if (selectedColumn) this.selectedIdentification = selectedColumn.id;
      else this.selectedIdentification = "";
    }

    if (event.columnName === "patientTrackingName") {
      if (selectedColumn) this.selectedPatientTrackingId = selectedColumn.id;
      else this.selectedPatientTrackingId = "";
    }

    if (event.columnName === "fileNo") {
      if (selectedColumn) this.selectedFileNo = selectedColumn.id;
      else this.selectedFileNo = "";
    }

    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [];
  // [
  //   {
  //     icon: "edit",
  //     title: "calendarview.EDITAPPOINTMENT",
  //     // title: this.translationService.translate("calendarview.EDITAPPOINTMENT"),
  //     click: (row: any) => {
  //       this.dashboard2AppoinementDetailsComponent.OnEditAppointment(
  //         row.id,
  //         row.billingStatus,
  //       );
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       if (row.appointmentStatus === "CANCELLED") {
  //         return false;
  //       } else {
  //         return true;
  //       }
  //     },
  //   },
  //   {
  //     icon: "calendar_month",
  //     title: (this.edit = "calendarview.RESCHEDULE"),
  //     // title: this.translationService.translate("calendarview.RESCHEDULE"),
  //     click: (row: any) => {
  //       this.dashboard2AppoinementDetailsComponent.OnRescheduleAppointment(
  //         row.id,
  //       );
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       return true;
  //     },
  //   },
  //   {
  //     icon: "free_cancellation",
  //     title: "calendarview.CANCELAPPOINTMENT",
  //     // title: this.translationService.translate("calendarview.CANCELAPPOINTMENT"),
  //     click: (row: any) => {
  //       if (this.dashboard2AppoinementDetailsComponent)
  //         this.dashboard2AppoinementDetailsComponent.OnCancelAppointment(
  //           row.id,
  //         );
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       return true;
  //     },
  //   },
  //   {
  //     icon: "medication",
  //     title: "calendarview.STARTCONSULTANTAION",
  //     // title: this.translationService.translate("calendarview.STARTCONSULTANTAION"),
  //     click: (row: any) => {
  //       this.commonmethod
  //         .externalToInternal(row.patientId)
  //         .then((patientResponce) => {
  //           this.commonmethod
  //             .createVisitEntry(row.id)
  //             .then((visitEntryResponce) => {
  //               this.dashboard2AppoinementDetailsComponent.onsoapnotes(row.id);
  //             });
  //         });
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       if (
  //         row.appointmentStatus == "NO_SHOW" ||
  //         row.appointmentStatus == "CANCELLED" ||
  //         row.appointmentStatus == "MARKEDFORCANCELLATION"
  //       ) {
  //         return false;
  //       } else {
  //         return true;
  //       }
  //     },
  //   },
  //   {
  //     icon: "payment",
  //     title: (this.edit = "calendarview.BILLING"),
  //     // title: this.translationService.translate("calendarview.BILLING"),
  //     click: (row: any) => {
  //       this.commonmethod
  //         .externalToInternal(row.patientId)
  //         .then((patientResponce) => {
  //           this.commonmethod
  //             .createVisitEntry(row.id)
  //             .then((visitEntryResponce) => {
  //               this.dashboard2AppoinementDetailsComponent.onBilling(row.id);
  //             });
  //         });
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       if (
  //         row.appointmentStatus == "NO_SHOW" ||
  //         row.appointmentStatus == "CANCELLED" ||
  //         row.appointmentStatus == "MARKEDFORCANCELLATION" ||
  //         row.billingStatus == "Invoiced"
  //       ) {
  //         return false;
  //       } else {
  //         return true;
  //       }
  //     },
  //   },
  //   {
  //     icon: "file_copy",
  //     title: "Common.filemanager",
  //     // title: this.translationService.translate("Common.filemanager"),
  //     click: (row: any) => {
  //       this.dashboard2AppoinementDetailsComponent.OnselectileManager(
  //         row.patientId,
  //         row,
  //       );
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       return true;
  //     },
  //   },
  //   {
  //     icon: "print",
  //     title: "Common.PrintCaseSheet",
  //     // title: this.translationService.translate("Common.PrintCaseSheet"),
  //     click: (row: any) => {
  //       this.printCaseSheetDownload(row.id, row.name);
  //     },
  //     checkActionEnabled: true,
  //     enabled: (row: any) => {
  //       return true;
  //     },
  //   },
  // ];

  printCaseSheetDownload(appointmentId: string, name: string) {
    this.appointmentDetailService
      .getPrintCaseSheet(appointmentId)
      .then((patientResponce) => {
        const source = "data:image/.pdf;base64," + patientResponce.base64String;
        const link = document.createElement("a");
        link.href = source;
        link.download = name + ".pdf";
        link.click();
      });
  }

  // printCaseSheetDownload(appointmentId: string, name: string) {
  //   this.appointmentDetailService
  //     .getPrintCaseSheet(appointmentId)
  //     .then((patientResponce) => {
  //       const source = "data:application/pdf;base64," + patientResponce.base64String;
  //       const printWindow = window.open('', '_blank');
  //       printWindow.document.write(`
  //         <iframe src="${source}" style="width:100%; height:100%;" frameborder="0"></iframe>
  //       `);
  //       printWindow.document.close();
  //       printWindow.focus();
  //       printWindow.print();
  //     });
  // }

  onAddAppointment(event: AppointmentOutPatientModel, patientId?) {
    if (event.hospital) {
      event.facilityId = event.hospital;
      this.item.facilityId = event.hospital;
    }

    if (!event.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.HospitalRequired"),
      );
      return;
    } else if (!event.departmentId || event.departmentId === 'All') {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DepartmentRequired"),
      );
      return;
    } else if (!event.clinicId || event.clinicId === 'ALL') {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.ClinicOrLocationRequired"),
      );
      return;
    } else if (!event.primaryConsultant) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DoctorRequired"),
      );
      return;
    }

    this.dashboard2AppoinementDetailsComponent.addAppointmentData(
      new Date(),
      "consultationdashboard",
      patientId ? patientId : "",
      event.primaryConsultant,
      event.departmentId,
      event.facilityId,
      event.clinicId,
    );
  }

  // onAddPatient(event) {

  // }

  public onAddPatient(content) {
    this.modalReference = this.commonmethod.OpenNgbModal(
      content,
      false,
      true,
      null,
      "lg",
      "centre-popup-custom"
    );
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onPatientSelect.emit(event);
    this.modalReference.close();
    if (event?.register) {
      // For Save & Create Appointment, get patient ID and open appointment modal
      const patientId = event?.id || event?.patregi?.id;
      this.addPatient(patientId);
    }
  }

  appointmentStatusChangeHandler(field: any) {
    this.itemSearch.appointmentStatus = field;
  }

  // searchAdmission(event) {
  //   Swal.fire({
  //     title: 'Loading...',
  //     allowOutsideClick: false,
  //     showCancelButton: false,
  //     showConfirmButton: false,
  //     willOpen: () => {
  //       Swal.showLoading();
  //     },
  //   });
  //   this.selectedFacilityId = this.item.facilityId
  //   this.selectedDepartmentId = this.item.departmentId;
  //   this.selectedClinicId = this.item.clinicId;
  //   this.selectedDoctorId = this.item.primaryConsultant;
  //   this.selectedStatus = this.itemSearch.appointmentStatus;
  //   // this.selectedStatus = event.appointmentStatus;
  //   this.tableComponent.refresh();
  // }

  onCancel(val) {
    this.modalService.dismissAll();
  }

  ChildComponentRefresh() {
    this.selectedPatientId = "";
    // Drop the previously-rendered rows so mat-table can't reuse a row
    // identity for a different appointment after refresh — without this
    // a newly-added appointment can visually overwrite an existing one
    // until a manual page refresh.
    if (this.tableComponent?.dataSource) {
      this.tableComponent.dataSource.data = [];
    }
    this.tableComponent.refresh();
  }

  private prepareWidgets() {
    for (
      let Outindex = 0;
      Outindex < this.GetAllWidgetData.length;
      Outindex++
    ) {
      let retDashboard = new DashboardModel();

      let dashboard: DashboardModel;

      if (
        this.GetAllWidgetData[Outindex]["returnResult"] == WidgetTypes.Sales
      ) {
        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard["widget"];
        for (let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(
            retDashboard.Widget[index].data,
          );
          retDashboard.Widget[index].style = JSON.parse(
            retDashboard.Widget[index].style,
          );
        }
        this.page.push(retDashboard);
      }
    }
  }

  onMenuClick(event) {
    // Reset action columns to original state first
    this.setActioncolumn();

    // Find the Start Consultation action by title instead of hardcoded index
    const startConsultationIndex = this.actionColumns.findIndex(
      column => column.title === "calendarview.STARTCONSULTANTAION"
    );

    if (startConsultationIndex !== -1) {
      if (event.element.appointmentStatus == "CONSULTATIONINPROGRESS") {
        this.actionColumns[startConsultationIndex].title = this.translationService.translate(
          "calendarview.ContinueConsultation",
        ); //"Continue Consultation";
      } else if (
        event.element.appointmentStatus == "CONSULTATIONCOMPLETED" ||
        event.element.appointmentStatus == "VISITCLOSED"
      ) {
        this.actionColumns[startConsultationIndex].title = this.translationService.translate(
          "calendarview.ViewConsultation",
        ); //"View Consultation";
      } else {
        this.actionColumns[startConsultationIndex].title = this.translationService.translate(
          "calendarview.STARTCONSULTANTAION",
        ); //"Start Consultation";
      }
    }

    this.actionColumns.forEach(column => {
      console.log('==>', column);
      if (column.title) {
        if (column.title && column.title.includes('.') && !column.title.startsWith('http')) {
          column.title = this.translationService.translate(column.title) || column.title;
        } else {
          column.title = column.title;
        }
      }
    });
  }

  onviewSummary() {
    this.isviewSummary = !this.isviewSummary;
    this.dashboardService.getAlllist().then((response: any) => {
      let response1 = response;

      for (let index = 0; index < response1.length; index++) {
        this.GetAllWidgetData.push(response1[index]);
      }
      this.prepareWidgets();
    });
  }

  translationServicefuc(transstring) {
    return this.translationService.translate(transstring);
  }

  switchToCalendarView() {
    if (!this.listView) {
      //this.router.navigate(["/dashboard/appointment/appointment-outpatient/create", this.item.facilityId, this.item.departmentId, this.item.clinicId, this.item.primaryConsultant]);
      this.router.navigate(["/appointment/appointment-outpatient/create"]);
    }
  }

  isPatientRegistered(row: any): boolean {
    // Check if patient is properly registered by verifying essential patient data
    const patientData = this.patientList?.find(p => p.id === row.patientId);
    return !!(patientData && patientData.patregi && patientData.displayName);
  }

  registerPatient(row: any): void {
    // Call API to import patient from CPOE
    SwalLoaderUtility.showLoader();
    this.patientRegistrationService.registerPatientFromCpoe(row.patientId)
      .then((result) => {
        SwalLoaderUtility.hideLoader();
        if (result) {
          // Show success message
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.PatientRegisteredSuccessfully")
          );
          // Refresh the table to update patient registration status
          this.tableComponent.refresh();
        }
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
        console.error('Error registering patient from CPOE:', error);
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ErrorRegisteringPatient")
        );
      });
  }

  toggleColumn(event: any) {
    // if (event.checked) {
    //   if (!this.selectedColumnItems.includes(column)) {
    //     this.selectedColumnItems.push(column);
    //   }
    // } else {
    //   const index = this.selectedColumnItems.indexOf(column);
    //   if (index > -1) {
    //     this.selectedColumnItems.splice(index, 1);
    //   }
    // }
  }
}
