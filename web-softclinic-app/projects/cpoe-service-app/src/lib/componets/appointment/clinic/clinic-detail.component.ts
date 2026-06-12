import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, Subject, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  catchError,
  merge,
  map,
} from "rxjs/operators";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import {
  availabilityslotwisedoctor,
  ClinicModel,
  doctorClinicInfo,
  DoctorData,
  WeekDayAvailableDoctorData,
} from "../../../models/clinic-model";
import { AppointmentSlotTypeService } from "../../../services/appointment-slot-type-service";
import { ClinicService } from "../../../services/clinic-service";
import { SharedService } from "../../../services/shared.service";
import { tr } from "date-fns/locale";
import { ResourceCalendar } from "../../../models/resource-calendar";
import {
  AvailabilityDetailsModel,
  availabilityslotTimings,
  weekdayslot,
} from "../../../models/availability-details-model";

@Component({
  selector: "psa-clinic-detail",
  templateUrl: "./clinic-detail.component.html",
  styleUrls: ["./clinic-detail.component.scss"],
})
export class ClinicDetailComponent implements OnInit {
  @ViewChild("Departmentlist", { static: true })
  public DepartmentlistComponent: MatSelectComponent;
  @ViewChild("FacilityList", { static: true })
  private FacilityListComponent: MatSelectComponent;

  locationDataList: CommonDropdownModel[] = [];
  ConsultantData: CommonDropdownModel[] = [];
  FacilityData: any = [];
  DepartmentData: any = [];

  item: ClinicModel;
  itemdoctorClinicInfo: doctorClinicInfo = new doctorClinicInfo();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    ClinicId: new FormControl("", Validators.required),
    DepartmentId: new FormControl("", Validators.required),
    Facility: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  doctorAvailablity = new FormGroup({
    WeekDay: new FormControl(),
    SlotType: new FormControl(),
    Doctor: new FormControl(),
  });
  doctorAvailablitysubmitted = false;
  disabledFacility: boolean = true;
  instance: NgbTypeahead;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  isEnableName: boolean = false;
  selectedClinicName: string = "";
  slotTypesData: any;
  monday: string = "";
  tuesday: string = "";
  wednesday: string = "";
  thursday: string = "";
  friday: string = "";
  saturday: string = "";
  sunday: string = "";
  modalWeekDays = [
    {
      id: "monday",
      // name: "Monday",
      name: (this.monday = this.translationService.translate("Common.Monday")),
      displayName: "Monday",
    },
    {
      id: "tuesday",
      // name: "Tuesday",
      name: (this.tuesday =
        this.translationService.translate("Common.Tuesday")),
      displayName: "Tuesday",
    },
    {
      id: "wednesday",
      // name: "Wednesday",
      name: (this.wednesday =
        this.translationService.translate("Common.Wednesday")),
      displayName: "Wednesday",
    },
    {
      id: "thursday",
      // name: "Thursday",
      name: (this.thursday =
        this.translationService.translate("Common.Thursday")),
      displayName: "Thursday",
    },
    {
      id: "friday",
      // name: "Friday",
      name: (this.friday = this.translationService.translate("Common.Friday")),
      displayName: "Friday",
    },
    {
      id: "saturday",
      // name: "Saturday",
      name: (this.saturday =
        this.translationService.translate("Common.Saturday")),
      displayName: "Saturday",
    },
    {
      id: "sunday",
      // name: "Sunday",
      name: (this.sunday = this.translationService.translate("Common.Sunday")),
      displayName: "Sunday",
    },
  ];
  filter: Filter = new Filter(1, 10);
  editResponse: ResourceCalendar[] = [];

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    private clinicService: ClinicService,
    private route: ActivatedRoute,
    private sharedservice: SharedService,
    private appointmentslottype: AppointmentSlotTypeService,
    private formValidationService: FormValidationService,
  ) {
    this.item = new ClinicModel();
    this.isEnableName = false;
    this.item.weekDayAvailableDoctorData =
      new Array<WeekDayAvailableDoctorData>();
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();

      // Blur the active element to trigger any pending change events
      const activeElement = document.activeElement as HTMLElement;
      if (activeElement && activeElement.blur) {
        activeElement.blur();
      }

      // Wait a moment for blur events to complete
      setTimeout(() => {
        let saveButton: HTMLElement | null = null;
        const modal = document.querySelector(".modal.show");
        if (modal) {
          saveButton = modal.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (!saveButton) {
          saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        }

        if (saveButton && !saveButton.hasAttribute('disabled')) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();

          const mockEvent = {
            target: saveButton,
            srcElement: saveButton,
            preventDefault: () => { },
            stopPropagation: () => { }
          };
          this.save(mockEvent as any);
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
    this.sharedservice
      .getfacilitylist("", "id,name,locationid,displayname")
      .then((response: any) => {
        this.FacilityData = response.value;
      });

    this.sharedservice
      .getDepartmentList("", "id,locationid,Facilityid,displayname")
      .then((response: any) => {
        this.DepartmentlistComponent.setDataSource(response.value);
        this.DepartmentlistComponent.selected =
          "00000000-0000-0000-0000-000000000000";
        this.DepartmentData = response.value;
      });

    this.sharedservice
      .getClinicList("locationtypeId eq 'CLINIC'", "")
      .then((response: any) => {
        this.locationDataList = response.value;
        if (this.item.clinicId) {
          const locationItem = this.locationDataList.find(
            (x) => x.id === this.item.clinicId,
          );
          if (locationItem) {
            this.selectedClinicName = locationItem.name;
          }
        }
      });

    // this.sharedservice.geConsultingDoctorList().then((response: any) => {
    //   this.ConsultantData = response;
    // });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.isEnableName = true;
        this.BindMultipleData(id).then(() => {
          this.AvailabilityDetailData();
          this.item.code = this.editResponse[0].code;
          this.item.clinicCode = this.editResponse[0].code;
          this.item.clinicId = this.editResponse[0].clinicId;
          this.item.locationId = this.editResponse[0].clinicId;
          this.item.departmentId = this.editResponse[0].departmentId;
          this.item.facilityId = this.editResponse[0].facilityId;
          this.item.name = this.editResponse[0].name;
          this.item.status = this.editResponse[0].status;
          this.formGroup.controls["Status"].setValue(this.item.status);
          this.editResponse.forEach((element) => {
            if (element.rcAvailabilityDetails) {
              var doctor: DoctorData = new DoctorData();
              element.rcAvailabilityDetails.rcAvailabilityTimings.forEach(
                (elementday) => {
                  elementday.slotTypes.forEach((elementslot) => {
                    doctor.id = element.consultantId;
                    if (element.consultantId) {
                      doctor.name = this.ConsultantData.find(
                        (x) => x.id == element.consultantId,
                      ).displayName;
                    }
                    this.item.weekDayAvailableDoctorData.filter(
                      (f) =>
                        f.day.toLowerCase() == elementday.day.toLowerCase(),
                    )[0].rcId = element.id;
                    this.item.weekDayAvailableDoctorData
                      .filter(
                        (f) =>
                          f.day.toLowerCase() == elementday.day.toLowerCase(),
                      )[0]
                      .slotType.filter(
                        (f) =>
                          f.slot.toLowerCase() ==
                          elementslot.name.toLowerCase(),
                      )[0]
                      .doctors.push(doctor);
                  });
                },
              );
            }
          });

          if (!this.selectedClinicName) {
            const locationItem = this.locationDataList.find(
              (x) => x.id === this.item.clinicId,
            );
            if (locationItem) {
              this.selectedClinicName = locationItem.name;
            }
          }
          this.BindDepartmentFacilityList();
        });
      } else {
        this.BindMasterData().then(() => {
          this.AvailabilityDetailData();
          this.item.status = "ACTIVE";
        });
      }
    });

    // this.sharedservice
    //   .getSlotType()
    //   .then((response: any) => {
    //     if(response) {
    //       this.slotTypesData = response;
    //       this.AvailabilityDetailData();
    //       this.route.params.subscribe((params) => {
    //         var id = params["id"];
    //         if(id) {
    //           this.isEnableName = true;
    //           this.clinicService
    //             .getById(id)
    //             .then((response: ResourceCalendar[]) => {
    //               this.editResponse = response;
    //               this.item.code = response[0].code;
    //               this.item.clinicCode = response[0].code;
    //               this.item.clinicId = response[0].clinicId;
    //               this.item.locationId = response[0].clinicId;
    //               this.item.departmentId = response[0].departmentId;
    //               this.item.facilityId = response[0].facilityId;
    //               this.item.name = response[0].name;

    //               response.forEach(element => {
    //                 if (element.rcAvailabilityDetails) {
    //                   var doctor: DoctorData = new DoctorData();
    //                   element.rcAvailabilityDetails.rcAvailabilityTimings.forEach(elementday => {
    //                     elementday.slotTypes.forEach(elementslot => {
    //                       doctor.id = element.consultantId;
    //                       if (element.consultantId) {
    //                         doctor.name = this.ConsultantData.find(x => x.id == element.consultantId).displayName;
    //                       }
    //                       this.item.weekDayAvailableDoctorData.filter(f => f.day.toLowerCase() == elementday.day.toLowerCase())[0].rcId = element.id;
    //                       this.item.weekDayAvailableDoctorData.filter(f => f.day.toLowerCase() == elementday.day.toLowerCase())[0].slotType.filter(f => f.slot.toLowerCase() == elementslot.name.toLowerCase())[0].doctors.push(doctor);
    //                     });
    //                   });
    //                 }
    //               });

    //               if(!this.selectedClinicName) {
    //                 const locationItem = this.locationDataList.find(
    //                   (x) => x.id === this.item.clinicId
    //                 );
    //                 if(locationItem) {
    //                   this.selectedClinicName = locationItem.name;
    //                 }
    //               }
    //               this.BindDepartmentFacilityList();
    //             });
    //         }
    //         else {
    //           this.item.status = "ACTIVE";
    //         }
    //       });
    //     }
    //   });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getSlotType(),
        this.sharedservice.geConsultingDoctorList(),
      ]).then(function (response: any) {
        current.slotTypesData = response[0];
        current.ConsultantData = response[1];
        resolve();
      });
    });
  }

  private BindMultipleData(clinciId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getSlotType(),
        this.clinicService.getById(clinciId),
        this.sharedservice.geConsultingDoctorList(),
      ]).then(function (response: any) {
        current.slotTypesData = response[0];
        current.editResponse = response[1];
        current.ConsultantData = response[2];
        resolve();
      });
    });
  }

  AvailabilityDetailData() {
    this.modalWeekDays.forEach((element) => {
      let slottypelist = new Array<availabilityslotwisedoctor>();
      if (this.slotTypesData != undefined) {
        this.slotTypesData.forEach((slot) => {
          slottypelist.push({
            id: slot.id,
            slot: slot.displayName,
            fromTime: slot.fromTime,
            toTime: slot.toTime,
            doctors: [],
          });
        });
      }
      this.item.weekDayAvailableDoctorData.push(<WeekDayAvailableDoctorData>{
        day: element.name,
        slotType: slottypelist,
      });
    });
  }

  adddoctorAvailablity() {
    this.doctorAvailablitysubmitted = true;
    if (this.doctorAvailablity.invalid) {
      return;
    }
    let objWeek = this.item.weekDayAvailableDoctorData.filter(
      (f) => f.day === this.itemdoctorClinicInfo.weekDay,
    );
    let objSlot = objWeek[objWeek.length - 1].slotType.filter(
      (f) => f.id === this.itemdoctorClinicInfo.slotType,
    );
    var name = this.ConsultantData.find(
      (x) => x.id === this.itemdoctorClinicInfo.doctor,
    ).displayName;
    if (
      objSlot[objSlot.length - 1]?.doctors?.filter(
        (x) => x.id == this.itemdoctorClinicInfo.doctor,
      ).length == 0
    ) {
      objSlot[objSlot.length - 1].doctors.push(<DoctorData>{
        id: this.itemdoctorClinicInfo.doctor,
        name: name,
        firstVisit: this.itemdoctorClinicInfo.firstVisit,
        followUpVisit: this.itemdoctorClinicInfo.followUpVisit,
        repeatVisit: this.itemdoctorClinicInfo.repeatVisit,
      });

      if (this.editResponse?.length > 0) {
        var rcobj = new ResourceCalendar();
        rcobj.clinicId = this.item.clinicId;
        rcobj.code = this.item.code;
        rcobj.departmentId = this.item.departmentId;
        rcobj.facilityId = this.item.facilityId;
        rcobj.consultantId = this.itemdoctorClinicInfo.doctor;
        rcobj.name = this.item.name;

        rcobj.status = "ACTIVE";

        var weekslot: weekdayslot = new weekdayslot();
        weekslot.day = this.itemdoctorClinicInfo.weekDay;
        var availslotTimings: availabilityslotTimings =
          new availabilityslotTimings();
        availslotTimings.name = objSlot[0].slot;
        weekslot.slotTypes = [];
        weekslot.slotTypes.push(availslotTimings);
        rcobj.rcAvailabilityDetails = new AvailabilityDetailsModel();
        rcobj.rcAvailabilityDetails.rcAvailabilityTimings = [];
        rcobj.rcAvailabilityDetails.rcAvailabilityTimings.push(weekslot);

        if (
          this.editResponse.filter(
            (x) =>
              x.consultantId === this.itemdoctorClinicInfo.doctor &&
              x.clinicId === this.item.clinicId,
          )?.length > 0
        ) {
          this.editResponse
            .filter(
              (x) =>
                x.consultantId === this.itemdoctorClinicInfo.doctor &&
                x.clinicId === this.item.clinicId,
            )[0]
            ?.rcAvailabilityDetails.rcAvailabilityTimings.push(weekslot);
        } else {
          this.editResponse.push(rcobj);
        }
      }
    }
  }

  canceldoctorAvailablity() {
    this.itemdoctorClinicInfo = new doctorClinicInfo();
  }

  onStatusChange(status) {
    this.item.status = status;
    this.formGroup.controls["Status"].setValue(this.item.status);
    if (this.item.status) {
      this.editResponse.forEach((ele) => {
        ele.status = this.item.status;
      });
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.locationDataList
            .filter(
              (v) => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1,
            )
            .slice(0, 10),
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      }),
    );
  };

  public onClinicNameBlur(event) {
    this.item.clinicId = event.target.value;
  }

  public onClinicNamechange(event) {
    // this.item.clinicId = event.item.name;
    this.item.clinicId = event.item.id;
    this.item.name = event.item.name;
    this.item.locationId = event.item.id;
    this.selectedClinicName = event.item.name;
    this.BindDepartmentFacilityList();
  }

  BindDepartmentFacilityList() {
    this.DepartmentlistComponent.clear();
    this.FacilityListComponent.clear();
    this.sharedservice
      .getLocationById(this.item.locationId)
      .then((responseLocation) => {
        this.item.code = responseLocation.code;
        const departmentData = this.DepartmentData.filter(
          (x) => x.locationId === responseLocation.parentId,
        );
        if (departmentData && departmentData.length > 0) {
          this.DepartmentlistComponent.setDataSource(this.DepartmentData);
          this.item.departmentId = departmentData[0].id;
          this.DepartmentlistComponent.selected = departmentData[0].id;

          const _facilityData = this.FacilityData.filter(
            (x) => x.id === departmentData[0].facilityId,
          );
          if (_facilityData && _facilityData.length > 0) {
            this.FacilityListComponent.setDataSource(this.FacilityData);
            this.item.facilityId = _facilityData[0].id;
            this.FacilityListComponent.selected = _facilityData[0].id;
          }
        } else {
          this.DepartmentlistComponent.setDataSource(this.DepartmentData);
          this.FacilityListComponent.setDataSource(this.FacilityData);
        }
        this.formGroup.patchValue(
          {
            Code: this.item.code,
            Facility: this.item.facilityId,
            DepartmentId: this.item.departmentId,
            // ClinicId: this.item.clinicId,
          },
          { emitEvent: false },
        );
      });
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
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.controls["Status"].setValue(this.item.status);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (
        this.editResponse?.length == 0 &&
        this.selectedClinicName !== this.item.clinicId
      ) {
        const matchingControl = this.formGroup.controls["ClinicId"];
        matchingControl.setErrors({ mustMatch: true });
        this.formGroup.updateValueAndValidity();
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      // if(this.item.status) {
      //   this.editResponse.forEach((ele) => {
      //     ele.status = this.item.status;
      //   });
      // }

      if (
        this.item.weekDayAvailableDoctorData === undefined ||
        this.item.weekDayAvailableDoctorData.length === 0
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Invaliddata"),
        );
      }
      var doctorAvailabileorNot = false;
      this.item.weekDayAvailableDoctorData.forEach((weekday) => {
        weekday.slotType.forEach((slotdetail) => {
          if (slotdetail.doctors.length > 0) {
            doctorAvailabileorNot = true;
          }
        });
      });

      if (doctorAvailabileorNot === false) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "showSuccessToast.Doctoravailability",
          ),
        );
        buttonElement.removeAttribute("disabled");
        return true;
      }

      this.item.clinicId = this.item.locationId;
      if (this.editResponse?.length > 0) {
        this.clinicService.update(this.editResponse).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate(
                "showSuccessToast.recordupdated",
              ),
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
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
        this.clinicService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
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

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["appointment/clinic"]);
  }

  get f() {
    return this.formGroup.controls;
  }

  get fgdoctor() {
    return this.doctorAvailablity.controls;
  }

  deletedoctorAvailability(
    doctorAvailability: any,
    slots: any,
    doctorindex: number,
  ) {
    if (this.editResponse && doctorAvailability.slotType) {
      // doctorAvailability.slotType.forEach(slotType => {
      //   if (slotType.doctors) {
      //     slotType.doctors.forEach(doc => {
      //       if (this.editResponse.find(f => f.consultantId == doc.id)?.id) {
      //         this.editResponse.find(f => f.consultantId == doc.id).status = 'DELETED';
      //       } else {
      //         this.editResponse.splice(this.editResponse.findIndex(f => f.consultantId == doc.id), 1);
      //       }
      //     });
      //   }
      // });
      var selectedDocIc = slots?.doctors[doctorindex]?.id;
      if (selectedDocIc) {
        //var duplicate = this.editResponse;
        var objchild = this.editResponse.filter(
          (f) => f.consultantId == selectedDocIc,
        )[0]?.rcAvailabilityDetails.rcAvailabilityTimings; //.filter(f => f.day === doctorAvailability.day);
        this.editResponse
          .filter((f) => f.consultantId == selectedDocIc)[0]
          ?.rcAvailabilityDetails?.rcAvailabilityTimings?.forEach((element) => {
            if (element.day === doctorAvailability.day) {
              var index = element.slotTypes.findIndex(
                (f) => f.name == slots.slot,
              );
              element.slotTypes.splice(index, 1);
            }
          });
        // var daySlotIndex = objchild.findIndex(f => f.slotTypes.find(f => f.name == slots.slot));
        // if(daySlotIndex >= 0) {
        //   this.editResponse.filter(f => f.consultantId == selectedDocIc)[0]?.rcAvailabilityDetails.rcAvailabilityTimings.filter(f => f.day === doctorAvailability.day).filter(x => x.slotTypes.find(f => f.name !== slots.slot));
        // }
      }
    }

    this.item.weekDayAvailableDoctorData
      .filter((f) => f === doctorAvailability)[0]
      .slotType.filter((f) => f === slots)[0]
      .doctors.splice(doctorindex, 1);
  }

  selectweekDay(event) {
    this.itemdoctorClinicInfo.weekDay = event;
  }

  selectserviceName(event) {
    this.selectserviceName = event;
  }

  selectDoctor(event) {
    this.itemdoctorClinicInfo.doctor = event?.id;
  }

  selectclinicId(event) {
    this.item.clinicId = event;
  }

  selectdepartmentId(event) {
    this.item.departmentId = event;
  }

  selectfacilityId(event) {
    this.item.facilityId = event;
  }

  selectslotType(event) {
    this.itemdoctorClinicInfo.slotType = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
