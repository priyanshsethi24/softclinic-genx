import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ApplicationConfigurationBedManageModel } from '../../models/application-configuration-bed-management';
import { ApplicationConfigurationBedManageService } from '../../services/application-configuration-bedmanage';
import { FacilityService } from '../../services/facility-service';
import { DischargeSummaryConfig } from '../../models/discharge-summary-model';
import { DischargeSummarySettingComponent } from '../general-configurations/discharge-summary-setting/discharge-summary-setting.component';
import { BillingprintsequenceComponent } from '../general-configurations/billingprintsequence/billingprintsequence.component';
import { BillingPrintSequence } from '../../models/Billing-Print-Sequence';

@Component({
  selector: 'cmn-application-configuration-bedmanagement',
  templateUrl: './application-configuration-bedmanagement.component.html',
  styleUrls: ['./application-configuration-bedmanagement.component.css']
})
export class ApplicationConfigurationBedmanagementComponent implements OnInit {

  @ViewChild("FacilityList", { static: true }) private FacilityListComponent: MatSelectComponent;
  @ViewChild("dischargeSetting", { static: true }) private DischargeSettingComponent: DischargeSummarySettingComponent;
  @ViewChild("BillingPrintSequence", { static: true }) private BillingPrintSequenceComponent: BillingprintsequenceComponent;
  item: ApplicationConfigurationBedManageModel = new ApplicationConfigurationBedManageModel();
  facilityData: CommonDropdownModel[] = [];
  chargeData: CommonDropdownModel[] = [];
  serviceData: CommonDropdownModel[] = [];

  saveHideButton: boolean = false;
  editHideButton: boolean = false;
  saveHideButtonZero: boolean = false;
  cancelButtonZero: boolean = false;
  editHideButtonZero: boolean = false;
  saveHideButtonOne: boolean = false;
  editHideButtonOne: boolean = false;
  editHideButtonDischarge: boolean = false;
  editHideButtonBilling: boolean = false;
  cancelButtonDischarge: boolean = false;
  cancelButtonBilling: boolean = false;
  saveHideButtonDisharge: boolean = false;
  saveHideButtonBilling: boolean = false;
  cancelButton: boolean = false;
  cancelButtonTwo: boolean = false;
  ApplicationAppointment: boolean = true;
  submitted = false;
  ApplicationColorcodeAppointment: boolean = true;
  ApplicationColorcode: boolean = true;
  serviceDisabled: boolean = true;
  isFeeRequired: boolean = false;
  dischargeSummaryItem: DischargeSummaryConfig;
  billingprintsequence: BillingPrintSequence;
  dischargeDetail: boolean = true;
  billingDetail: boolean = true;

  formGroup = new FormGroup({
    FacilityId: new FormControl("", Validators.required),
    bedTimeStart: new FormControl(null),
    bedTimeEnd: new FormControl(null),
    gracePeriod: new FormControl(null),
    blockingHour: new FormControl(null),
    retainBed: new FormControl(null),
    postHalfCharge: new FormControl(null),
    chargePattern: new FormControl(null),
    bedChargeTime: new FormControl(null),
    admissionFee: new FormControl(null),
    attendPass: new FormControl(null),
    visitorPass: new FormControl(null),
    vehiclePass: new FormControl(null),
    morningFrom: new FormControl(null),
    morningTo: new FormControl(null),
    afternoonFrom: new FormControl(null),
    afternoonTo: new FormControl(null),
    eveningFrom: new FormControl(null),
    admissionFeeService: new FormControl(null),
    eveningTo: new FormControl(null),
    DischargeSettingformGroup: new FormGroup({

    }),

    BillingPrintSequenceformGroup: new FormGroup({

    }),
  });

  DischargeSettingformGroup: FormGroup;

  BillingPrintSequenceformGroup: FormGroup;

  constructor(private formValidationService: FormValidationService,
    private facilityService: FacilityService,
    private applicationConfigurationBedManageService: ApplicationConfigurationBedManageService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.facilityService.fetchOdata("", "").then((response: any) => {
      this.facilityData = response.value;
    });

    this.applicationConfigurationBedManageService.fetch_Enum("BedFeeChargingPattern").then((response: any) => {
      this.chargeData = response;
    });

    this.applicationConfigurationBedManageService.getServiceData("status eq 'ACTIVE' and serviceTypeId eq b413df19-631c-4b03-810c-3d14e924e795", "*").then((response: any) => {
      this.serviceData = response.value;
    });


    this.item.bedChargeTime = '12:00';
  }

  selectedServices(values: any) {
    this.item.admissionFeeService = values;
  }

  EditButtonZero(event) {
    if(event) {
      this.saveHideButtonZero = true;
      this.editHideButtonZero = true;
      this.cancelButtonZero = true;
      this.ApplicationAppointment = false;
    } else {
      this.saveHideButtonZero = false;
      this.editHideButtonZero = false;
      this.cancelButtonZero = false;
      this.ApplicationAppointment = true;
    }
  }

  Edit(event) {
    if(event) {
      this.saveHideButton = true;
      this.editHideButton = true;
      this.cancelButton = true;
      this.ApplicationColorcodeAppointment = false;
    } else {
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.ApplicationColorcodeAppointment = true;

    }
  }

  EditDisharge(event) {
    if(event) {
      this.saveHideButtonDisharge = true;
      this.editHideButtonDischarge = true;
      this.cancelButtonDischarge = true;
      this.dischargeDetail = false;
    } else {
      this.saveHideButtonDisharge = false;
      this.editHideButtonDischarge = false;
      this.cancelButtonDischarge = false;
      this.dischargeDetail = true;
    }
  }

  EditBillingDisharge(event) {
    if(event) {
      this.saveHideButtonBilling = true;
      this.editHideButtonBilling = true;
      this.cancelButtonBilling = true;
      this.billingDetail = false;
    } else {
      this.saveHideButtonBilling = false;
      this.editHideButtonBilling = false;
      this.cancelButtonBilling = false;
      this.billingDetail = true;
    }
  }

  CancelBillingButton(event) {
    if(event) {
      this.saveHideButtonBilling = false;
      this.editHideButtonBilling = false;
      this.cancelButtonBilling = false;
      this.billingDetail = true;
    } else {
      this.saveHideButtonBilling = true;
      this.editHideButtonBilling = true;
      this.cancelButtonBilling = true;
      this.billingDetail = false;
    }
  }
  cancelDischarge(event) {
    if(event) {
      this.saveHideButtonDisharge = false;
      this.editHideButtonDischarge = false;
      this.cancelButtonDischarge = false;
      this.dischargeDetail = true;
    } else {
      this.saveHideButtonDisharge = true;
      this.editHideButtonDischarge = true;
      this.cancelButtonDischarge = true;
      this.dischargeDetail = false;
    }
  }

  cancelbuttonZero(event) {
    if(event) {
      this.saveHideButtonZero = false;
      this.editHideButtonZero = false;
      this.cancelButtonZero = false;
      this.ApplicationAppointment = true;
    } else {
      this.saveHideButtonZero = true;
      this.editHideButtonZero = true;
      this.cancelButtonZero = true;
      this.ApplicationAppointment = false;
    }
  }
  cancel(event) {
    if(event) {
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.ApplicationColorcodeAppointment = true;
    } else {
      this.cancelButton = true;
      this.editHideButton = true;
      this.saveHideButton = true;
      this.ApplicationColorcodeAppointment = false;
    }
  }

  changeSlotTime(event, field = '') {
    if(event.value != '') {
      this.item[event.text] = event.value;
    }
  }

  onTextValueChange(event) {
    this.item[event.text] = event.value;
  }

  checkboxTick(event, field) {
    if(field === "retainBed") {
      this.item.retainBed = !this.item.retainBed;
    }
    if(field === "postHalfCharge") {
      this.item.postHalfCharge = !this.item.postHalfCharge;
    }
    if(field === "admissionFee") {
      this.item.admissionFee = !this.item.admissionFee;

      if ((event.target as HTMLInputElement).checked) {
        this.serviceDisabled = false;
        this.isFeeRequired = true;
        this.formGroup.controls['admissionFeeService'].setErrors({ 'required': true });
      } else {
        this.serviceDisabled = true;
        this.isFeeRequired = false;
        this.formGroup.controls['admissionFeeService'].setErrors(null);
      }
      this.formGroup.updateValueAndValidity();
    }

    if(field === "attendPass") {
      this.item.attendPass = !this.item.attendPass;
    }
    if(field === "visitorPass") {
      this.item.visitorPass = !this.item.visitorPass;
    }
    if(field === "vehiclePass") {
      this.item.vehiclePass = !this.item.vehiclePass;
    }
  }
  selectChangeHandler(event) {
    this.item.chargePattern = event;
  }

  onFacilityIdSelection(id) {
    this.item.facilityId = id;
    if(this.DischargeSettingComponent) {
      this.DischargeSettingComponent.facilityId = id;
      this.BillingPrintSequenceComponent.facilityId = id;  // Pass down to child
      // this.DischargeSettingComponent.prepareDataSource();
      this.DischargeSettingComponent.tableComponent.refresh();
      this.BillingPrintSequenceComponent.tableComponent.refresh(); // Refresh the data
    }
    this.applicationConfigurationBedManageService.getApplicationConfiguration(this.item.facilityId).then((res) => {
      if(res) {
        if(res.gracePeriod == '0') {
          res.gracePeriod = undefined;
        }
        if(res.blockingHour == '0') {
          res.blockingHour = undefined;
        }
        if(res.bedTimeEnd == '00:00:00') {
          res.bedTimeEnd = undefined;
        }
        if(res.bedTimeStart == '00:00:00') {
          res.bedTimeStart = undefined;
        }

        if(res.eveningFrom == '00:00:00') {
          res.eveningFrom = undefined;
        }
        if(res.eveningTo == '00:00:00') {
          res.eveningTo = undefined;
        }

        if(res.afternoonFrom == '00:00:00') {
          res.afternoonFrom = undefined;
        }
        if(res.afternoonTo == '00:00:00') {
          res.afternoonTo = undefined;
        }

        if(res.morningFrom == '00:00:00') {
          res.morningFrom = undefined;
        }
        if(res.morningTo == '00:00:00') {
          res.morningTo = undefined;
        }
        if(res.admissionFeeService != null || undefined) {
          res.admissionFeeService = JSON.parse(res.admissionFeeService);
        }
        this.serviceDisabled = false;
        this.item = res;
      }
      else {
        this.item = new ApplicationConfigurationBedManageModel();
        this.item.facilityId = id;
        //this.item.isBedPatient = true;
      }
    })
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.item.morningFrom > this.item.morningTo) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.MorningValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.afternoonFrom > this.item.afternoonTo) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.AfternoonValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.eveningFrom > this.item.eveningTo) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.EveningValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(event) {
      this.saveHideButton = false;
      this.saveHideButtonZero = false;
      this.saveHideButtonOne = false;
      this.saveHideButtonDisharge = false;
      this.saveHideButtonBilling = false;
      this.editHideButton = false;
      this.editHideButtonZero = false;
      this.editHideButtonOne = false;
      this.editHideButtonDischarge = false;
      this.editHideButtonBilling = false;
      this.cancelButton = false;
      this.cancelButtonTwo = false;
      this.cancelButtonZero = false;
      this.cancelButtonDischarge = false;
      this.cancelButtonBilling = false;
      this.dischargeDetail = true;
      this.billingDetail = true;
    } else {
      this.saveHideButton = true;
      this.saveHideButtonZero = true;
      this.saveHideButtonOne = true;
      this.saveHideButtonDisharge = true;
      this.saveHideButtonBilling = true;
      this.editHideButtonOne = true;
      this.editHideButton = true;
      this.editHideButtonZero = true;
      this.editHideButtonDischarge = true;
      this.editHideButtonBilling = true;
      this.cancelButton = true;
      this.cancelButtonTwo = true;
      this.cancelButtonZero = true;
      this.cancelButtonDischarge = true;
      this.cancelButtonBilling = true;
      this.dischargeDetail = false;
      this.billingDetail = false;
    }

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }


      if(this.item.admissionFeeService) {
        if(this.item.admissionFeeService.length > 0) {
          this.item.admissionFeeService = JSON.stringify(
            this.item.admissionFeeService);
        }
        else {
          this.item.admissionFeeService = JSON.stringify("");
        }
      } else {
        this.item.admissionFeeService = JSON.stringify("");
      }

      if(this.item.id) {
        this.applicationConfigurationBedManageService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.submitted = false;
            this.item = new ApplicationConfigurationBedManageModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
            (button as HTMLElement).removeAttribute('disabled');
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.applicationConfigurationBedManageService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.submitted = false;
            this.item = new ApplicationConfigurationBedManageModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }
}
