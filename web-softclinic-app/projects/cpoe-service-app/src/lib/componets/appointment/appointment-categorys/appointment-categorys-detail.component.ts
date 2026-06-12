import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
} from "pck-general-components";
import { AppointmentCategoryMasterModel } from "../../../models/appointment-category-master-model";
import { AppointmentCategoryMasterService } from "../../../services/appointment-category-master-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "psa-appointment-categorys-detail",
  templateUrl: "./appointment-categorys-detail.component.html",
  styleUrls: ["./appointment-categorys-detail.component.scss"],
})
export class AppointmentCategorysDetailComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;

  item: AppointmentCategoryMasterModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    ApplicableGender: new FormControl("", Validators.required),
    ServiceGroup: new FormControl(null),
    ServiceName: new FormControl(null),
    FromAge: new FormControl(null),
    ToAge: new FormControl(null),
    IsDefault: new FormControl(null),
  });
  submitted = false;
  customValidation: boolean = false;
  module: string = "APPOINTMENT_CATEGORY_MASTER";
  extraChargedisabled: boolean = true;
  extraChargedisabled2: boolean = true;
  isAgeSpecificInCategorydisabled: boolean = true;

  ApplicableGenderData: CommonDropdownModel[] = [];
  serviceGroupData: CommonDropdownModel[];
  serviceData: CommonDropdownModel[];

  constructor(
    private AppointmentCategoryMasterService: AppointmentCategoryMasterService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService,
  ) {}

  ngOnInit() {
    this.sharedservice
      .fetch_Enum_From_CPOEService("AppointmentGender")
      .then((response) => {
        this.ApplicableGenderData = response;
      });
    this.sharedservice
      .getServicesList(" type eq 'servicegroup'", "")
      .then((response: any) => {
        this.serviceGroupData = response.value;
      });
    if (this.item && this.item.serviceGroupId) {
      this.selectserviceGroupData(this.item.serviceGroupId);
    }
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.AppointmentCategoryMasterService.getAppointmentCategoryMaster(
          id,
        ).then((response) => {
          this.item = response;
          this.item.applicableGender = this.item.applicableGender.trim();
          this.item.name = this.item.name.trim();
          this.item.code = this.item.code.trim();
          if (this.item.isDefault) {
            this.formGroup.controls["IsDefault"].setValue(true);
          }
          if (
            this.item.serviceGroupId !== "00000000-0000-0000-0000-000000000000"
          )
            this.getServisData(this.item.serviceGroupId);

          if (this.item.extraCharge == true) {
            this.extraChargedisabled = false;
          }

          if (this.item.isAgeSpecificInCategory == true) {
            this.isAgeSpecificInCategorydisabled = false;
          }

          if (
            this.item.serviceGroupId === "00000000-0000-0000-0000-000000000000"
          ) {
            this.item.serviceGroupId = "";
          }

          if (
            this.item.serviceMasterId === "00000000-0000-0000-0000-000000000000"
          ) {
            this.item.serviceMasterId = "";
          }

          this.ConditionalValidationService();
          this.ConditionalValidationAge();
          this.formGroup.patchValue(
            {
              ApplicableGender: this.item.applicableGender,
              ServiceGroup: this.item.serviceGroupId || "",
              ServiceName: this.item.serviceMasterId || "",
              FromAge: this.item.fromAge,
              ToAge: this.item.toAge,
            },
            { emitEvent: false },
          );
        });
      } else {
        this.item = new AppointmentCategoryMasterModel();
        this.item.status = "ACTIVE";
        this.ConditionalValidationService();
        this.ConditionalValidationAge();
      }
    });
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
            preventDefault: () => {},
            stopPropagation: () => {}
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

  get f() {
    return this.formGroup.controls;
  }

  onExtraChargeApplicableChange(item, field) {
    if (field == "extraCharge") {
      this.item.extraCharge = !item.extraCharge;
      this.extraChargedisabled = !item.extraCharge;
      if (!this.item.extraCharge) {
        this.item.serviceGroupId = "";
        this.item.serviceMasterId = "";
      }
      this.ConditionalValidationService();
    }
  }

  ConditionalValidationService() {
    if (this.item.extraCharge === true) {
      this.formGroup.get("ServiceGroup").setValidators([Validators.required]);
      this.formGroup.get("ServiceName").setValidators([Validators.required]);
    } else if (this.item.extraCharge === false) {
      this.formGroup.get("ServiceGroup").setValidators(null);
      this.formGroup.get("ServiceName").setValidators(null);
    }
    this.formGroup.get("ServiceGroup").updateValueAndValidity();
    this.formGroup.get("ServiceName").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onAgeSpecificCategoryChange(item, field) {
    if (field == "isAgeSpecificInCategory") {
      this.item.isAgeSpecificInCategory = !item.isAgeSpecificInCategory;
      this.isAgeSpecificInCategorydisabled = !item.isAgeSpecificInCategory;
      this.ConditionalValidationAge();
    }
  }

  ConditionalValidationAge() {
    if (this.isAgeSpecificInCategorydisabled == false) {
      /*--disabled--*/
      this.formGroup
        .get("FromAge")
        .setValidators([
          Validators.required,
          Validators.min(0),
          Validators.pattern("^[0-9.]*$"),
        ]);
      this.formGroup
        .get("ToAge")
        .setValidators([
          Validators.required,
          Validators.min(1),
          Validators.pattern("^[0-9.]*$"),
        ]);
    } else if (this.isAgeSpecificInCategorydisabled == true) {
      /*--enabled--*/
      this.item.fromAge = 0.0;
      this.item.toAge = 0.0;
      this.formGroup.get("FromAge").setValidators(null);
      this.formGroup.get("ToAge").setValidators(null);
    }
    this.formGroup.get("FromAge").updateValueAndValidity();
    this.formGroup.get("ToAge").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  isDefaultChanged(item, field) {
    if (field == "isDefault") {
      this.item.isDefault = !item.isDefault;
    }
  }

  onServiceGroupSelectedChange(event) {
    if (event != "") {
      this.sharedservice
        .getServicesList("type eq 'service' and servicegroupid eq " + event, "")
        .then((response: any) => {
          this.serviceData = response.value;
          this.item.serviceMasterId = "";
        });
    } else {
      this.serviceData = [];
    }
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
    const saveButton =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      if (!this.item.extraCharge) {
        this.item.serviceGroupId = "";
        this.item.serviceMasterId = "";
      }
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.id) {
        this.AppointmentCategoryMasterService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
            );
            this.customValidation = false;
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            this.customValidation = true;
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.AppointmentCategoryMasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            this.customValidation = false;
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute("disabled");
            this.customValidation = true;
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

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["appointment/appointment-category"]);
  }

  selectApplicableGender(event) {
    this.item.applicableGender = event;
  }

  selectserviceGroupData(id) {
    this.item.serviceGroupId = id;
    this.getServisData(id);
  }

  selectserviceData(event) {
    this.item.serviceMasterId = event;
  }

  changeAge() {
    this.formGroup.controls["FromAge"].setErrors(null);
    this.formGroup.controls["ToAge"].setErrors(null);
  }

  // public ngAfterViewInit(): void {
  //   this.content.nativeElement.focus();
  // }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (
      (field.text === "fromAge" || field.text === "toAge") &&
      this.customValidation
    )
      this.changeAge();
  }

  getServisData(id) {
    this.sharedservice
      .getServicesList("servicegroupid eq " + id + "", "")
      .then((response: any) => {
        this.serviceData = response.value;
      });
  }
}
