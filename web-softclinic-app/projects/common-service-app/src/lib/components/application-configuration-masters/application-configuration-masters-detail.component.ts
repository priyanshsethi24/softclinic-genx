import { Component, OnInit, ViewChild, Input } from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { ApplicationConfigurationMasterModel } from "../../models/application-configuration-master-model";
import { ApplicationConfigurationMasterService } from "../../services/application-configuration-master-service";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  FormValidationService,
  MatSelectComponent,
  Filter,
} from "pck-general-components";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import { FacilityService } from "../../services/facility-service";
import { LocationService } from "../../services/location-service";
import { Observable, Subject, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  map,
} from "rxjs/operators";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/shared.service";
import { OutPatientAppointmentLaboratoryComponent } from "./out-patient-appointment-laboratory/out-patient-appointment-laboratory.component";

@Component({
  selector: "cmn-application-configuration-masters-detail",
  templateUrl: "./application-configuration-masters-detail.component.html",
  styleUrls: ["./application-configuration-masters-detail.component.scss"],
})
export class ApplicationConfigurationMastersDetailComponent implements OnInit {
  @ViewChild("FacilityList", { static: true })
  private FacilityListComponent: MatSelectComponent;
  @ViewChild("outpatientlab", { static: false })
  private outpatientlabcomponent: OutPatientAppointmentLaboratoryComponent;
  item: ApplicationConfigurationMasterModel =
    new ApplicationConfigurationMasterModel();
  facilityData: CommonDropdownModel[] = [];
  validationmark: boolean = false;
  editMode: boolean = false;
  @ViewChild("itemStocking", { static: false })
  public itemStocking: OutPatientAppointmentLaboratoryComponent;

  formGroup = new FormGroup({
    FacilityId: new FormControl("", Validators.required),
    ispatientappointment: new FormControl(null),
    followupDays: new FormControl(null, [Validators.maxLength(10)]),
    routineDays: new FormControl(null, [Validators.maxLength(10)]),
    durationDays: new FormControl(null, [Validators.maxLength(10)]),
    remarks: new FormControl(null),
    consultationTiming: new FormControl(null),
    count: new FormControl(null),
    ToTime: new FormControl("", Validators.required),
    FromTime: new FormControl("", Validators.required),
    cons: new FormControl(null),
    DefaultAppointmentSlot: new FormControl(null),
    ApplicationColorcodeAppointment: new FormGroup({
      confirmedCode: new FormControl(null),
      showCode: new FormControl(null),
      cancelledCode: new FormControl(null),
      bookedCode: new FormControl(null),
      noShowCode: new FormControl(null),
      startedCode: new FormControl(null),
      markCancellationCode: new FormControl(null),
      completedCode: new FormControl(null),
      visitClosedCode: new FormControl(null),
    }),
    ApplicationSchedularslot: new FormGroup({
      availbleCode: new FormControl(null),
      nonavailbleCode: new FormControl(null),
      holidayCode: new FormControl(null),
      elapsedCode: new FormControl(null),
      watingListCode: new FormControl(null),
    }),
    appointmentReminderdays: new FormControl(null, [this.reminderDaysValidator]),
  });

  IsVisiblestylePreConsultation: boolean = true;
  IsVisiblestylePostConsultation: boolean = false;
  IsVisiblestylePreService: boolean = true;
  IsVisiblestylePostService: boolean = true;
  ApplicationSchedularslot: boolean = true;
  ApplicationPrescriptionandConfiguration: boolean = true;
  ApplicationColorcodeAppointment: boolean = true;
  ApplicationAppointment: boolean = true;
  saveHideButton: boolean = false;
  editHideButton: boolean = false;
  saveHideButtonZero: boolean = false;
  cancelButtonZero: boolean = false;
  editHideButtonZero: boolean = false;
  saveHideButtonOne: boolean = false;
  editHideButtonOne: boolean = false;
  cancelButton: boolean = false;
  cancelButtonTwo: boolean = false;
  submitted = false;
  module: string = "OUTPATIENT_CONFIGURATION";
  defaultAppointmentSlotData: CommonDropdownModel[] = [];
  step = 0;
  filter = new Filter();

  editforPrescriptionand: boolean = false;
  saveforPrescriptionand: boolean = false;
  cancelforPrescriptionandButton: boolean = false;

  saveforAppoinmentReminder = false;
  cancelforAppoinmentReminder = false;
  editforAppoinmentReminder = false;
  ApplicationAppoinmentReminders = true;

  saveforBirthdayReminder = false;
  cancelforBirthdayReminder = false;
  editforBirthdayReminder = false;
  birthdayReminders = true;

  yesRadioButtonClick = true;


  constructor(private applicationconfigurationMasterService: ApplicationConfigurationMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private facilityService: FacilityService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.item.showTotalPrescription = true;
    this.item.showGenericName = true;
    this.item.capitalPrescription = true;
    this.facilityService.fetchOdata("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.item.status = "ACTIVE";

    this.item.isBirthdayReminder = true;
    this.radioBirthdayReminder("DoctorWise");

    this.item.isPostConsultation = "isPre";
    this.radioChange("isPre");

    this.item.isPreService = "isPreService";
    this.radioChangeService("isPreService");

    this.facilityService
      .fetch_Enum("DefaultAppointmentSlot")
      .then((response) => {
        this.defaultAppointmentSlotData = response;
      });

    var id = this.item.id;
    if (id) {
      this.applicationconfigurationMasterService
        .getApplicationConfiguration(id)
        .then((response) => {
          this.item = response;
          this.item.defaultAppointmentSlot = response.defaultAppointmentSlot;
        });
    }

    this.item.isBirthdayReminder = false;
  }

  selectChangeHandler(event) {
    this.item.defaultAppointmentSlot = event;
  }

  setStep(index: number) {
    this.step = index;
  }

  get f() {
    return this.formGroup.controls;
  }

  isroutinevisitChanged(item, field, isAutoSelectedValue = false) {
    if (field == "isApplicable") {
      if (!isAutoSelectedValue) this.item.isApplicable = !item.isApplicable;
    } else if (field === "genrateAppointment") {
      this.item.isConfirmationAppointment = !item.isConfirmationAppointment;
    }
  }

  autoFetchReferredByChanged(item) {
    this.item.autoFetchReferredBy = !item?.autoFetchReferredBy;
  }

  amountAppearInOtherOrderChanged(item) {
    this.item.amountAppearInOtherOrder = !item?.amountAppearInOtherOrder;
  }

  isSequentialFormChanged(item) {
    this.item.isSequentialForm = !item?.isSequentialForm;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "maximumStock")
      this.onBlurEvent(field.value, "MaximumStock");
    if (field.text == "reorderLevel")
      this.onBlurEvent(field.value, "ReorderLevel");
    if (field.text == "reorderQuantity")
      this.onBlurEvent(field.value, "ReorderQuantity");
    if (field.text == "minimumStock")
      this.onBlurEvent(field.value, "MinimumStock");
  }
  onBlurEvent(fcName, field: any) {
    var value1 = parseInt(fcName);
    if (value1 < 0) {
      this.formGroup.controls[field].setErrors({ CustomError: true });
      return;
    }
    var value = parseInt(fcName);
    if (value > 100 && field == "ReorderLevel") {
      this.formGroup.controls[field].setErrors({ maxlength: true });
      return;
    }
    if (value > 100 && field == "ReorderQuantity") {
      this.formGroup.controls[field].setErrors({ maxlength: true });
      return;
    }
    this.formGroup.updateValueAndValidity();
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  radioChange(val) {
    if (val === "isPre") {
      this.IsVisiblestylePreConsultation = true;
      this.IsVisiblestylePostConsultation = false;
    } else if (val === "isPost") {
      this.IsVisiblestylePostConsultation = true;
      this.IsVisiblestylePreConsultation = false;
    }

    this.item.isPostConsultation = val;
  }

  radioChangeService(val) {
    if (val === "isPreService") {
      this.IsVisiblestylePreService = true;
      this.IsVisiblestylePostService = false;
    } else if (val === "isPostService") {
      this.IsVisiblestylePostService = true;
      this.IsVisiblestylePreService = false;
    }
    this.item.isPreService = val;
  }

  changeSlotTime(field) {
    this.item[field.text] = field.value;
    this.formGroup.controls["FromTime"].setErrors(null);
    this.formGroup.controls["ToTime"].setErrors(null);
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.applicationconfigurationMasterService.colorsCode.subscribe((value) => {
      if (value != null || value != undefined) {
        this.item = value;
      } else {
        this.item = this.item;
      }
    });
    if (event) {
      this.saveHideButton = false;
      this.saveHideButtonZero = false;
      this.saveHideButtonOne = false;
      this.editHideButton = false;
      this.editHideButtonZero = false;
      this.editHideButtonOne = false;
      this.cancelButton = false;
      this.cancelButtonTwo = false;
      this.cancelButtonZero = false;
      this.saveforPrescriptionand = false;
      this.editforPrescriptionand = false;
      this.cancelforPrescriptionandButton = false;
      this.saveforAppoinmentReminder = false;
      this.cancelforAppoinmentReminder = false;
      this.editforAppoinmentReminder = false;
      this.saveforBirthdayReminder = false;
      this.cancelforBirthdayReminder = false;
      this.editforBirthdayReminder = false;

    } else {
      this.saveHideButton = true;
      this.saveHideButtonZero = true;
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.editHideButton = true;
      this.editHideButtonZero = true;
      this.cancelButton = true;
      this.cancelButtonTwo = true;
      this.cancelButtonZero = true;
      this.saveforPrescriptionand = true;
      this.saveforAppoinmentReminder = true;
      this.cancelforAppoinmentReminder = true;
      this.editforAppoinmentReminder = true;
      this.saveforBirthdayReminder = true;
      this.cancelforBirthdayReminder = true;
      this.editforBirthdayReminder = true;
    }

    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        buttonElement.removeAttribute("disabled");
        if (this.formGroup.controls["ApplicationAppointment"] != null &&
          this.formGroup.controls["ApplicationAppointment"].invalid == true
        ) {
        } else if (this.formGroup.controls["ApplicationAppoinmentReminders"] != null &&
          this.formGroup.controls["ApplicationAppoinmentReminders"].invalid ==
          true
        ) {
        } else if (this.formGroup.controls["birthdayReminders"] != null &&
          this.formGroup.controls["birthdayReminders"].invalid ==
          true
        ) {
        } else if (this.formGroup.controls["ApplicationColorcodeAppointment"] != null &&
          this.formGroup.controls["ApplicationColorcodeAppointment"].invalid ==
          true
        ) {
        } else if (this.formGroup.controls["ApplicationSchedularslot"] != null &&
          this.formGroup.controls["ApplicationSchedularslot"].invalid == true
        ) {
        }
        this.saveHideButton = true;
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.InvalidFormData")
        );
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      if (this.item.id) {
        this.applicationconfigurationMasterService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.editMode = false;
            this.submitted = false;
            this.item = new ApplicationConfigurationMasterModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
            buttonElement.removeAttribute("disabled");
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      } else {

        console.log("this.item", this.item);

        this.applicationconfigurationMasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.editMode = false;
            buttonElement.removeAttribute("disabled");
            this.submitted = false;
            this.item = new ApplicationConfigurationMasterModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }

  cancel(event) {
    if (event) {
      this.editMode = false;
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.ApplicationColorcodeAppointment = true;
    } else {
      this.editMode = true;
      this.cancelButton = true;
      this.editHideButton = true;
      this.saveHideButton = true;
      this.ApplicationColorcodeAppointment = false;
    }
  }

  cancelbutton(event) {
    if (event) {
      this.editMode = false;
      this.saveHideButtonOne = false;
      this.editHideButtonOne = false;
      this.cancelButtonTwo = false;
      this.ApplicationSchedularslot = true;
    } else {
      this.editMode = true;
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.cancelButtonTwo = true;
      this.ApplicationSchedularslot = false;
    }
  }

  cancelbuttonZero(event) {
    if (event) {
      this.editMode = false;
      this.saveHideButtonZero = false;
      this.editHideButtonZero = false;
      this.cancelButtonZero = false;
      this.ApplicationAppointment = true;
    } else {
      this.editMode = true;
      this.saveHideButtonZero = true;
      this.editHideButtonZero = true;
      this.cancelButtonZero = true;
      this.ApplicationAppointment = false;
    }
  }

  Edit(event) {
    if (event) {
      this.editMode = true;
      this.saveHideButton = true;
      this.editHideButton = true;
      this.cancelButton = true;
      this.ApplicationColorcodeAppointment = false;
    } else {
      this.editMode = false;
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.ApplicationColorcodeAppointment = true;
    }
  }

  EditButton(event) {
    if (event) {
      this.editMode = true;
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.cancelButtonTwo = true;
      this.ApplicationSchedularslot = false;
    } else {
      this.editMode = false;
      this.saveHideButtonOne = false;
      this.editHideButtonOne = false;
      this.cancelButtonTwo = false;
      this.ApplicationSchedularslot = true;
    }
  }

  EditButtonZero(event) {
    if (event) {
      this.editMode = true;
      this.saveHideButtonZero = true;
      this.editHideButtonZero = true;
      this.cancelButtonZero = true;
      this.ApplicationAppointment = false;
    } else {
      this.editMode = false;
      this.saveHideButtonZero = false;
      this.editHideButtonZero = false;
      this.cancelButtonZero = false;
      this.ApplicationAppointment = true;
    }
  }

  EditforBirthdayReminders(event) {
    if (event) {
      this.saveforBirthdayReminder = true;
      this.editforBirthdayReminder = true;
      this.cancelforBirthdayReminder = true;
      this.birthdayReminders = false;
    } else {
      this.saveforBirthdayReminder = false;
      this.editforBirthdayReminder = false;
      this.cancelforBirthdayReminder = false;
      this.birthdayReminders = true;
    }
  }


  cancelforBirthdayReminders(event) {
    if (event) {
      this.saveforBirthdayReminder = false;
      this.editforBirthdayReminder = false;
      this.cancelforBirthdayReminder = false;
      this.birthdayReminders = true;
    } else {
      this.saveforBirthdayReminder = true;
      this.editforBirthdayReminder = true;
      this.cancelforBirthdayReminder = true;
      this.birthdayReminders = false;
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.item = new ApplicationConfigurationMasterModel();
  }

  onFacilityIdSelection(id) {
    this.item.facilityId = id;
    this.applicationconfigurationMasterService
      .getApplicationConfiguration(this.item.facilityId)
      .then((res) => {
        if (res) {
          this.item = res;
          this.applicationconfigurationMasterService.colorsCode.next(this.item);
        } else {
          this.item = new ApplicationConfigurationMasterModel();
          this.item.facilityId = id;
          this.item.showTotalPrescription = true;
          this.item.showGenericName = true;
          this.item.capitalPrescription = true;
          this.item.isBirthdayReminder = true;
        }
      });
  }

  EditforPrescriptionand(event) {
    if (event) {
      this.saveforPrescriptionand = true;
      this.cancelforPrescriptionandButton = true;
      this.editforPrescriptionand = true;
      this.ApplicationPrescriptionandConfiguration = false;
    } else {
      this.saveforPrescriptionand = false;
      this.cancelforPrescriptionandButton = false;
      this.editforPrescriptionand = false;
      this.ApplicationPrescriptionandConfiguration = true;
    }
  }

  cancelforPrescriptionand(event) {
    if (event) {
      this.editforPrescriptionand = false;
      this.saveforPrescriptionand = false;
      this.cancelforPrescriptionandButton = false;
      this.ApplicationPrescriptionandConfiguration = false;
    } else {
      this.editforPrescriptionand = false;
      this.saveforPrescriptionand = true;
      this.cancelforPrescriptionandButton = true;
      this.ApplicationPrescriptionandConfiguration = true;
    }
  }

  EditforReminders(event) {
    if (event) {
      this.saveforAppoinmentReminder = true;
      this.cancelforAppoinmentReminder = true;
      this.editforAppoinmentReminder = true;
      this.ApplicationAppoinmentReminders = false;
    } else {
      this.saveforAppoinmentReminder = false;
      this.cancelforAppoinmentReminder = false;
      this.editforAppoinmentReminder = false;
      this.ApplicationAppoinmentReminders = true;
    }

  }

  cancelforReminders(event) {
    if (event) {
      this.editforAppoinmentReminder = false;
      this.saveforAppoinmentReminder = false;
      this.cancelforAppoinmentReminder = false;
      this.ApplicationAppoinmentReminders = true;
    } else {
      this.editforAppoinmentReminder = true;
      this.saveforAppoinmentReminder = true;
      this.cancelforAppoinmentReminder = true;
      this.ApplicationAppoinmentReminders = false;
    }
  }

  reminderDaysValidator(control: any): { [key: string]: boolean } | null {
    const value = control.value;

    if (value) {
      const uniqueValues = Array.from(new Set(value.split(',').map((item: string) => item.trim())));
      const invalidValues = uniqueValues.filter((item: string) => {
        const num = parseInt(item, 10);
        return isNaN(num) || num < 1 || num > 10;
      });
      if (invalidValues.length > 0) {
        return { invalidDays: true };
      }
      const updatedValue = uniqueValues.join(',');
      if (control.value !== updatedValue) {
        control.setValue(updatedValue, { emitEvent: false });
      }
    }

    return null;
  }

  onnumberValueChange(field: any) {
    this.item[field.text] = field.value;
  }

  radioBirthdayReminder(val) {
    if (val.value === 'true') {
      this.yesRadioButtonClick = false;
    } else {
      this.yesRadioButtonClick = true;
      this.item.sms = false;
      this.item.email = false;
      this.item.whatsapp = false;
    }
    this.item.isBirthdayReminder = val.value;
  }

  onSMSChange(event) {
    this.item.sms = (event.target as HTMLInputElement).checked;
  }

  onEmailChange(event) {
    this.item.email = (event.target as HTMLInputElement).checked;
  }

  onWhatsappChange(event) {
    this.item.whatsapp = (event.target as HTMLInputElement).checked;
  }
}
