import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  BedmasterModel,
  BedSpeOrAccDetailsModel,
  BedstatusModel,
} from "../../models/bedmaster-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { BedmasterService } from "../../services/bedmaster-service";
//import { BedSpecificationService } from '../../services/bedspecification-service';
import { BedclassService } from "../../services/bedclass-service";
import { CommonDropdownModel, Filter } from "pck-general-components";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import {
  FormValidationService,
  ResourceTranslationService,
  InlineEditableTableComponent,
  CommonMethod,
  MatSelectComponent,
} from "pck-general-components";
import { RejectedResponse, ErrorResponse } from "pck-api";
import { Observable, Subject, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  map,
  filter,
} from "rxjs/operators";
import { SharedService } from "../../services/SharedService";
import { BedSpecificationService } from "../../services/bedspecification-service";
import { CommonDropdownWithModuleIdModel } from "accounting-billing-service-app";
import { BedTypeMasterService } from "../../services/bedtypemaster-service";
@Component({
  selector: "ipd-bedmasterdetail",
  templateUrl: "./bedmasterdetail.component.html",
  styleUrls: ["./bedmasterdetail.component.scss"],
})
export class BedmasterdetailComponent implements OnInit {
  //item: BedmasterModel = new BedmasterModel();
  disabled = false;
  ShowFilter = true;
  showAll = true;
  dropdownSettings: IDropdownSettings = {};
  isEnableName: boolean = false;
  selectedBedNumber: string = "";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  consumableChargeTypedisabled: boolean = true;
  takeCharge: boolean = false;

  selectedLocation: string = "";
  @Input() itemBedStatus: BedstatusModel;
  @Input() bedmasterId: string;
  @Output() closeModal = new EventEmitter<any>();
  item: BedmasterModel;
  servicesList: any;
  serviceName: any;

  formGroup = new FormGroup({
    code: new FormControl(""),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    bedLocation: new FormControl(""),
    bedStatus: new FormControl("", Validators.required),
    //bedClassId: new FormControl("", Validators.required),
    bedClassId: new FormControl(null),
    bedType: new FormControl("", Validators.required),
    bedGender: new FormControl("", Validators.required),
    bedConsultant: new FormControl(null),
    sideBedId: new FormControl(null),
    telephoneNo: new FormControl(null),
    chargeable: new FormControl(""),
    bedChargeService: new FormControl(""),
    compulsoryPosting: new FormControl(""),
    chargeType: new FormControl(""),
    minHoursforBedchargeCal: new FormControl(
      null,
      Validators.pattern("^[0-9]+$"),
    ),
    gracePeriod: new FormControl(null, Validators.pattern("^[0-9]+$")),
    bedAllocation: new FormControl(null),
    includeInBedStatistics: new FormControl(null),
    ageLimitAllocation: new FormControl(null),
    dailyConsumableChargePosting: new FormControl(null),
    consumableChargeType: new FormControl(""),
    // specificationType: new FormControl("", Validators.required),
  });

  specificationformGroup = new FormGroup({
    specificationId: new FormControl(null),
    specificationType: new FormControl(null),
  });
  submitted = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "BEDMASTER";
  hourlyChargedisabled: boolean = true;
  showCreateButton: boolean = true;
  data: BedSpeOrAccDetailsModel[] = [];
  isApiInProgress: boolean = false;
  @ViewChild("specificationTable", { static: true })
  public specificationTable: InlineEditableTableComponent;
  @ViewChild("bedclassList", { static: false })
  public BedclassDetailComponent: MatSelectComponent;
  @ViewChild("sideBedList", { static: false })
  public sideBedList: MatSelectComponent;

  public errors: ErrorResponse[] = [];

  specificationTy: BedSpeOrAccDetailsModel = new BedSpeOrAccDetailsModel();

  SpecificationTypeData: any = [];
  locationDataList: CommonDropdownModel[] = [];
  //bedclassList: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  consultantList: CommonDropdownModel[] = [];
  //sideBedList: CommonDropdownModel[] = [];
  consumableChargeList: CommonDropdownModel[] = [];
  bedTypeList: any = [];
  specifyData: CommonDropdownModel[] = [];
  bedStatusList: CommonDropdownModel[] = [];
  LocationHierarcyids: any = [];

  constructor(
    private bedmasterService: BedmasterService,
    private bedtypemasterService: BedTypeMasterService,
    private bedclassService: BedclassService,
    private bedSpecificationService: BedSpecificationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    if (!this.item) {
      this.item = new BedmasterModel();
      this.item.status = "ACTIVE";
    }

    if (this.bedmasterId) {
      this.item.id = this.bedmasterId;
    }

    this.bedmasterService.fetch_Enum("BedStatus").then((response) => {
      this.bedStatusList = response;
    });

    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.consultantList = response;
      this.item.bedConsultant = response[0].id;
    });

    this.bedmasterService.fetchOdata("", "").then((response: any) => {
      this.sideBedList.setDataSource(response.value);
    });

    this.bedmasterService
      .fetch_Enum("ConsumableChargeType")
      .then((response) => {
        this.consumableChargeList = response;
      });

    // this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
    //   this.ApplicableGenderData = response;
    // });

    this.sharedService
      .fetch_Enum_From_CPOEService("AppointmentGender")
      .then((response) => {
        this.ApplicableGenderData = response;
      });

    this.bedtypemasterService.getBedTypeMasterRecords().then((response) => {
      this.bedTypeList = response;
    });

    // this.bedSpecificationService.fetchOdata("", "id,name,displayName,code,bedSpecificationType").then((response: any) => {
    //   this.SpecificationTypeData = response.value;
    // });

    this.sharedService
      .getLocationList("locationtypeId  eq 'BED'", "id,name,displayName,code")
      .then((response: any) => {
        this.locationDataList = response.value;
      });
    this.prepareDataSource();

    var id = this.item.id;
    if (id) {
      if (this.isApiInProgress) {
        return;
      }
      this.isApiInProgress = true;
      this.bedmasterService.getBedmaster(id).then((response) => {
        this.item = response;
        this.formGroup.patchValue({
          bedClassId: this.item.bedClassId,
          bedType: this.item.bedType,
          bedStatus: this.item.bedMasterStatusModel?.bedStatus,
          bedGender: this.item.bedGender,
          bedConsultant: this.item.bedConsultant,
          sideBedId: this.item.sideBedId,
        });

        if (response.bedMasterStatusModel === null || undefined) {
          this.item.bedMasterStatusModel = new BedstatusModel();
        }

        if (this.item.dailyConsumableChargePosting) {
          this.consumableChargeTypedisabled = false;
        } else {
          this.consumableChargeTypedisabled = true;
        }
        if (this.item.bedChargeService) {
          this.sharedService
            .fetchOdataServices("id eq " + this.item.bedChargeService, "name")
            .then((response) => {
              this.item.bedChargeServiceName = response.value[0]?.name;
            });
        }

        this.getfacilityid(this.item.locationId);
        this.isEnableName = true;
        this.specificationTable.bind(
          () =>
            new Promise((resolve) => {
              this.isApiInProgress = false;
              resolve(this.item.bedSpeOrAccDetailsModel);
            }),
        );
        if (this.item.chargeType === "Hourly") {
          this.hourlyChargedisabled = false;
        }
        this.specificationTable.refresh();
      });
    } else {
      this.item = new BedmasterModel();
      this.item.bedMasterStatusModel = new BedstatusModel();
      this.item.status = "ACTIVE";
      this.item.bedMasterStatusModel.bedStatus = "VACANT";
    }
  }

  public prepareDataSource() {
    this.specificationTable.validateRow = (row: BedSpeOrAccDetailsModel) => {
      var existingType = this.specificationTable.dataSource.data.filter(
        (x) => x.specificationId === row.specificationId,
      );
      if (existingType.length > 1) {
        return this.translationService.translate(
          "PatientOrder.OrderItemAddedValidation",
        );
      }
      return;
    };
    this.specificationTable.bind(
      () =>
        new Promise((resolve) => {
          if (this.isApiInProgress) {
            return;
          }
          this.isApiInProgress = true;
          this.BindMasterData().then(() => {
            this.item.bedSpeOrAccDetailsModel.forEach(
              (element: BedSpeOrAccDetailsModel) => {
                const relationinfo = this.SpecificationTypeData.find(
                  (x) => x.id === element.specificationId,
                );
                if (relationinfo) {
                  element.specificationName = relationinfo.displayName;
                }
              },
            );
          });
          this.isApiInProgress = false;
          resolve(this.item);
        }),
    );
    this.specificationTable.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.bedSpecificationService.fetchOdata(
          "",
          "id,name,displayName,code,bedSpecificationType",
        ),
        this.bedmasterService.fetch_Enum("BedSpecificationType"),
      ]).then(function (response: any) {
        current.SpecificationTypeData = response[0].value;
        current.specifyData = response[1];
        resolve();
      });
    });
  }

  onapplicableGenderSelection(event) {
    this.item.bedGender = event;
  }

  onbedstatusSelection(event) {
    this.item.bedMasterStatusModel.bedStatus = event;
  }

  onbedTypeSelection(event) {
    this.item.bedType = event;
  }

  // onDailyComsumption(item) {
  //   this.item.dailyConsumableChargePosting = !item.dailyConsumableChargePosting;
  // }

  onDailyComsumption(event) {
    this.item.dailyConsumableChargePosting =
      !this.item.dailyConsumableChargePosting;
    event.isexception = !event.isexception;

    if (event.isexception) {
      this.consumableChargeTypedisabled = false;
      this.takeCharge = true;
      this.formGroup
        .get("consumableChargeType")
        .setValidators([Validators.required]);
    } else {
      this.consumableChargeTypedisabled = true;
      this.takeCharge = false;
      this.formGroup.get("consumableChargeType").setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
    this.formGroup.markAllAsTouched();
  }

  onConsumableChargeSelection(event) {
    this.item.consumableChargeType = event;
  }

  onbedListSelection(event) {
    this.item.sideBedId = event;
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onConsultantSelection(event) {
    this.item.bedConsultant = event;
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
      this.item.bedSpeOrAccDetailsModel = this.getData();
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.chargeable && !this.item.bedChargeService) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "BedMaster.BedChargeServiceRequired",
          ),
        );
        (button as HTMLElement).removeAttribute("disabled");
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.id) {
        this.bedmasterService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
            );
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.bedmasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute("disabled");
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    ////this.router.navigate(["generalmaster/locations"]);
    this.closeModal.emit();
  }
  addvalues() {
    return name;
  }

  selectChangeHandler(event) {
    this.item.bedClassId = event;
  }

  onItemSelect(item: any) { }
  onTextValueChange(event) {
    this.item.minHoursforBedchargeCal = event.value;
  }
  onGraceValue(event) {
    this.item.gracePeriod = event.value;
  }
  onTelephone(event) {
    this.item.telephoneNo = event.value;
  }

  radioChange(val) {
    if (val === "Class") {
      this.formGroup.get("minHoursforBedchargeCal").setErrors(null);
      this.formGroup.get("gracePeriod").setErrors(null);
      this.hourlyChargedisabled = true;
    } else if (val === "Hourly") {
      this.formGroup
        .get("minHoursforBedchargeCal")
        .setValidators([Validators.required]);
      this.formGroup.get("gracePeriod").setValidators([Validators.required]);
      this.hourlyChargedisabled = false;
    }
    this.formGroup.updateValueAndValidity();
    this.formGroup.markAllAsTouched();
  }

  public additem() {
    this.specificationTable.addItem(this.specificationTy);
    this.specificationTy = new BedSpeOrAccDetailsModel();
  }

  public getData() {
    return this.specificationTable.dataSource.data;
  }

  public getDataBed() {
    return this.specificationTable.dataSource.data;
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if (this.errors && this.errors.length > 0) {
      var error = this.errors.find(
        (x) => x.field.indexOf("[" + rowIndex + "]." + fieldName) !== -1,
      );
      if (error) return error.message;
    }
    return "";
  }
  getLocationDetails(bedId) { }

  public onBedNumberBlur(event) {
    this.item.code = event.target.value;
    //alert(event.target.value);
    this.sharedService
      .geBedClassList("code eq " + this.item.code, "")
      .then((response) => {
        console.log(response);
        // this.selectedLocation = response.id;
        //alert(this.selectedLocation);
      });
  }
  public async onBedNumberchange(event) {
    this.item.code = event.item.code;
    this.item.name = event.item.name;
    this.item.locationId = event.item.id;
    await this.getfacilityid(event.item.id);
  }

  getfacilityid(id): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.getParentHierarcyName(id).then((response: any) => {
        this.item.bedLocationHierarcy = response.hierarchyStrnig;
        this.LocationHierarcyids = response.commondroplocationtype;
        var faclocid = this.LocationHierarcyids.find(
          (x) => x.locationTypeId == "FACILITY",
        );

        this.sharedService
          .getfacilitylist("locationId eq " + faclocid.id, "id")
          .then((res: any) => {
            this.bedclassService
              .fetchOdata("facilityId eq " + res.value[0].id, "")
              .then((responsedata: any) => {
                this.BedclassDetailComponent.setDataSource(responsedata.value);
                resolve();
              });
          });
      });
    });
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
              (v) =>
                v.name.toLowerCase().indexOf(term.toLowerCase()) > -1 ||
                ((v as any).code &&
                  (v as any).code.toLowerCase().indexOf(term.toLowerCase()) > -1),
            )
            .slice(0, 10),
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      }),
    );
  };

  onChargeSelection(item) {
    this.item.chargeable = !item.chargeable;
    this.conditionalValidationForDoctorCharge();
  }

  conditionalValidationForDoctorCharge() {
    if (this.item.chargeable) {
      // Apply the required validator
      this.formGroup
        .get("bedChargeService")
        ?.setValidators([Validators.required]);
    } else {
      // Clear the validators completely
      this.formGroup.get("bedChargeService")?.clearValidators();
    }
    // Update the form control state
    this.formGroup.get("bedChargeService")?.updateValueAndValidity();

    // Optionally, mark all controls as touched to trigger error messages
    // this.formGroup.markAllAsTouched();
  }

  onCompulsoryPosting(item) {
    this.item.compulsoryPosting = !item.compulsoryPosting;
  }

  onBedAllocation(item) {
    this.item.bedAllocation = !item.bedAllocation;
  }
  onStatistics(item) {
    this.item.includeInBedStatistics = !item.includeInBedStatistics;
  }

  getSpecificationData(row: any) {
    var data = this.SpecificationTypeData.find(
      (x) => x.id === row.specificationId,
    );
    if (data) {
      var datainfo = this.specifyData.find(
        (x) => x.id === data.bedSpecificationType,
      );
      row.specificationType = datainfo.displayName;
      return data.displayName;
    } else {
      return "";
    }
  }

  getSpecifyName(id: string) {
    if (id === undefined || this.SpecificationTypeData === undefined) return "";
    else {
      var data = this.SpecificationTypeData.find((x) => x.id === id);
      if (data) {
        return data.displayName;
      } else return "";
    }
  }

  searchServices = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term !== "" && term.toString().length < 3
          ? []
          : term === ""
            ? (this.item.bedChargeService = "")
            : new Promise((resolve, reject) => {
              this.BindServiceMasterData(term).then(() => {
                this.searching = false;
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList;
                else {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate("Common.NodataFound"),
                  );
                  return;
                }
              });
            }),
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      }),
    );

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.serviceSearchForIPD(term)]).then(
        (response: any) => {
          current.servicesList = [];
          const otherServices = response[0];
          otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
            element.displayName = "otherServices";
            element.moduleId = element.id;
            current.servicesList.push(element);
          });
          resolve();
        },
      );
    });
  }

  checkChargeble(serviceids): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getService(serviceids)]).then(
        function (response: any) {
          var servicesTenantMasterList = response[0];
          if (servicesTenantMasterList) {
            if (
              servicesTenantMasterList.serviceInformation &&
              servicesTenantMasterList.serviceInformation.serviceIds
            ) {
              var serviceTypeArray = JSON.parse(
                servicesTenantMasterList.serviceInformation.serviceIds,
              );
              var isChargable = serviceTypeArray
                ? serviceTypeArray.filter(
                  (x) => x.id.toString().toUpperCase() == "CHARGEABLE",
                )
                : [];
              if (isChargable.length == 0) {
                resolve(false);
              } else {
                resolve(true);
              }
            } else {
              resolve(false);
            }
          } else {
            resolve(false);
          }
        },
      );
    });
  }

  async onServiceSelectChange(event: any) {
    var found = await this.checkChargeble(event.item.id);
    if (!found) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.selectChargebleService"),
      );
      event = null;
      return;
    }

    this.item.bedChargeService = event.item.id;
    this.item.bedChargeServiceName = event.item.name;
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      const modals = document.querySelectorAll('.modal');
      if (modals.length > 0) {
        const lastModal = modals[modals.length - 1];
        const closeButton = lastModal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        } else {
          this.onBackClick();
        }
      } else {
        this.onBackClick();
      }
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const modals = document.querySelectorAll('.modal');
        let saveButton: HTMLElement = null;
        if (modals.length > 0) {
          const lastModal = modals[modals.length - 1];
          saveButton = lastModal.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (!saveButton) {
          saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (saveButton && !saveButton.hasAttribute('disabled')) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.key === "s") {
      event.preventDefault();
      const modals = document.querySelectorAll('.modal');
      let saveButton: HTMLElement = null;
      if (modals.length > 0) {
        const lastModal = modals[modals.length - 1];
        saveButton = lastModal.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (!saveButton) {
        saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (saveButton) {
        saveButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
