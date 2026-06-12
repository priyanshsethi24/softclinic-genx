import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from "pck-api";
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ApplicationConfigurationPatientAccountModel } from '../../models/application-configuration-patient-account';
import { ApplicationConfigurationPatientAccountService } from '../../services/application-configuration-patient-account';
import { FacilityService } from '../../services/facility-service';

@Component({
  selector: 'cmn-application-configuration-patientaccount',
  templateUrl: './application-configuration-patientaccount.component.html',
  styleUrls: ['./application-configuration-patientaccount.component.css']
})
export class ApplicationConfigurationPatientaccountComponent implements OnInit {

  @ViewChild("FacilityList", { static: true }) private FacilityListComponent: MatSelectComponent;

  facilityData: CommonDropdownModel[] = [];
  roundOffData: CommonDropdownModel[] = [];
  hospitalRequestData: CommonDropdownModel[] = [];
  item: ApplicationConfigurationPatientAccountModel = new ApplicationConfigurationPatientAccountModel();
  saveHideButton: boolean = false;
  editHideButton: boolean = false;
  saveHideButtonZero: boolean = false;
  cancelButtonZero: boolean = false;
  editHideButtonZero: boolean = false;
  saveHideButtonOne: boolean = false;
  editHideButtonOne: boolean = false;
  cancelButton: boolean = false;
  cancelButtonTwo: boolean = false;
  ApplicationAppointment: boolean = true;
  submitted = false;

  businessTimeReq: boolean = false;
  emergencyTimeReq: boolean = false;
  nightTimeReq: boolean = false;

  nightChargeDisable: boolean = true;
  emergencyChargeDisable: boolean = true;

  formGroup = new FormGroup({
    FacilityId: new FormControl("", Validators.required),
    currencyDecimal: new FormControl(null),
    roundOff: new FormControl(null),
    businessHourFromTime: new FormControl(null),
    businessHourToTime: new FormControl(null),
    nightFromTime: new FormControl(null),
    nightToTime: new FormControl(null),
    nightExtraCharge: new FormControl(null),
    nightHourCharge: new FormControl(null),
    nightHourChragePercent: new FormControl(null),
    emergencyFromTime: new FormControl(null),
    emergencyToTime: new FormControl(null),
    emergencyExtraCharge: new FormControl(null),
    emergencyHourCharge: new FormControl(null),
    emergencyHourChragePercent: new FormControl(null),
    isBillingClearance: new FormControl(null),
    hospitalRequested: new FormControl(null),
    patientRequested: new FormControl(null),
    isBedPatient: new FormControl(null),
  });

  constructor(private formValidationService: FormValidationService,
    private facilityService: FacilityService,
    public translationService: ResourceTranslationService,
    private applicationConfigurationPatientAccountService: ApplicationConfigurationPatientAccountService) { }

  ngOnInit(): void {
    this.facilityService.fetchOdata("", "").then((response: any) => {
      this.facilityData = response.value;
    });

    this.applicationConfigurationPatientAccountService.fetch_Enum("RoundOff").then((response: any) => {
      this.roundOffData = response;
    });
    this.applicationConfigurationPatientAccountService.fetch_Enum("HospitalRequest").then((response: any) => {
      this.hospitalRequestData = response;
      console.log(this.hospitalRequestData)
    });
  }

  onFacilityIdSelection(id) {
    this.item.facilityId = id;
    this.applicationConfigurationPatientAccountService.getApplicationConfiguration(this.item.facilityId).then((res) => {
      if (res) {
        if (res.nightHourCharge == '0') {
          res.nightHourCharge = undefined;
        }
        if (res.nightHourChragePercent == '0') {
          res.nightHourChragePercent = undefined;
        }
        if (res.emergencyHourCharge == '0') {
          res.emergencyHourCharge = undefined;
        }
        if (res.emergencyHourChragePercent == '0') {
          res.emergencyHourChragePercent = undefined;
        }
        if (res.businessHourFromTime == '00:00:00') {
          res.businessHourFromTime = undefined;
        }
        if (res.businessHourToTime == '00:00:00') {
          res.businessHourToTime = undefined;
        }

        if (res.nightFromTime == '00:00:00') {
          res.nightFromTime = undefined;
        }
        if (res.nightToTime == '00:00:00') {
          res.nightToTime = undefined;
        }

        if (res.emergencyFromTime == '00:00:00') {
          res.emergencyFromTime = undefined;
        }
        if (res.emergencyToTime == '00:00:00') {
          res.emergencyToTime = undefined;
        }
        this.item = res;


      }
      else {
        this.item = new ApplicationConfigurationPatientAccountModel();
        this.item.facilityId = id;
        this.item.isBedPatient = true;
      }
    })
  }

  onShowSacCodeInPrintChange(item) {
    this.item.showSacCodeInPrint = !item.showSacCodeInPrint;
  }

  EditButtonZero(event) {
    if (event) {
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

  cancelbuttonZero(event) {
    if (event) {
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

  changeSlotTime(event, field = '') {
    if (field == 'businessHourFromTime') {
      this.item.businessHourToTime = '';
      if (event.value != '') {
        this.businessTimeReq = true;
        this.formGroup.controls['businessHourToTime'].setErrors({ 'required': true });
      } else {
        this.businessTimeReq = false;
        this.formGroup.controls['businessHourToTime'].setErrors(null);
      }
      this.item[event.text] = event.value;
    }
    if (field == 'nightFromTime') {
      this.item.nightToTime = '';
      if (event.value != '') {
        this.nightTimeReq = true;
        this.formGroup.controls['nightToTime'].setErrors({ 'required': true });
      } else {
        this.nightTimeReq = false;
        this.formGroup.controls['nightToTime'].setErrors(null);
      }
      this.item[event.text] = event.value;
    }
    if (field == 'emergencyFromTime') {
      this.item.emergencyToTime = '';
      if (event.value != '') {
        this.emergencyTimeReq = true;
        this.formGroup.controls['emergencyToTime'].setErrors({ 'required': true });
      } else {
        this.emergencyTimeReq = false;
        this.formGroup.controls['emergencyToTime'].setErrors(null);
      }
      this.item[event.text] = event.value;
    }
    this.formGroup.updateValueAndValidity();
    if (event.value != '') {
      this.item[event.text] = event.value;
    }
  }

  checkboxTick(event, field) {
    if (field === "nightExtraCharge") {
      this.item.nightExtraCharge = !this.item.nightExtraCharge;
    }
    if (field === "isBillingClearance") {
      this.item.isBillingClearance = !this.item.isBillingClearance;
    }
    if (field === "isBedPatient") {
      this.item.isBedPatient = !this.item.isBedPatient;
    }
    if (field === "emergencyExtraCharge") {
      if ((event.target as HTMLInputElement).checked) {
        this.item.emergencyExtraCharge = true;
        //this.emergencyExtraReq = true;
        //this.formGroup.controls['emergencyHourCharge'].setErrors({ 'required': true });
        //this.formGroup.controls['emergencyHourChragePercent'].setErrors({ 'required': true });
        this.emergencyChargeDisable = false;
      } else {
        this.item.emergencyExtraCharge = false;
        //this.emergencyExtraReq = false;
        //this.formGroup.controls['emergencyHourCharge'].setErrors(null);
        //this.formGroup.controls['emergencyHourChragePercent'].setErrors(null);
        this.emergencyChargeDisable = true;
        this.item.emergencyHourCharge = '';
        this.item.emergencyHourChragePercent = '';
      }
      //this.formGroup.updateValueAndValidity();
    }
    if (field === "nightExtraCharge") {
      if ((event.target as HTMLInputElement).checked) {
        this.item.nightExtraCharge = true;
        //this.nightExtraReq = true;
        //this.formGroup.controls['nightHourCharge'].setErrors({ 'required': true });
        //this.formGroup.controls['nightHourChragePercent'].setErrors({ 'required': true });
        this.nightChargeDisable = false;
      } else {
        this.item.nightExtraCharge = false;
        //this.nightExtraReq = false;
        //this.formGroup.controls['nightHourCharge'].setErrors(null);
        //this.formGroup.controls['nightHourChragePercent'].setErrors(null);
        this.nightChargeDisable = true;
        this.item.nightHourCharge = '';
        this.item.nightHourChragePercent = '';
      }
      //this.formGroup.updateValueAndValidity();
    }
  }

  selectChangeHandler(event) {
    this.item.roundOff = event;
  }


  radioChange(event, field) {
    if (field == 'patientRequested') {
      this.item.patientRequested = event.value;
    }
    if (field == 'hospitalRequested') {
      this.item.hospitalRequested = event.value;
    }
  }

  onTextValueChange(event, field = '') {
    if (field == 'nightHourChragePercent') {
      if (event.value > 100) {
        this.formGroup.controls["nightHourChragePercent"].setErrors({ CustomError: true });
      } else {
        this.formGroup.controls["nightHourChragePercent"].setErrors(null);
      }
      this.formGroup.updateValueAndValidity();
    }
    this.item[event.text] = event.value;

    /*if (field.text == "maximumStock")
      this.onBlurEvent(field.value, "MaximumStock");
    if (field.text == "reorderLevel")
      this.onBlurEvent(field.value, "ReorderLevel");
    if (field.text == "reorderQuantity")
      this.onBlurEvent(field.value, "ReorderQuantity");
    if (field.text == "minimumStock")
      this.onBlurEvent(field.value, "MinimumStock");*/
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');



    if (this.item.businessHourFromTime > this.item.businessHourToTime) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.TimeValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.nightFromTime > this.item.nightToTime) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.TimeValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.emergencyFromTime > this.item.emergencyToTime) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.TimeValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.nightExtraCharge && !this.item.nightHourCharge && !this.item.nightHourChragePercent) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.ExtraChargeBlank")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.emergencyExtraCharge && !this.item.emergencyHourCharge && !this.item.emergencyHourChragePercent) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.ExtraChargeBlank")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.nightHourCharge && this.item.nightHourCharge != '' && this.item.nightHourChragePercent && this.item.nightHourChragePercent != '') {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.ExtraChargeValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.emergencyHourCharge && this.item.emergencyHourCharge != '' && this.item.emergencyHourChragePercent && this.item.emergencyHourChragePercent != '') {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ApplicationConfiguration.ExtraChargeValidation")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }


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
    }

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.id) {
        this.applicationConfigurationPatientAccountService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.submitted = false;
            this.item = new ApplicationConfigurationPatientAccountModel();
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
        this.applicationConfigurationPatientAccountService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.submitted = false;
            this.item = new ApplicationConfigurationPatientAccountModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

}
