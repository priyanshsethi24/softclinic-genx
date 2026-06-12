import { DatePipe } from "@angular/common";
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
} from "rxjs/operators";
import { BedtransferModel } from "../../models/bedtransfer-model";
import { Discharge } from "../../models/discharge-model";
import { BedclassService } from "../../services/bedclass-service";
import { BedtransferService } from "../../services/bedtransfer-service";
import { DischargeService } from "../../services/discharge-service";
import { SharedService } from "../../services/SharedService";

@Component({
  selector: "ipd-bed-transfer-detail",
  templateUrl: "./bed-transfer-detail.component.html",
  styleUrls: ["./bed-transfer-detail.component.css"],
})
export class BedTransferDetailComponent implements OnInit {
  @Output() closeModal = new EventEmitter<any>();
  @Input() item: BedtransferModel = new BedtransferModel();
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  formGroup: FormGroup;

  searchFailed = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  patientListData: any;
  patientData: any[] = [];
  submitted = false;
  isEnableName: boolean = false;

  transferData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  facilityḌata: any;
  wardDataAll: any;
  roomdataall: any;
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedclassList: CommonDropdownModel[] = [];
  bedlist: CommonDropdownModel[] = [];

  constructor(
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    private bedclassService: BedclassService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private dischargeService: DischargeService,
    public bedtransferService: BedtransferService,
    public commonmethod: CommonMethod,
    private cdRef: ChangeDetectorRef,
  ) { }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    const modalElement = document.querySelector(".modal.show");
    if (!modalElement) return;

    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = modalElement.querySelector(
        'button.btn-add.professional-btn[type="submit"]',
      ) as HTMLElement;
      if (saveButton) saveButton.click();
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toLowerCase() === "x"
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
  }

  async ngOnInit(): Promise<void> {
    console.log("item", this.item);
    this.BindFormGroup();
    if (this.item.patientId) {
      const val = this.item.patientName ?? "";
      // patientId control is used for the typeahead display (patient name)
      this.formGroup.controls["patientId"].setValue(val, { emitEvent: false });
      this.formGroup.updateValueAndValidity();
    }

    if (this.item.requestedDate) {
      this.isEnableName = true;
    } else {
      this.item.requestedDate = new Date();
      var _time = new Date();
      this.item.requestedTime =
        (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
        ":" +
        (_time.getMinutes() < 10
          ? "0" + _time.getMinutes()
          : _time.getMinutes());
    }

    await this.BindMaster();

    if (this.item.toWardId) {
      this.onWardSelection(this.item.toWardId);
    }
    if (this.item.toRoomId) {
      this.onRoomSelection(this.item.toRoomId);
    }
    if (this.item.toBedClassId) {
      await this.onBedClassSelect(this.item.toBedClassId);
    }
    this.patchBedTransferFormFromItem();

    if (this.item.toFacilityId && this.item.patientId) {
      this.GetPatientDetail(this.item.patientId);

      this.formGroup.controls["requestedDate"].disable();
      this.formGroup.controls["requestedTime"].disable();
      this.formGroup.controls["transferType"].disable();
      this.formGroup.controls["transferStatus"].disable();
      this.formGroup.controls["transferReason"].disable();
      this.formGroup.controls["facilityId"].disable();
      this.formGroup.controls["wardId"].disable();
      this.formGroup.controls["roomId"].disable();
      this.formGroup.controls["bedClassId"].disable();
      this.formGroup.controls["bedId"].disable();
      this.formGroup.controls["retainBed"].disable();
    } else {
      this.GetPatientDetail(this.item.patientId);

      this.formGroup.controls["requestedDate"].enable();
      this.formGroup.controls["requestedTime"].enable();
      this.formGroup.controls["transferType"].enable();
      this.formGroup.controls["transferStatus"].enable();
      this.formGroup.controls["transferReason"].enable();
      this.formGroup.controls["facilityId"].enable();
      this.formGroup.controls["wardId"].enable();
      this.formGroup.controls["roomId"].enable();
      this.formGroup.controls["bedClassId"].enable();
      this.formGroup.controls["bedId"].enable();
      this.formGroup.controls["retainBed"].enable();
    }
    this.formGroup.updateValueAndValidity();

    this.dischargeService.getAdmittedPatientList().then((response: any) => {
      var pateintIds = response.map((x) => x.patientId);
      this.getPatientData(pateintIds).then(() => {
        this.patientListData = [];
        response.forEach((element: Discharge) => {
          const patientinfo = this.patientData.find(
            (x) => x.id === element.patientId,
          );

          patientinfo.dob = this.commonmethod.CalculateAgeGender(
            patientinfo.dob,
            patientinfo.gender,
            false,
          );
          if (patientinfo) {
            element.patientName = patientinfo.displayName;
            element.patientCRcode = patientinfo.code;
            element.mobileNo = patientinfo.patientContactDetails[0]["mobileNo"];
            element.dob = patientinfo.dob;
            //element.gender = patientinfo.gender;
            element.pcode = patientinfo.code;
          }
          this.patientListData.push(response);
        });
      });
    });
  }

  /** gc-mat-select shows FormControl values only; keep item and form in sync. */
  private patchBedTransferFormFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const orEmpty = (v: any) =>
      v != null && String(v) !== "" && String(v) !== emptyGuid ? v : "";

    const facilityDest =
      this.item.toFacilityId ?? this.item.facilityId ?? "";

    this.formGroup.patchValue(
      {
        patientId: (this.item.patientName as string) ?? "",
        // requestedDate: this.item.requestedDate ?? "",
        requestedTime: this.item.requestedTime ?? "",
        transferType: orEmpty(this.item.transferType),
        transferStatus: orEmpty(this.item.transferStatus),
        transferReason: this.item.transferReason ?? "",
        facilityId: orEmpty(facilityDest),
        wardId: orEmpty(this.item.toWardId),
        roomId: orEmpty(this.item.toRoomId),
        bedClassId: orEmpty(this.item.toBedClassId),
        bedId: orEmpty(this.item.toBedId),
        retainBed: this.item.retainBed ?? false,
        declineReason: this.item.declineReason ?? "",
      },
      { emitEvent: false },
    );
    this.cdRef.detectChanges();
  }

  private getPatientData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintIds),
      ]).then(function (response: any) {
        current.patientData = response[0];
        resolve();
      });
    });
  }

  private BindMaster(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getfacilitylist(
          "",
          "id,name,displayName,locationId",
        ),
        this.sharedservice.getLocationListExpan(
          "status eq 'ACTIVE' && locationtypeId  eq 'ROOM'",
          "id,name,displayName",
          false,
          "locationHierarchy",
        ),
        // this.sharedservice.getLocationListExpan("status eq 'ACTIVE' && locationtypeId  eq 'WARD'", "id,name,displayName", false, 'locationHierarchy'),
        this.sharedservice.getLocationListExpan(
          "locationtypeId  eq 'WARD' and status eq 'ACTIVE'",
          "id,name,displayName",
          false,
          "locationHierarchy",
        ),
        this.sharedservice.fetch_Enum_Operationstatus("BedTransferType"),
        this.sharedservice.fetch_Enum_Operationstatus("BedRequestStatus"),
      ]).then(function (response) {
        current.hospitalComponent.setDataSource(response[0].value);
        current.facilityḌata = response[0].value;

        current.roomdataall = response[1].value;
        current.wardDataAll = response[2].value;
        current.transferData = response[3];
        if (!current.item.transferType) {
          current.item.transferType = current.transferData[0]?.["id"];
        }
        current.statusData = response[4];
        if (!current.item.transferStatus) {
          current.item.transferStatus = current.statusData[0]?.["id"];
        }

        if (current.item.toFacilityId) {
          current.onFacilitySelection(current.item.toFacilityId);
          current.getRoom(current.item.toWardId);
        }
        if (current.item.id) {
          current.item.transferStatus = "DECLINE";
        }

        // Handle facility-related logic after data is loaded
        if (current.item.facilityId) {
          var facility = current.facilityḌata.find(
            (x) => x.id == current.item.facilityId,
          );
          console.log("facility.locationId", facility?.locationId);
          if (facility) {
            current.getWard(facility.locationId);
          }
          current.bedclassService
            .fetchOdata("facilityId eq " + current.item.facilityId, "")
            .then((response: any) => {
              current.bedclassList = response.value;
              if (current.bedclassList.length == 1) {
                current.item.toBedClassId = current.bedclassList[0].id;
                current.onBedClassSelect(current.item.toBedClassId);
              } else {
                current.onBedClassSelect("");
              }
            });
        }

        current.patchBedTransferFormFromItem();
        resolve();
      });
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onTransferSelect(event) {
    this.item.transferType = event;
    this.formGroup.controls["transferType"].setValue(event ?? "", {
      emitEvent: false,
    });
  }

  onStatusSelect(event) {
    this.item.transferStatus = event;
    this.formGroup.controls["transferStatus"].setValue(event ?? "", {
      emitEvent: false,
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "requestedDate") {
      this.item.requestedDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    this.item.requestedTime = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onBedSelect(event) {
    this.item.toBedId = event;
    this.formGroup.controls["bedId"].setValue(event ?? "", {
      emitEvent: false,
    });
  }

  onChangeRetainBed(event) {
    this.item.retainBed = !this.item.retainBed;
  }

  // onFacilitySelection(event) {
  //   this.item.toFacilityId = event;
  //   var facility = this.facilityḌata.find(x => x.id == event);
  //   if(facility) {
  //     this.getWord(facility.locationId)
  //   }
  //   this.bedclassService.fetchOdata("status eq 'ACTIVE' && facilityId eq " + event, "").then((response: any) => {
  //     this.bedclassList = response.value;
  //     if(this.bedclassList.length == 1) {
  //       this.item.toBedClassId = this.bedclassList[0].id;
  //       this.onBedClassSelect(this.item.toBedClassId)
  //     }
  //   });
  // }

  // getWord(id: any) {
  //   this.wardData = this.wardDataAll ? this.wardDataAll.filter(x => x.locationHierarchy.locationChildId == id) : [];
  //   if(this.wardData.length == 1) {
  //     this.item.toWardId = this.wardData[0].id;
  //     this.getRoom(this.item.toWardId)
  //   }
  // }

  onFacilitySelection(event) {
    this.item.toFacilityId = event;
    this.item.facilityId = event;
    this.formGroup.controls["facilityId"].setValue(event ?? "", {
      emitEvent: false,
    });
    var facility = this.facilityḌata.find((x) => x.id == event);
    console.log("facility.locationId", facility.locationId);

    if (facility) {
      this.getWard(facility.locationId);
    }
    this.bedclassService
      .fetchOdata("facilityId eq " + event, "")
      .then((response: any) => {
        this.bedclassList = response.value;
        if (this.bedclassList.length == 1) {
          this.item.toBedClassId = this.bedclassList[0].id;
          this.onBedClassSelect(this.item.toBedClassId);
        } else {
          this.onBedClassSelect("");
        }
        this.patchBedTransferFormFromItem();
      });
  }

  getWard(id: any) {
    this.wardData = this.wardDataAll
      ? this.wardDataAll.filter(
        (x) => x.locationHierarchy.locationChildId == id,
      )
      : [];
    if (this.wardData.length == 1) {
      this.item.toWardId = this.wardData[0].id;
      this.getRoom(this.item.toWardId);
    } else {
      this.getRoom("");
    }
  }

  onWardSelection(event) {
    const previousWardId = this.item.toWardId;
    this.item.toWardId = event;
    this.formGroup.controls["wardId"].setValue(event ?? "", { emitEvent: false });
    if (event !== previousWardId) {
      this.item.toRoomId = "";
      this.item.toBedClassId = "";
      this.item.toBedId = "";
      this.roomData = [];
      this.bedclassList = [];
      this.bedlist = [];
      this.formGroup.controls["roomId"].setValue("", { emitEvent: false });
      this.formGroup.controls["bedClassId"].setValue("", { emitEvent: false });
      this.formGroup.controls["bedId"].setValue("", { emitEvent: false });
    }

    if (event) {
      this.getRoom(event);
      // Get bed classes for beds in the selected ward
      const wardRooms = this.roomdataall.filter(
        (x) => x.locationHierarchy.locationChildId == event,
      );
      const roomIds = wardRooms.map((x) => x.id);
      if (roomIds.length > 0) {
        this.sharedservice.getBedByRoomIds(roomIds).then((beds) => {
          const bedIds = beds.body.map((x) => x.locationParentId);
          if (bedIds.length > 0) {
            this.sharedservice
              .fetchOdataExpand(
                "locationId in (" + bedIds + ")",
                "bedClassId",
                false,
                "",
              )
              .then((response: any) => {
                const bedClassIds = [
                  ...new Set(
                    response.value.map((x) => x.bedClassId).filter((id) => id),
                  ),
                ];
                if (bedClassIds.length > 0) {
                  this.bedclassService
                    .fetchOdata(
                      "id in (" +
                      bedClassIds.map((id) => "'" + id + "'").join(",") +
                      ")",
                      "",
                    )
                    .then((bedClassResponse: any) => {
                      this.bedclassList = bedClassResponse.value;
                      this.patchBedTransferFormFromItem();
                    });
                }
              });
          }
        });
      }
    }
  }

  getRoom(id: any) {
    this.roomData = this.roomdataall
      ? this.roomdataall.filter(
        (x) => x.locationHierarchy.locationChildId == id,
      )
      : [];
    if (this.roomData.length == 1) {
      this.item.toRoomId = this.roomData[0].id;
    }
  }

  async onBedClassSelect(event) {
    this.item.toBedClassId = event;
    this.formGroup.controls["bedClassId"].setValue(event ?? "", {
      emitEvent: false,
    });
    if (event) {
      let query = "bedClassId eq " + event;
      /*  if(this.item.toRoomId) {
         query += " and locationId eq " + this.item.toRoomId;
       } */

      await this.sharedservice
        .fetchOdataExpand(query, "", false, "bedMasterStatusModel")
        .then((response: any) => {
          this.bedlist = [];
          response.value.forEach((element) => {
            if (
              element.bedMasterStatusModel.bedStatus == "VACANT" ||
              element.bedMasterStatusModel.bedMasterId == this.item.toBedId
            ) {
              var temp: CommonDropdownModel = new CommonDropdownModel();
              temp.id = element.id;
              temp.displayName = element.displayName;
              this.bedlist.push(temp);
            }
          });
          this.patchBedTransferFormFromItem();
        });
    } else {
      this.item.toBedId = "";
      this.bedlist = [];
      this.formGroup.controls["bedId"].setValue("", { emitEvent: false });
      this.patchBedTransferFormFromItem();
    }
  }

  onRoomSelection(event) {
    const previousRoomId = this.item.toRoomId;
    this.item.toRoomId = event;
    this.formGroup.controls["roomId"].setValue(event ?? "", { emitEvent: false });
    if (event !== previousRoomId) {
      this.item.toBedClassId = "";
      this.item.toBedId = "";
      this.bedclassList = [];
      this.bedlist = [];
      this.formGroup.controls["bedClassId"].setValue("", { emitEvent: false });
      this.formGroup.controls["bedId"].setValue("", { emitEvent: false });
    }

    if (event) {
      this.sharedservice.getBedByRoomIds([event]).then((beds) => {
        const bedIds = beds.body.map((x) => x.locationParentId);
        if (bedIds.length > 0) {
          this.sharedservice
            .fetchOdataExpand(
              "locationId in (" + bedIds + ")",
              "bedClassId,id,name,displayName,locationId",
              true,
              "bedMasterStatusModel",
            )
            .then((response: any) => {
              const bedClassIds = [
                ...new Set(
                  response.value.map((x) => x.bedClassId).filter((id) => id),
                ),
              ];
              if (bedClassIds.length > 0) {
                this.bedclassService
                  .fetchOdata(
                    "id in (" +
                    bedClassIds.map((id) => "'" + id + "'").join(",") +
                    ")",
                    "",
                  )
                  .then((bedClassResponse: any) => {
                    this.bedclassList = bedClassResponse.value;
                    this.patchBedTransferFormFromItem();
                  });
              }
            });
        }
      });
    }
  }

  BindFormGroup() {
    this.formGroup = new FormGroup({
      patientId: new FormControl(""),
      requestedDate: new FormControl("", Validators.required),
      requestedTime: new FormControl("", Validators.required),
      transferType: new FormControl("", Validators.required),
      transferStatus: new FormControl("", Validators.required),
      transferReason: new FormControl("", Validators.required),
      facilityId: new FormControl("", Validators.required),
      wardId: new FormControl("", Validators.required),
      roomId: new FormControl("", Validators.required),
      bedId: new FormControl("", Validators.required),
      bedClassId: new FormControl("", Validators.required),
      retainBed: new FormControl(""),
      declineReason: new FormControl(""),
    });
  }

  public onPatientChange(event) {
    this.item.admissionNo = event.item.code;
    this.item.admissionId = event.item.id;
    this.item.patientId = event.item.patientId;
    this.item.patientName = event.item.patientName;

    this.item.fromFacilityId = event.item.facilityId;
    this.item.fromWardId = event.item.wardId;
    this.item.fromRoomId = event.item.roomId;
    this.item.fromBedClassId = event.item.bedClassId;
    this.item.fromBedId = event.item.bedId;

    // patientId control is used only for display in typeahead
    this.formGroup.controls["patientId"].setValue(event.item.patientName ?? "", {
      emitEvent: false,
    });
    this.patchBedTransferFormFromItem();


    this.GetPatientDetail(this.item.patientId);
  }

  formatter(value: any) {
    if (value.patientName) return value.patientName;
    else return "";
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.patientListData[0]
            .filter(
              (v) =>
                v.patientName.toLowerCase().includes(term.toLowerCase()) ||
                v.code.includes(term.toLowerCase()) ||
                v.patientCRcode.toLowerCase().includes(term.toLowerCase()),
            )
            .slice(0, 10),
      ),
      //this.patientListData[0].filter(v => v.patientName.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),

      catchError(() => {
        this.searchFailed = true;
        return of([]);
      }),
    );
  };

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
      if (!this.item.patientId) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.MsgForSelectPatient"),
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      console.log("this.item heena", this.item);

      if (this.item.id) {
        this.bedtransferService.update(this.item).then(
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
        this.bedtransferService.create(this.item).then(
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
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
    }
  }

  onBackClick() {
    this.closeModal.emit();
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
          " Id eq '" + response["patientContactDetail"].countryId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            country = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = this.item.mobileNo + " ," + add;
        });

      this.sharedservice
        .getStateList(
          " Id eq '" + response["patientContactDetail"].countryId + "'",
          "",
        )
        .then((result: any) => {
          if (result.value != null && result.value.length > 0) {
            state = result.value[0].displayName;
            address = country + "," + state + "," + city;
          }

          add = street + "," + houseNumber + "," + location + "," + address;
          this.item.address = this.item.mobileNo + " ," + add;
        });

      this.sharedservice
        .getStatetViseCityList(
          " Id eq '" + response["patientContactDetail"].countryId + "'",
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

      // gc-patient-info renders `{firstName} {middleName} {lastName} / {displayCode}`,
      // so don't bake the UHID into firstName — keep them separated like every other detail screen.
      this.item.firstName = response["patregi"].firstName;
      this.item.lastName = response["patregi"].lastName;
      this.item.displayCode = response["patregi"].code;
      this.item.dob = response["patregi"].dob;
      this.item.gender = response["patregi"].gender;
      this.item.ageGender = this.commonmethod.CalculateAgeGender(
        this.item.dob,
        this.item.gender,
        true,
      );
      this.item.motherCrNo = (
        (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
      ).trim();
      this.item.mobileNo = response["patientContactDetail"].mobileNo;
      //this.item.AgeCalculate = response["patregi"].age;
      add = street + "," + houseNumber + "," + location + "," + address;

      this.item.address = this.item.mobileNo + " ," + add;
    });
  }
}
