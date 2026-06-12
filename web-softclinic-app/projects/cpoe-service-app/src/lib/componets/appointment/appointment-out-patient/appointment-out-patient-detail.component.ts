import {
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
import { FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  MatSelectComponent,
  CommonMethod,
  ResourceTranslationService,
  SharedService as PckSharedService,
} from "pck-general-components";
import { AppointmentCalendarComponent } from "../appointment-calendar/appointment-calendar.component";
import { AppointmentOutPatientModel } from "../../../models/appointment-out-patient-model";
import { ResourceCalendarService } from "../../../services/resource-calendar-service";
import { SharedService } from "../../../services/shared.service";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import jwt_decode from "jwt-decode";

@Component({
  selector: "psa-appointment-out-patient-detail",
  templateUrl: "./appointment-out-patient-detail.component.html",
  styleUrls: ["./appointment-out-patient-detail.component.scss"],
})
export class AppointmentOutPatientDetailComponent implements OnInit, OnChanges {
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("clinclist") public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("Doctormodal", { static: true }) Doctormodal: TemplateRef<any>;
  @ViewChild("ColorLegends", { static: true }) ColorLegends: TemplateRef<any>;
  @ViewChild("appointmentCalendar", { static: true })
  appointmentCalendar: AppointmentCalendarComponent;

  @Input() dashboardAppointmentChanges: boolean;
  @Input() dashboard: boolean;
  @Output() childComponentRefresh = new EventEmitter<any>();
  //@ViewChild('appointmentCalendarComponent', { static: false }) appointmentCalendarComponent: AppointmentCalendarComponent;
  listView: boolean;
  faPlus = faPlus;
  serviceData: CommonDropdownModel[] = [];
  selectionTypeData: CommonDropdownModel[] = [];
  primaryConsultantData: CommonDropdownModel[] = [];
  serviceTypeMaster: CommonDropdownModel[] = [];
  cliniDisplayData: CommonDropdownModel[];

  userPreferencesFacilityId: any;
  userPreferencesDepartmentId: any;
  userPreferencesClinicId: any;
  userPreferencesDoctorId: any;

  item: AppointmentOutPatientModel = new AppointmentOutPatientModel();
  formGroup = new FormGroup({
    Hospital: new FormControl(null),
    Department: new FormControl(null),
    Clinic: new FormControl(null),
    Service: new FormControl(),
    SelectionType: new FormControl(),
    Primary: new FormControl(null),
  });
  employeeId: string;
  disbaled: boolean = false;
  isSlot: boolean = false;
  facilityData: any;

  constructor(
    public router: Router,
    public modal: NgbModal,
    public resourceCalendarService: ResourceCalendarService,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private pckSharedService: PckSharedService
  ) { }

  async ngOnInit(): Promise<void> {
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    await this.commonmethod
      .getFacilityUserRole(this.item.userId)
      .then((response: any) => {
        this.facilityData = response;
      });

    this.listView = false;
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    await this.pckSharedService.preferenceSubject.subscribe(
      async (response: any) => {
        if (response.facilityId) {
          // Also set user preferences variables
          this.userPreferencesFacilityId = response.facilityId;
          this.userPreferencesDepartmentId = response.departmentId;
          this.userPreferencesClinicId = response.clinicId;
          this.userPreferencesDoctorId = response.doctorId;
          this.item.facilityId = response.facilityId;
          this.item.hospital = response.facilityId;
          this.formGroup.controls["Hospital"].setValue(response.facilityId, {
            emitEvent: false,
          });

          if (this.item.hospital) {
            await this.getDepartment(this.item.hospital);
          }
          //  this.item.primaryConsultant = this.userPreferencesDoctorId;
        } else {
          if (this.item.userId) {
            await this.sharedservice
              .getuserpreferences(this.item.userId)
              .then(async (response) => {
                if (response) {
                  this.userPreferencesFacilityId = response.facilityId;
                  this.userPreferencesDepartmentId = response.departmentId;
                  this.userPreferencesClinicId = response.clinicId;
                  this.userPreferencesDoctorId = response.doctorId;
                  this.item.facilityId = response.facilityId;
                  this.item.hospital = response.facilityId;
                  this.formGroup.controls["Hospital"].setValue(response.facilityId, {
                    emitEvent: false,
                  });

                  if (this.item.hospital) {
                    await this.getDepartment(this.item.hospital);
                  }
                  //  this.item.primaryConsultant = this.userPreferencesDoctorId;
                }
              });
          }
        }
      }
    );
    // this.sharedservice.Deptdata$.subscribe((value) => {
    //   this.departmentlistComponent?.setDataSource(value)
    // });
    // this.sharedservice.Clinicdata$.subscribe((value) => {
    //   this.clinclistComponent?.setDataSource(value)
    // });
    // this.pckSharedService.preferenceSubject.subscribe((response: any) => {
    //   this.item.facilityId = response.facilityId;
    //   this.item.hospital = response.facilityId;
    //   this.item.departmentId = response.departmentId;
    //   this.item.clinicId = response.clinicId;
    //   if(response.doctorId) {
    //     this.item.primaryConsultant = response.doctorId;
    //   }
    // });

    // this.commonmethod
    //   .getFacilityUserRole(this.item.userId)
    //   .then((response: any) => {
    //     if (response.length === 1) {
    //       this.getDepartment(response[0].id);
    //       this.hospitalComponent?.setDataSource(response);
    //     } else {
    //       this.hospitalComponent?.setDataSource(response);
    //     }

    //   });

    // this.pckSharedService.DeptListSubject.subscribe((value) => {
    //   this.departmentlistComponent?.setDataSource(value);
    // });
    // this.pckSharedService.ClinicListSubject.subscribe((value) => {
    //   this.clinclistComponent?.setDataSource(value);
    //   if (this.item.clinicId) {
    //     this.selectChangeclinicId(this.item.clinicId);
    //   }
    // });

    // this.sharedservice.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
    //   this.cliniDisplayData = response.value;
    // });

    this.resourceCalendarService
      .fetch_Enum("SelectionType")
      .then((response) => {
        this.selectionTypeData = response;
      });
    this.sharedservice
      .getBussinessAcctountDetailsByTenantId(decoded.TenantId)
      .then((res) => {
        if (res.appointmentConcept.toLowerCase() == "slot") {
          this.isSlot = true;
        }
      });
  }

  // ngAfterViewInit() {
  //   this.item.userId = this.commonmethod.getTokenValue("UserId");
  //   if(this.item.userId) {
  //     this.commonmethod.getFacilityUserRole(this.item.userId).then((response) => {
  //       console.log(response)
  //       this.hospitalComponent.setDataSource(response);
  //     });
  //     this.pckSharedService.DeptListSubject.subscribe((value) => {
  //       this.departmentlistComponent.setDataSource(value)
  //     });
  //     this.pckSharedService.ClinicListSubject.subscribe((value) => {
  //       this.clinclistComponent.setDataSource(value)
  //       if(this.item.clinicId) {
  //         this.selectChangeclinicId(this.item.clinicId);
  //       }
  //     });
  //     if(this.item.facilityId) {
  //       this.getDepartment(this.item.facilityId);
  //     }
  //     if(this.item.departmentId) {
  //       this.getClinic(this.item.departmentId);
  //       console.log("displayClinic2");
  //     }
  //   }
  // }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.dashboardAppointmentChanges &&
      changes.dashboardAppointmentChanges.currentValue
    ) {
      this.refresh();
    }
  }

  ChildComponentRefresh(event) {
    this.childComponentRefresh.emit(true);
  }

  onBackClick() {
    //this.backToList();
  }

  // private backToList() {
  //   this.router.navigate(["cpoe/appointment-outpatient"]);
  // }

  DcotorDetails() {
    this.modal.open(this.Doctormodal, { size: "lg" });
  }

  ColorDetails() {
    this.modal.open(this.ColorLegends, { size: "lg" });
  }

  selectTypeChange(name) {
    this.item.selectionType = name;
    this.appointmentCalendar.OnSelectionChangeData();
  }

  selecprimaryConsultant(id) {
    this.item.primaryConsultant = id;
    this.formGroup.controls['Primary'].setValue(id);
    if (this.appointmentCalendar) {
      this.appointmentCalendar.OnSelectionChangeData();
    }
  }

  async selectChangehospital(id, isUserPreference) {
    this.item.hospital = id;
    // if(isUserPreference == false) {
    //   this.item.departmentId = "";
    //   this.item.clinicId = "";
    //   this.item.primaryConsultant = "";
    // }
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.item.facilityId = "";
      this.item.hospital = "";
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.formGroup.controls["Hospital"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.item.facilityId = id;
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getDepartment(id);
    }

    this.sharedservice
      .getFacilityBaseService(id, "Consultations", "service")
      .then((response: any) => {
        this.serviceData = response;
        // if (this.serviceData.length == 1) {
        //   this.item.serviceId = this.serviceData[0].id;
        // } else {
        //   this.item.serviceId = "";
        // }
        this.appointmentCalendar.OnSelectionChangeData();
      });
    this.appointmentCalendar.setServiceData(id);
  }

  async selectChangeDepartmentId(id) {
    this.item.departmentId = id;
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getClinic(id);
    }

    this.appointmentCalendar.OnSelectionChangeData();
  }

  selectChangeserviceId(id) {
    this.item.serviceId = id;
    this.appointmentCalendar.OnSelectionChangeData();
  }

  async selectChangeclinicId(id) {
    if (id != undefined) {
      this.item.clinicId = id;
      await this.sharedservice
        .getClinicId("clinicId eq(" + id + " )", "clinicId")
        .then(async (response: any) => {
          console.log(response.value);

          if (response.value && response.value.length > 0) {
            this.item.clinicId = response.value[0].clinicId;
            var clinicData = response.value.find((x) => x.clinicId);

            if (clinicData && clinicData.clinicId) {
              await this.CommonPromiseAll(clinicData.clinicId).then((response) => {
                if (
                  this.primaryConsultantData &&
                  this.primaryConsultantData.length > 0
                ) {
                  if (this.userPreferencesDoctorId) {
                    const preferredDoctor = this.primaryConsultantData.find(
                      (doctor) => doctor.id === this.userPreferencesDoctorId
                    );
                    if (preferredDoctor) {
                      this.item.primaryConsultant = this.userPreferencesDoctorId;
                    } else {
                      this.item.primaryConsultant = this.primaryConsultantData[0].id;
                    }
                  } else {
                    this.item.primaryConsultant = this.primaryConsultantData[0].id;
                  }
                } else {
                  this.item.primaryConsultant = "";
                }
              });
            }
          }

          this.formGroup.controls["Primary"].setValue(this.item.primaryConsultant);
          this.formGroup.controls["Clinic"].setValue(this.item.clinicId || null, {
            emitEvent: false,
          });

          setTimeout(() => {
            if (this.appointmentCalendar) {
              this.appointmentCalendar.OnSelectionChangeData();
            }
          }, 100);
        });
    } else {
      this.primaryConsultantData = [];
      this.item.primaryConsultant = "";
      this.item.clinicId = "";
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Primary"].setValue("");


      setTimeout(() => {
        if (this.appointmentCalendar) {
          this.appointmentCalendar.OnSelectionChangeData();
        }
      }, 100);
    }
  }


  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorLists(),
      ]).then((response: any) => {
        if (response) {
          // Use response[1] (fresh employee data with prefix) filtered by response[0] (clinic doctors)
          current.primaryConsultantData = response[1].filter((instanceA) =>
            response[0].some((instanceB) => instanceA.id === instanceB.id)
          );

          var alldata = { id: "", name: "All", displayName: "All" };
          current.primaryConsultantData.unshift(alldata);
        }
        resolve();
      });
    });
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

  reset() {
    this.item = new AppointmentOutPatientModel();
    this.appointmentCalendar.item.clinicId = "";
    this.appointmentCalendar.item.departmentId = "";
    this.appointmentCalendar.item.facilityId = "";
    this.appointmentCalendar.item.doctorId = "";
    this.appointmentCalendar.item.serviceId = "";
    this.appointmentCalendar.doctorName = "";
    this.appointmentCalendar.calendarComponent.daysCount = "3";
    this.appointmentCalendar.calendarComponent.setDoctorName("");
    this.formGroup.clearValidators();
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
    this.refresh();
  }

  refresh() {
    this.appointmentCalendar.OnChangeView({
      view: this.appointmentCalendar.view,
      viewDate: this.appointmentCalendar.viewDate,
      daysCount: this.appointmentCalendar.daysCount,
    });
  }

  async getDepartment(facilityId) {
    await this.commonmethod
      .getDepartment(facilityId)
      .then(async (response: any) => {
        this.departmentlistComponent.setDataSource(response.value);

        if (response.value.length > 0) {

          if (this.item.userId && this.userPreferencesDepartmentId) {
            const preferredDept = response.value.find(
              (dept) => dept.id === this.userPreferencesDepartmentId
            );
            if (preferredDept) {
              this.item.departmentId = this.userPreferencesDepartmentId;
            } else {
              this.item.departmentId = response.value[0].id;
            }
          } else {
            this.item.departmentId = response.value[0].id;
          }
          this.formGroup.controls["Department"].setValue(this.item.departmentId, {
            emitEvent: false,
          });
          await this.getClinic(this.item.departmentId);
        } else {
          this.primaryConsultantData = null;
          this.departmentlistComponent.setDataSource([]);
          this.clinclistComponent.setDataSource([]);
          this.item.departmentId = "";
          this.item.clinicId = "";
          this.item.primaryConsultant = "";
          this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
          this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
        }
        this.appointmentCalendar.OnSelectionChangeData();
      });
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
                t.name
            ) === i
        );

        response.value.forEach((element) => {
          if (
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            this.cliniDisplayData &&
            this.cliniDisplayData.length > 0
          ) {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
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
        this.clinclistComponent.setDataSource(response.value);

        if (response.value.length > 0) {

          if (this.item.userId && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => (clinic.clinicId === this.userPreferencesClinicId || clinic.id === this.userPreferencesClinicId)
            );
            if (preferredClinic) {
              this.item.clinicId = preferredClinic?.clinicId;
            } else {
              this.item.clinicId = response.value[0].clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }

          await this.selectChangeclinicId(this.item.clinicId);
        }

        this.appointmentCalendar.OnSelectionChangeData();
      });
  }


  createAppointment(event) {
    if (event.hospital) {
      event.facilityId = event.hospital;
    }
    this.appointmentCalendar.setAppointmentDate(
      new Date(),
      "",
      "",
      "",
      event.facilityId
    );
  }

  translationServicefuc(transstring) {
    return this.translationService.translate(transstring);
  }

  switchToListView() {
    if (this.listView) this.router.navigate(["/dashboard"]);
  }

  searchData(item) {
    console.log("item", item);
    this.childComponentRefresh.emit(true);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.createAppointment(this.item);
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.searchData(this.item);
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      this.createAppointment(this.item);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      const modal = document.querySelector('.modal.show');
      if (modal) {
        const closeButton = modal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  }
}
