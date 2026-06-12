import { map } from "rxjs/operators";
import { DatePipe } from "@angular/common";
import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
} from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  ResourceTranslationService,
  FormValidationService,
  CommonDropdownModel,
  Filter,
  MatSelectComponent,
  CommonMethod,
} from "pck-general-components";
import { ResourceCalendar } from "../../../models/resource-calendar";
import {
  AvailabilityDetailsModel,
  weekdayslot,
} from "../../../models/availability-details-model";
import {
  NonAvailabilityDetailsModel,
  nonavailabilityslotTimings,
  nonWeekdayslot,
} from "../../../models/non-availability-details-model";
import { AppointmentSlotTypeModel } from "../../../models/appointment-slot-type-model";
import { ResourceCalendarService } from "../../../services/resource-calendar-service";
import { SharedService } from "../../../services/shared.service";
import { AppointmentSlotTypeService } from "../../../services/appointment-slot-type-service";
import momentImported from "moment";
import { throwMatDialogContentAlreadyAttachedError } from "@angular/material/dialog";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { SharedService as pckSharedService } from "pck-general-components";
const moment = momentImported;

export class ListSlotTypeData {
  appointmentSlotTypes: AppointmentSlotTypeModel[];
}

@Component({
  selector: "psa-resource-calendar-detail",
  templateUrl: "./resource-calendar-detail.component.html",
  styleUrls: ["./resource-calendar-detail.component.scss"],
})
export class ResourceCalendarDetailComponent implements OnInit {
  @ViewChild("FacilityData", { static: true })
  public FacilityDataComponent: MatSelectComponent;
  @ViewChild("DepartmentData", { static: true })
  public DepartmentDataComponent: MatSelectComponent;
  @ViewChild("ClinicOTLabData", { static: true })
  public ClinicOTLabDataComponent: MatSelectComponent;
  @ViewChild("StoreData", { static: true })
  public StoreDataComponent: MatSelectComponent;

  item: ResourceCalendar;
  public formGroup: FormGroup;
  availabilityDetailsformGroup: FormGroup;
  submitted = false;

  CalendarForData: CommonDropdownModel[];
  ConsultantData: CommonDropdownModel[];
  storeData: CommonDropdownModel[];
  DepartmentData: any;
  slotTypesData: any;

  disableValue: boolean = false;
  step = 0;
  filter: Filter = new Filter(1, 10);
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "RESOURCE_CALENDAR";
  StoreShowAndRequired: boolean = false;

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private route: ActivatedRoute,
    private sharedservice: SharedService,
    private pckSharedservice: pckSharedService,
    private formBuilder: FormBuilder,
    private resourceCalendarService: ResourceCalendarService,
    private datepipe: DatePipe,
    public common: CommonMethod,
    private cdRef: ChangeDetectorRef,
  ) { }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        if (saveButton) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toUpperCase() === "X"
    ) {
      event.preventDefault();
      this.backToList();
    }
  }

  ngOnInit() {
    this.formGroup = this.formBuilder.group({
      Code: ["", [Validators.required]],
      Status: [""],
      DepartmenId: [""],
      ClinicId: ["", [Validators.required]],
      ConsultantId: [""],
      CalendarFor: ["", [Validators.required]],
      Store: [""],
      Facility: ["", [Validators.required]],
      FromDate: ["", [Validators.required]],
      ToDate: ["", [Validators.required]],
      nonavailabilityFG: new FormGroup({
        Rows: this.formBuilder.array([this.initRows()]),
      }),
      availabilityFG: new FormGroup({
        FormTime: new FormControl(null),
        ToTime: new FormControl(null),
      }),
    });
    this.availabilityDetailsformGroup = this.formGroup.controls[
      "availabilityFG"
    ] as FormGroup;
    this.resourceCalendarService
      .fetch_Enum("ResourceEntityType")
      .then((response) => {
        this.CalendarForData = response;
      });
    this.getfacilityData();
    this.sharedservice
      .getClinicList(
        "(locationtypeId eq 'CLINIC' or locationtypeId eq 'LABORETORY' or locationtypeId eq 'ROOM') ",
        "",
      )
      .then((response: any) => {
        this.ClinicOTLabDataComponent.setDataSource(response.value);
      });
    this.sharedservice
      .getDepartmentList("", "id,name,displayName,facilityId")
      .then((response: any) => {
        this.DepartmentDataComponent.setDataSource(response.value);
      });
    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.ConsultantData = response;
      console.log('====>>>', this.ConsultantData)
    });
    // this.sharedservice.getAllStore("", "").then((response: any) => {
    //   this.StoreDataComponent.setDataSource(response.value);
    // });
    this.resourceCalendarService
      .getAppointmentSlotTypeList(this.filter, "")
      .then((response) => {
        if (response.body != null && response.body != undefined) {
          this.slotTypesData = response.body;
        }
      });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.resourceCalendarService
          .getResourceCalendar(id)
          .then(async (response) => {
            this.item = response;
            this.item.clinicId = response.clinicId;
            this.item.facilityId = response.facilityId;
            if (this.item.calendarForId === "OT_OPERATION_THEATER") {
              this.StoreShowAndRequired = true;
              await this.getClinicByFacility(this.item.facilityId);
            }
            await this.getStoreByFacility(this.item.facilityId);
            await this.getClinicName(this.item.clinicId);
            this.item.consultantId = response.consultantId;

            if (response.scheduleNo == null) {
              response.scheduleNo = 0;
            }

            if (this.item.rcAvailabilityDetails == null) {
              this.item.rcAvailabilityDetails = new AvailabilityDetailsModel();
              this.item.rcAvailabilityDetails.rcAvailabilityTimings =
                new Array<weekdayslot>();
            }

            this.item?.rcAvailabilityDetails?.rcAvailabilityTimings.forEach(
              (element) => {
                var item = new nonWeekdayslot();
                item.day = element.day;
                element?.slotTypes.forEach((slotelement) => {
                  if (!slotelement.fromTime || !slotelement.toTime) {
                    let slotData = this.slotTypesData.filter(
                      (x) => x.name == slotelement.name,
                    );
                    slotelement.fromTime = slotData[0]?.fromTime;
                    slotelement.toTime = slotData[0]?.toTime;
                  }
                });
              },
            );

            ///by default shwoing availabilty data in non-availability date
            if (
              this.item.rcAvailabilityDetails &&
              (this.item.rcNonAvailabilityDetails === null ||
                this.item.rcNonAvailabilityDetails.length === 0)
            ) {
              this.item.rcNonAvailabilityDetails[0] =
                new NonAvailabilityDetailsModel();
              //this.item.rcNonAvailabilityDetails[0].rc_id = this.item.rcAvailabilityDetails.rc_id;
              this.item.rcNonAvailabilityDetails[0].selected = true;
              this.item.rcAvailabilityDetails.rcAvailabilityTimings.forEach(
                (element) => {
                  var item = new nonWeekdayslot();
                  item.day = element.day;
                  element.slotTypes.forEach((slotelement) => {
                    var slotItem = new nonavailabilityslotTimings();
                    slotItem.fromTime = slotelement.fromTime;
                    slotItem.toTime = slotelement.toTime;
                    slotItem.name = slotelement.name;
                    slotItem.active = true;
                    if (item.slotTypes === undefined) item.slotTypes = [];
                    item.slotTypes.push(slotItem);
                  });
                  if (
                    this.item.rcNonAvailabilityDetails[0]
                      .rcNonAvailabilityAvailTimings === undefined
                  ) {
                    this.item.rcNonAvailabilityDetails[0].rcNonAvailabilityAvailTimings =
                      [];
                  }
                  this.item.rcNonAvailabilityDetails[0].rcNonAvailabilityAvailTimings.push(
                    item,
                  );
                },
              );
            }

            if (this.item.rcNonAvailabilityDetails == null) {
              this.item.rcNonAvailabilityDetails =
                new Array<NonAvailabilityDetailsModel>();
            }
            if (this.item.rcNonAvailabilityDetails.length <= 1) {
              let fetchfromdate = this.datepipe.transform(
                new Date(this.item.rcNonAvailabilityDetails[0].fromDate),
                this.common.inputMomentDateFormat,
              );
              let fetchtodate = this.datepipe.transform(
                new Date(this.item.rcNonAvailabilityDetails[0].toDate),
                this.common.inputMomentDateFormat,
              );
              let defualtdate = "0001-01-01";

              if (fetchtodate == defualtdate && fetchfromdate == defualtdate) {
                this.item.rcNonAvailabilityDetails[0].fromDate = "";
                this.item.rcNonAvailabilityDetails[0].toDate = "";
              }
            }

            this.item.rcNonAvailabilityDetails.forEach((element) => {
              if (element.fromDate) {
                element.fromDate = moment(
                  element.fromDate,
                  this.common.momentFormat,
                ).format(this.common.momentDateFormat);
              }
              if (element.toDate) {
                element.toDate = moment(
                  element.toDate,
                  this.common.momentFormat,
                ).format(this.common.momentDateFormat);
              }
            });

            this.patchResourceCalendarFormFromItem();
          });
      } else {
        this.item = new ResourceCalendar();
        this.item.calendarForId = "CONS_CONSULTANT_CLINIC";
        this.item.status = "ACTIVE";
        this.item.rcAvailabilityDetails = new AvailabilityDetailsModel();
        this.item.rcAvailabilityDetails.rcAvailabilityTimings =
          new Array<weekdayslot>();
        this.item.rcNonAvailabilityDetails =
          new Array<NonAvailabilityDetailsModel>();

        // Set facility ID on first page load
        const userId = this.common.getTokenValue("UserId");
        this.pckSharedservice
          .getSystemSetting(userId)
          .then(async (response) => {
            this.item.facilityId = response?.facilityId;
            this.item.departmentId = response?.departmentId;
            // this.item.clinicId = response?.clinicId;
            // this.item.consultantId = response?.doctorId;
          });
        // SwalLoaderUtility.hideLoader();
      }
    });
  }

  async getfacilityData() {
    const facilitydata = await this.sharedservice.getFacilityList(
      "",
      "id,name,displayName,locationId",
    );
    this.FacilityDataComponent.setDataSource(facilitydata.value);
  }

  initRows() {
    return this.formBuilder.group({
      fromDate: new FormControl(null),
      toDate: new FormControl(null),
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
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
      this.IsValidDate(this.item.fromDate, "FromDate");
      this.IsValidDate(this.item.toDate, "ToDate");

      if (moment(this.item.toDate) < moment(this.item.fromDate)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.ToDateFromDate"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      // if ((this.item.consultantId == "" || this.item.consultantId == null) && (this.item.calendarForId.toString() === 'CONS_CONSULTANT_CLINIC' || this.item.calendarForId.toString() === 'TELCONS_CONSULTANT_TELEMEDICINE' || this.item.calendarForId.toString() === 'OT_OPERATION_THEATER')) {
      //   this.formGroup.controls["ConsultantId"].setErrors({ 'required': true });
      //   this.formGroup.controls["ClinicId"].setErrors({ 'required': true });
      // } else {
      //   this.formGroup.controls["ConsultantId"].setErrors(null);
      //   this.formGroup.controls["ClinicId"].setErrors(null);
      // }
      this.formGroup.updateValueAndValidity();
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      var ExistAvailability = false;
      var MinGretarthanMax = false;
      var validMin = false;
      var validMax = false;
      var slotValid = true;
      var min, max;
      if (this.item.rcAvailabilityDetails) {
        if (this.item.rcAvailabilityDetails.rcAvailabilityTimings) {
          this.item.rcAvailabilityDetails.rcAvailabilityTimings.forEach(
            (element) => {
              element.slotTypes.forEach((slotelement) => {
                if (slotelement.active === true) {
                  ExistAvailability = true;
                }
                if (slotelement.active == true && slotelement.minSlot == "")
                  validMin = true;
                if (slotelement.active == true && slotelement.maxSlot == "")
                  validMax = true;
                if (
                  slotelement.minSlot != "" &&
                  slotelement.maxSlot != "" &&
                  parseInt(slotelement.minSlot) > parseInt(slotelement.maxSlot)
                )
                  MinGretarthanMax = true;
                var slot =
                  parseInt(slotelement.maxSlot) % parseInt(slotelement.minSlot);
                if (
                  slotelement.minSlot != "" &&
                  slotelement.maxSlot != "" &&
                  slot != 0 &&
                  slotelement.active
                ) {
                  slotValid = false;
                }
              });
            },
          );
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.AvailabilitySlot",
            ),
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "showSuccessToast.Availabilityrequired",
          ),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (validMin) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.MinimumSlot"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (validMax) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Maximum"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (!ExistAvailability) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Availability"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (MinGretarthanMax) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Minimumslot"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (!slotValid) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("ResourceCalendar.MaxInvalid"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      var _error = false;
      this.item.rcNonAvailabilityDetails.forEach((element) => {
        if (this.IsValidDate(element.fromDate, "") === false) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.DateIsInvalid"),
          );
          _error = true;
          (buttonElement as HTMLElement).removeAttribute("disabled");
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
        if (this.IsValidDate(element.toDate, "") === false) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.Unavailability",
            ),
          );
          _error = true;
          (buttonElement as HTMLElement).removeAttribute("disabled");
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
      });

      if (_error) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      this.item.rcNonAvailabilityDetails.forEach((element) => {
        if (element.fromDate) {
          element.fromDate = moment.utc(
            element.fromDate,
            this.common.momentDateFormat,
          );
        }
        if (element.toDate) {
          element.toDate = moment.utc(
            element.toDate,
            this.common.momentDateFormat,
          );
        }
      });

      if (this.item.id) {
        if (this.StoreShowAndRequired == false) {
          this.item.storeId = "00000000-0000-0000-0000-000000000000";
        }
        this.resourceCalendarService.update(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.resourceCalendarService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.backToList();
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
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["appointment/resource-calendar"]);
  }

  get f() {
    return this.formGroup.controls;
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

  selectStoreChangeHandler(event) {
    this.item.storeId = event;
    this.formGroup.controls["Store"].setValue(this.item.storeId);
  }

  selectcalendarForId(event) {
    this.item.calendarForId = event;
    if (
      event.toString() !== "CONS_CONSULTANT_CLINIC" &&
      event.toString() !== "TELCONS_CONSULTANT_TELEMEDICINE" &&
      event.toString() !== "OT_OPERATION_THEATER"
    ) {
      this.formGroup.controls["ConsultantId"].setErrors(null);
      this.formGroup.controls["ConsultantId"].setValue("");
      this.item.consultantId = "";
      this.formGroup.controls["ClinicId"].setErrors(null);
      if (this.item.clinicId) {
        this.formGroup.controls["ClinicId"].setErrors(null);
      }
    }
    if (event !== "OT_OPERATION_THEATER") {
      this.sharedservice
        .getClinicList(
          "(locationtypeId eq 'CLINIC' or locationtypeId eq 'LABORETORY' or locationtypeId eq 'ROOM') ",
          "",
        )
        .then((response: any) => {
          this.ClinicOTLabDataComponent.setDataSource(response.value);
        });
      this.StoreShowAndRequired = false;
    }
    if (event == "OT_OPERATION_THEATER") {
      this.ClinicOTLabDataComponent.setDataSource(new Array());
      this.item.facilityId = "";
      this.StoreShowAndRequired = true;
      this.item.storeId = "";
      this.StoreDataComponent.setDataSource([]);
    }

    this.formGroup.updateValueAndValidity();
  }
  async selectfacilityId(event) {
    this.item.facilityId = event;
    this.sharedservice
      .getApplicationConfiguration(this.item.facilityId)
      .then((res) => {
        if (res) {
          this.item.rcAvailabilityDetails.fromTime = res.fromTime;
          this.item.rcAvailabilityDetails.toTime = res.toTime;
        }
      });
    this.getDepartment(event);
    if (this.item.calendarForId == "OT_OPERATION_THEATER") {
      this.getClinicByFacility(event);
      if (this.StoreShowAndRequired) await this.getStoreByFacility(event);
    }
  }

  selectdepartmentId(event) {
    this.item.departmentId = event;
    this.setFcility(event);
  }

  selectclinicId(event) {
    this.item.clinicId = event;
    this.getClinicName(this.item.clinicId);
  }
  selectconsultantId(event: { id?: string } | string | null) {
    if (event == null) {
      this.item.consultantId = "";
      return;
    }
    this.item.consultantId =
      typeof event === "object" && "id" in event && event.id != null
        ? event.id
        : String(event);
  }

  ////01-02-21////
  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      event.target.value = event.target.value;
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
          return false;
        } else {
          this.formGroup.controls[fcName].setErrors(null);
          return true;
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
        return false;
      }
    } catch {
      if (fcName) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
        return false;
      }
    }
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      /*-- invalid character, prevent input --*/
      event.preventDefault();
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromDate") this.item.fromDate = datevalue;
    else if (fieldName === "toDate") {
      // this.item.toDate = datevalue;
      this.item.toDate = this.datepipe.transform(datevalue);
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  getDepartment(id) {
    if (id != null) {
      this.sharedservice
        .getDepartmentList(
          "facilityId eq " + id,
          "id,name,displayName,facilityId",
        )
        .then((response: any) => {
          this.DepartmentDataComponent.setDataSource(response.value);
          if (response.value.length == 1)
            this.item.departmentId = response.value[0].id;
        });
    } else {
      this.DepartmentDataComponent.setDataSource(new Array());
    }
  }

  getStoreByFacility(id): Promise<void> {
    return new Promise((resolve, reject) => {
      if (id != null) {
        this.sharedservice
          .getAllStore(`facilityId eq ${id}`, "id,name,displayName,facilityId")
          .then((response: any) => {
            this.StoreDataComponent.setDataSource(response.value);
            this.cdRef.detectChanges();

            const selectedStore = response.value.find(
              (store) => store.id === this.item.storeId,
            );
            if (selectedStore) {
              this.item.storeId = selectedStore.id;
            }

            resolve(); //  Resolve after data is set
          })
          .catch((error) => reject(error)); //  Handle API errors
      } else {
        this.StoreDataComponent.setDataSource([]);
        this.cdRef.detectChanges();
        resolve(); // Still resolve if id is null
      }
    });
  }

  // getClinicByFacility(id) {
  //   if(id != null) {
  //     const SelectedFacilityData = this.FacilityDataComponent.dataSource.find(x => x.id === id);

  //     this.sharedservice.getAllClinic("(locationtypeId eq 'OPERATIONTHEATRE')", "id,name,displayName", true, "locationHierarchy")
  //       .then((response: any) => {
  //         const filteredData = response.value.filter((clinic: any) =>
  //           clinic.locationHierarchy?.locationChildId === SelectedFacilityData.locationId
  //         );
  //         this.ClinicOTLabDataComponent.setDataSource(filteredData);
  //       });
  //   }
  //   else {
  //     this.ClinicOTLabDataComponent.setDataSource(new Array());
  //   }
  // }

  getClinicByFacility(id): Promise<void> {
    return new Promise((resolve, reject) => {
      if (id != null) {
        const SelectedFacilityData = this.FacilityDataComponent.dataSource.find(
          (x) => x.id === id,
        );
        this.sharedservice
          .getAllClinic(
            "(locationtypeId eq 'OPERATIONTHEATRE')",
            "id,name,displayName",
            true,
            "locationHierarchy",
          )
          .then((response: any) => {
            const filteredData = response.value.filter(
              (clinic: any) =>
                clinic.locationHierarchy?.locationChildId ===
                SelectedFacilityData.locationId,
            );
            this.ClinicOTLabDataComponent.setDataSource(filteredData);
            resolve(); // ✅ Done setting
          })
          .catch((error) => reject(error));
      } else {
        this.ClinicOTLabDataComponent.setDataSource(new Array());
        resolve(); // still resolve to avoid hanging
      }
    });
  }

  setFcility(id) {
    var facility = this.DepartmentDataComponent.dataSource.find(
      (x) => x.id == id,
    ).facilityId;
    this.item.facilityId = facility;
  }

  getClinicName(clinic) {
    this.ClinicOTLabDataComponent.dataSource.forEach((element) => {
      if (element.id == clinic) {
        this.item.name = element.name;
      }
    });
  }

  /**
   * gc-mat-select binds mat-select to fControl only; [selected] does not update the UI.
   * Sync reactive controls after async loads (facility, department, clinic, store).
   */
  private patchResourceCalendarFormFromItem(): void {
    if (!this.item || !this.formGroup) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const storeVal =
      this.item.storeId && this.item.storeId !== emptyGuid
        ? this.item.storeId
        : "";
    const clinicVal =
      this.item.clinicId && this.item.clinicId !== emptyGuid
        ? this.item.clinicId
        : "";

    this.formGroup.patchValue(
      {
        CalendarFor: this.item.calendarForId,
        Facility: this.item.facilityId,
        DepartmenId: this.item.departmentId,
        ClinicId: clinicVal,
        Store: storeVal,
        ConsultantId: this.item.consultantId || "",
        Status: this.item.status,
        FromDate: this.item.fromDate,
        ToDate: this.item.toDate,
      },
      { emitEvent: false },
    );
    this.cdRef.detectChanges();
  }
}
