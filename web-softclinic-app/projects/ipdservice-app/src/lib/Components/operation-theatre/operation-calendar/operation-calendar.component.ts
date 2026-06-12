import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import jwt_decode from "jwt-decode";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { OperationCalendarModel } from "../../../models/operation-theatre-model";
import { SharedService } from "../../../services/SharedService";
import { OperationAddComponent } from "../operation-add/operation-add.component";

@Component({
  selector: "ipd-operation-calendar",
  templateUrl: "./operation-calendar.component.html",
  styleUrls: ["./operation-calendar.component.css"],
})
export class OperationCalendarComponent implements OnInit {
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("clinclist") public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("operationCalendar", { static: true })
  operationCalendar: OperationAddComponent;

  item: OperationCalendarModel = new OperationCalendarModel();
  @Input() dashboard: boolean;
  @Input() dashboardOperationChanges: boolean;
  @Output() childComponentRefresh = new EventEmitter<any>();
  @Output() filterChange = new EventEmitter<any>();
  @Output() exportCSV = new EventEmitter<any>();
  serviceData: CommonDropdownModel[] = [];
  primaryConsultantData: CommonDropdownModel[] = [];
  cliniDisplayData: CommonDropdownModel[];
  statusData: CommonDropdownModel[] = [];
  faPlus = faPlus;
  fromdate: string = "";
  todate: string = "";
  selectedFacilityId = "";
  selectedDepartmentId = "";
  selectedClinicId = "";
  selectedDoctorId = "";
  selectedOperationStatus = "";

  formGroup = new FormGroup({
    Hospital: new FormControl(),
    Department: new FormControl(),
    Clinic: new FormControl(),
    Service: new FormControl(),
    SelectionType: new FormControl(),
    Primary: new FormControl(),
    fromdate: new FormControl(),
    todate: new FormControl(),
    operationStatus: new FormControl(null),
  });

  constructor(
    public commonmethod: CommonMethod,
    public sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) { }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      const modal = document.querySelector(".modal.show");
      if (modal) {
        const closeButton = modal.querySelector("button.close") as HTMLElement;
        if (closeButton) closeButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === "F") {
      event.preventDefault();
      setTimeout(() => {
        const searchButton = document.querySelector('button[class*="btn-add"] mat-icon') as HTMLElement;
        if (searchButton && searchButton.textContent?.trim() === "search") {
          const button = searchButton.closest('button') as HTMLElement;
          if (button) button.focus();
        }
      }, 100);
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      this.searchOperationList(this.item);
    }
  }

  ngOnInit(): void {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    this.item.fromdate = currentMonthStart.toDateString();
    this.item.todate = currentMonthEnd.toDateString();

    const filterData = {
      hospitalId: "",
      departmentId: "",
      clinicId: "",
      doctorId: "",
      fromDate: this.item.fromdate,
      toDate: this.item.todate,
      operationStatus: "",
    };
    this.filterChange.emit(filterData);

    this.sharedservice.getfacilitylist("", "").then((response: any) => {
      if(response.value.length > 0) {
        // response.value = [
        //   { id: "", name: "All", displayName: "All" },
        //   ...response.value,
        // ];
        this.item.hospital = response.value[0].id;
      }
      this.hospitalComponent.setDataSource(response.value);

      if(this.item.userId) {
        this.sharedservice
          .getuserpreferences(this.item.userId)
          .then((userPref) => {
            if(userPref && userPref.facilityId) {
              this.item.hospital = userPref.facilityId;
              this.item.departmentId = userPref.departmentId;
              // this.item.clinicId = userPref.clinicId;
              this.hospitalComponent.selected = this.item.hospital;
              this.formGroup.controls["Hospital"].setValue(this.item.hospital, {
                emitEvent: false,
              });
              this.getDepartment(this.item.hospital);
              this.getClinic(this.item.hospital);
            } else {
              this.formGroup.controls["Hospital"].setValue(this.item.hospital, {
                emitEvent: false,
              });
              this.getDepartment(this.item.hospital);
              this.getClinic(this.item.hospital);
            }

            // Emit filter with user preferences after components are ready
            setTimeout(() => {
              const filterData = {
                hospitalId: this.item.hospital || "",
                departmentId: this.item.departmentId || "",
                clinicId: "",
                doctorId: "",
                fromDate: this.item.fromdate,
                toDate: this.item.todate,
                operationStatus: "",
              };
              this.filterChange.emit(filterData);
            }, 500);
          });
      } else {
        this.formGroup.controls["Hospital"].setValue(this.item.hospital, {
          emitEvent: false,
        });
        this.getDepartment(this.item.hospital);
        this.getClinic(this.item.hospital);
      }
    });

    // if(this.hospitalComponent.value.length > 0)
    //   this.item.hospital = this.hospitalComponent.value[0];

    this.sharedservice
      .fetch_Enum_Operationstatus("OperationStatus")
      .then((response: any) => {
        this.statusData = [
          { id: "", name: "All", displayName: "All" },
          ...response,
        ];
        this.item.operationStatus = this.statusData[0].id;
        this.formGroup.controls["operationStatus"].setValue(this.item.operationStatus, {
          emitEvent: false,
        });
      });

    this.sharedservice.geConsultingDoctorList().then((response) => {
      this.primaryConsultantData = [
        { id: "", name: "All", displayName: "All" },
        ...response,
      ];
      this.item.primaryConsultant = this.primaryConsultantData[0].id; // Set default to "All"
    });

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.userId = this.commonmethod.getTokenValue("UserId");

    this.sharedservice
      .getClinicList("locationTypeId eq 'OPERATIONTHEATRE' ", "")
      .then((response: any) => {
        this.cliniDisplayData = response.value;
      });
  }

  getDepartment(facilityId) {
    this.sharedservice
      .fetchOdataDepartment(
        "facilityId eq " + facilityId,
        "id,name,displayName,facilityId"
      )
      .then((response: any) => {
        if(response.value.length > 0) {
          response.value = [
            { id: "", name: "All", displayName: "All" },
            ...response.value,
          ];
          this.departmentlistComponent.setDataSource(response.value);
          if(!this.item.departmentId) {
            this.item.departmentId = response.value[0].id;
          }
          this.departmentlistComponent.selected = this.item.departmentId;
          this.formGroup.controls["Department"].setValue(this.item.departmentId, {
            emitEvent: false,
          });

          // if(this.item.hospital) {
          //   this.getClinic(this.item.hospital);
          // }
        }
      });
  }

  getClinic(facilityId) {
    this.sharedservice
      .getClinicRC(
        "facilityId eq " +
        facilityId +
        " and calendarForId eq 'OT_OPERATION_THEATER'",
        "id,name,displayName,departmentId,clinicId"
      )
      .then((response: any) => {
        response.value = response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name
            ) === i
        );

        response.value.forEach((element) => {
          if(this.cliniDisplayData &&
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            this.cliniDisplayData.length > 0
          ) {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
            )
              ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if(data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });

        if(response.value.length > 0) {
          response.value = [
            {
              id: "",
              name: "All",
              displayName: "All",
              clinicId: "",
              departmentId: "",
            },
            ...response.value,
          ];

          this.clinclistComponent.setDataSource(response.value);

          if(!this.item.clinicId) {
            this.item.clinicId = response.value[0].clinicId;
          }
          // Patch as soon as we decide the default; mat-select uses the FormControl value.
          this.formGroup.controls["Clinic"].setValue(this.item.clinicId, {
            emitEvent: false,
          });

          setTimeout(() => {
            if(this.item.clinicId) {
              const matchingClinic = response.value.find(
                (x) => x?.clinicId === this.item.clinicId
              );
              if(matchingClinic) {
                this.clinclistComponent.selected = matchingClinic.clinicId;
                this.formGroup.controls["Clinic"].setValue(matchingClinic.clinicId, {
                  emitEvent: false,
                });
              } else {
                this.formGroup.controls["Clinic"].setValue(this.item.clinicId, {
                  emitEvent: false,
                });
              }
            }
          }, 100);
        }
      });
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === "fromdate") {
      this.item.fromdate = datevalue;
    } else if(fieldName === "todate") {
      this.item.todate = datevalue;
    }
  }

  selectStatus(event) {
    this.item.operationStatus = event;
    this.formGroup.controls["operationStatus"].setValue(event, { emitEvent: false });
  }

  selecprimaryConsultant(id) {
    this.item.primaryConsultant = id?.id;
    this.operationCalendar.OnSelectionChangeData();
  }

  selectChangehospital(id, isUserPreference) {
    this.item.hospital = id;
    if(id === null || id === undefined || id === "") {
      this.formGroup.controls["Hospital"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.formGroup.controls["Hospital"].setValue(id, { emitEvent: false });
    }
    if(isUserPreference == false) {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.primaryConsultant = "";
    }

    if(!isUserPreference) {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    }
    this.departmentlistComponent.setDataSource(new Array());
    this.clinclistComponent.setDataSource(new Array());
    this.getDepartment(id);
    this.getClinic(id);
    this.sharedservice
      .getFacilityBaseService(id, "Consultations", "service")
      .then((response: any) => {
        this.serviceData = response;
        if(this.serviceData.length == 1) {
          this.item.serviceId = this.serviceData[0].id;
        } else {
          this.item.serviceId = "";
        }
        this.operationCalendar.OnSelectionChangeData();
      });
    //this.operationCalendar.setServiceData(id);
  }

  selectChangeDepartmentId(id) {
    this.item.departmentId = id;
    this.formGroup.controls["Department"].setValue(id, { emitEvent: false });
    // this.getClinic(id);
  }

  selectChangeserviceId(id) {
    this.item.serviceId = id;
    this.operationCalendar.OnSelectionChangeData();
  }

  selectChangeclinicId(id) {
    this.item.clinicId = id;
    this.formGroup.controls["Clinic"].setValue(id, { emitEvent: false });
    if(id != undefined) {
      this.sharedservice
        // Dropdown value is `clinicId` (see template `value="clinicId"`), so query by clinicId.
        .getClinicId("clinicId eq(" + id + " )", "clinicId")
        .then((response: any) => {

          const clinicRec = response.value.find((x) => x.clinicId);
          if (clinicRec?.clinicId) {
            this.item.clinicId = clinicRec.clinicId;
            this.formGroup.controls["Clinic"].setValue(this.item.clinicId, {
              emitEvent: false,
            });
          }
          // this.sharedservice.getDoctoreList(id.clinicId).then(
          //   (response) => {
          //     this.primaryConsultantData = response;
          //     if (this.primaryConsultantData)
          //       ////this.employeeId = this.commonmethod.getTokenValue("employeeId");
          //       if(this.primaryConsultantData.length == 1) {
          //         this.item.primaryConsultant = this.primaryConsultantData[0].id;
          //       }
          //   });
          this.operationCalendar.OnSelectionChangeData();
        });
    }
  }

  createOperation() {
    if(!this.item.hospital) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.HospitalRequired")
      );
      return;
    }

    this.operationCalendar.setOperationDate(new Date(), "", "", "", "", null);
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.dashboardOperationChanges &&
      changes.dashboardOperationChanges.currentValue
    ) {
      this.refresh();
    }
  }

  refresh() {
    this.operationCalendar.OnChangeView({
      view: this.operationCalendar.view,
      viewDate: this.operationCalendar.viewDate,
      daysCount: this.operationCalendar.daysCount,
    });
  }

  ChildComponentRefresh(event) {
    this.childComponentRefresh.emit(true);
  }

  searchOperationList(event) {
    const filterData = {
      hospitalId: this.item.hospital || "",
      departmentId: this.item.departmentId || "",
      clinicId: this.item.clinicId || "",
      doctorId: this.item.primaryConsultant || "",
      fromDate: this.item.fromdate
        ? new Date(this.item.fromdate).toDateString()
        : "",
      toDate: this.item.todate ? new Date(this.item.todate).toDateString() : "",
      operationStatus: this.item.operationStatus || "",
    };

    this.filterChange.emit(filterData);
    this.refresh();
  }

  clearAll() {
    this.item = new OperationCalendarModel();
    this.selectedFacilityId = "";
    this.selectedDepartmentId = "";
    this.selectedClinicId = "";
    this.selectedDoctorId = "";
    this.todate = "";
    this.fromdate = "";
    this.selectedOperationStatus = "";
    this.formGroup.reset({
      Hospital: null,
      Department: null,
      Clinic: null,
      Service: null,
      SelectionType: null,
      Primary: null,
      fromdate: null,
      todate: null,
      operationStatus: null,
    });

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    this.item.fromdate = currentMonthStart.toDateString();
    this.item.todate = currentMonthEnd.toDateString();
    this.formGroup.patchValue(
      {
        fromdate: this.item.fromdate,
        todate: this.item.todate,
      },
      { emitEvent: false },
    );

    const filterData = {
      hospitalId: "",
      departmentId: "",
      clinicId: "",
      doctorId: "",
      fromDate: this.item.fromdate,
      toDate: this.item.todate,
      operationStatus: "",
    };
    this.filterChange.emit(filterData);
  }

  ExportCSV(event: any) {
    this.exportCSV.emit(event);
  }
}
