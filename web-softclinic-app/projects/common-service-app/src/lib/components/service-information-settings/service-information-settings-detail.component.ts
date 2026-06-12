import { Component, ElementRef, Input, OnInit, ViewChild } from "@angular/core";
import { ServicesInformationSettingModel } from '../../models/services-information-setting-model';
import { FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ServiceCategoryMasterService } from '../../services/service-category-master-service';
import { ConsentFormMasterService } from '../../services/consent-form-master-service';
import { UOMMasterService } from '../../services/uom-master-service';
import { ServicesService } from '../../services/services-service';
import { AppointmentRestrictionMasterService } from '../../services/appointment-restriction-master-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: "cmn-service-information-settings-detail",
  templateUrl: "./service-information-settings-detail.component.html",
  styleUrls: ["./service-information-settings-detail.component.scss"],
})
export class ServiceInformationSettingsDetailComponent {
  @ViewChild("DurationUomIdList", { static: true })
  private DurationUomIdListComponent: MatSelectComponent;
  weekdayslist = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  @Input() itemServiceInformationSetting: ServicesInformationSettingModel;
  @Input() ServiceInfoSettingformGroup: FormGroup;
  @Input() submitted: boolean;

  @ViewChild("consentFormIdList", { static: true })
  private consentFormIdListComponent: MatSelectComponent;
  @ViewChild('AppointmentRestrictionsList', { static: true })
  private AppointmentRestrictionsListComponent: MatSelectComponent;
  AppointmentRestrictionsdisabled: boolean = false;
  ConsentFormdisabled: boolean = false;
  WeekDaysListdisabled: boolean = false;

  DurationUomData: CommonDropdownModel[] = [];
  ConsentFormData: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  ServiceCategoryData: CommonDropdownModel[] = [];
  AppointmentRestrictionsData: CommonDropdownModel[] = [];
  constructor(private servicesService: ServicesService,
    private sharedService: SharedService,
    private serviceCategoryMasterService: ServiceCategoryMasterService,
    private consentFormMasterService: ConsentFormMasterService,
    private uomMasterService: UOMMasterService,
    private appointmentRestrictionMasterService: AppointmentRestrictionMasterService,
    public translationService: ResourceTranslationService
  ) {
  }
  get f() {
    return this.ServiceInfoSettingformGroup.controls;
  }
  onTextValueChange(field) {
    this.itemServiceInformationSetting[field.text] = field.value;
  }


  setDays = ["Tuesday", "Wednesday"];
  selected_Weekdays: string = "";
  onSelection(e, v) {
    this.selected_Weekdays = v.selected.map((item) => item.value);
  }
  IsPerformedOnSpecificDaysChanged(itemServicesInformationSetting, field) {
    if(field == "isPerformedOnSpecificDays") {
      this.itemServiceInformationSetting.isPerformedOnSpecificDays = !this.itemServiceInformationSetting.isPerformedOnSpecificDays;
      this.WeekDaysListdisabled = this.itemServiceInformationSetting.isPerformedOnSpecificDays;
      this.ConditionalValidation3();
      if(!this.WeekDaysListdisabled) {
        this.selected_Weekdays = "";
        this.itemServiceInformationSetting.weekDaysList = "";
      }
    }
  }

  ConditionalValidation1() {
    if(this.AppointmentRestrictionsdisabled == false) {
      //disabled
      this.ServiceInfoSettingformGroup.get("AppointmentRestrictions").setValidators([
        Validators.required,
      ]);
    } else if(this.AppointmentRestrictionsdisabled == true) {
      //enabled
      this.ServiceInfoSettingformGroup.get("AppointmentRestrictions").setValidators(
        null
      );
    }
    this.ServiceInfoSettingformGroup.get(
      "AppointmentRestrictions"
    ).updateValueAndValidity();
    this.ServiceInfoSettingformGroup.updateValueAndValidity();
  }
  ConditionalValidation2() {
    if(this.ConsentFormdisabled == false) {
      //disabled
      this.ServiceInfoSettingformGroup.get("ConsentForm").setValidators([
        Validators.required,
      ]);
    } else if(this.ConsentFormdisabled == true) {
      //enabled
      this.ServiceInfoSettingformGroup.get("ConsentForm").setValidators(null);
    }
    this.ServiceInfoSettingformGroup.get("ConsentForm").updateValueAndValidity();
    this.ServiceInfoSettingformGroup.updateValueAndValidity();
  }
  ConditionalValidation3() {
    if(this.WeekDaysListdisabled == true) {
      //disabled
      this.ServiceInfoSettingformGroup.get("WeekDaysList").setValidators([
        Validators.required,
      ]);
    } else if(this.WeekDaysListdisabled == false) {
      //enabled
      this.ServiceInfoSettingformGroup.get("WeekDaysList").setValidators(null);
    }
    this.ServiceInfoSettingformGroup.get("WeekDaysList").updateValueAndValidity();
    this.ServiceInfoSettingformGroup.updateValueAndValidity();
  }
  isConsentRequiredChanged(itemServicesInformationSetting, field) {
    if(field == "consentRequired") {
      this.itemServiceInformationSetting.consentRequired = !this.itemServiceInformationSetting.consentRequired;
      this.ConsentFormdisabled = this.itemServiceInformationSetting.consentRequired;
    //  this.ConditionalValidation2();
      if(!this.ConsentFormdisabled) {
        this.itemServiceInformationSetting.consentFormId = undefined;
      }

    }
  }
  isAppointmentRequiredChanged(itemServicesInformationSetting, field) {
    if(field == "appointmentRequired") {
      this.itemServiceInformationSetting.appointmentRequired = !this.itemServiceInformationSetting.appointmentRequired;
      this.AppointmentRestrictionsdisabled = this.itemServiceInformationSetting.appointmentRequired;
      //this.ConditionalValidation2();
      if(!this.AppointmentRestrictionsdisabled) {
        this.itemServiceInformationSetting.appointmentRestrictionsId = undefined;
      }
    }
  }
  ngOnInit() {
    this.WeekDaysListdisabled = this.itemServiceInformationSetting.isPerformedOnSpecificDays;
    this.AppointmentRestrictionsdisabled = this.itemServiceInformationSetting.appointmentRequired;
    this.ConsentFormdisabled = this.itemServiceInformationSetting.consentRequired;

    this.serviceCategoryMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        this.ServiceCategoryData = response.value;
      });
    this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
      this.ApplicableGenderData = response;
    });
    this.consentFormMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        // this.ConsentFormData = response.value;
        this.consentFormIdListComponent.setDataSource(response.value);
      });
    this.uomMasterService.fetchOdata("", "").then((response: any) => {
      // this.DurationUomData = response.value;
      this.DurationUomIdListComponent.setDataSource(response.value);
    });
    this.appointmentRestrictionMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        // this.AppointmentRestrictionsData = response.value;
        this.AppointmentRestrictionsListComponent.setDataSource(response.value);
      });
    this.ConditionalValidation3();
    this.ConditionalValidation2();
    // this.ConditionalValidation1();
  }
  onAppointmentRestrictionsSelection(id) {
    this.itemServiceInformationSetting.appointmentRestrictionsId = id;
  }
  onConsentFormSelection(id) {
    this.itemServiceInformationSetting.consentFormId = id;
  }
  ondurationUomSelection(id) {
    this.itemServiceInformationSetting.durationUomId = id;
  }

}
