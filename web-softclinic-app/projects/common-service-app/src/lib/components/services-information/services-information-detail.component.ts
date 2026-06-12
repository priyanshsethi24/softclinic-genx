import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from "@angular/core";
import { ServicesInformationModel } from "../../models/services-information-model";
import { ServicesInformationService } from "../../services/services-information-service";
import { Router, ActivatedRoute } from "@angular/router";
import {
  FormGroup,
  Validators,
  FormBuilder,
} from "@angular/forms";
import {
  CommonDropdownModel,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { ServicesService } from "../../services/services-service";
import { ServicesInformationSettingModel } from "../../models/services-information-setting-model";
import { ServiceInformationConfigSettingsModel } from "../../models/service-information-config-settings-model";
import { ServiceCategoryMasterService } from '../../services/service-category-master-service';
import { BloodComponentMasterService } from '../../services/blood-component-master-service';
import { ApplicableVisitTypeMasterService } from '../../services/applicable-visit-type-master-service';
import { AppointmentRestrictionMasterService } from '../../services/appointment-restriction-master-service';
import { ConsentFormMasterService } from '../../services/consent-form-master-service';
import { UOMMasterService } from '../../services/uom-master-service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { SharedService } from '../../services/shared.service';
import { ServiceTariffsDetailComponent } from '../service-tariffs/service-tariffs-detail.component';

@Component({
  selector: "cmn-services-information-detail",
  templateUrl: "./services-information-detail.component.html",
  styleUrls: ["./services-information-detail.component.scss"],
})
export class ServicesInformationDetailComponent implements OnInit {
  @ViewChild("ServiceCategoryList", { static: true })
  private ServiceCategoryListComponent: MatSelectComponent;
  @ViewChild("ApplicableVisitTypeList", { static: false })
  private ApplicableVisitTypeListComponent: MatSelectComponent;
  @ViewChild("AssosiatedServiceDatalist", { static: false })
  private AssosiatedServiceDatalistComponent: MatSelectComponent;
  @ViewChild("BloodComponentDatalist", { static: true })
  private BloodComponentDatalistComponent: MatSelectComponent;
  @ViewChild('ApplicableList', { static: false })
  public ApplicableList: MatSelectComponent;
  weekdayslist = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  @ViewChild(ServiceTariffsDetailComponent, { static: false }) serviceTariff: ServiceTariffsDetailComponent;
  AppointmentRestrictionsData: CommonDropdownModel[] = [];
  @Input() item: ServicesInformationModel;
  @Input() itemServiceInformationSetting: ServicesInformationSettingModel;
  @Input()
  itemServiceInformationConfigSetting: ServiceInformationConfigSettingsModel;
  @Input() ServiceInfoformGroup: FormGroup;
  @Input() submitted: boolean;
  ConsentFormData: CommonDropdownModel[] = [];
  DurationUomData: CommonDropdownModel[] = [];
  ServiceData: CommonDropdownModel[] = [];
  ServiceCategoryData: CommonDropdownModel[] = [];
  BloodComponentData: CommonDropdownModel[] = [];
  AssosiatedServiceData: CommonDropdownModel[] = [];
  ApplicableVisitTypeData: CommonDropdownModel[] = [];
  ServiceOpVisitTypeData: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  private lastInserted: number[] = [];
  AppointmentRestrictionsdisabled: boolean = true;
  ConsentFormdisabled: boolean = true;
  WeekDaysListdisabled: boolean = true;
  selectForm: FormGroup;
  myForm: FormGroup;
  disabled = false;
  ShowFilter = true;
  showAll = true;
  limitSelection = false;
  cities: Array<any> = [];
  selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  selectedOptions = [];
  checkedValues = [];
  configservice: Array<any> = [];
  servicesData: any = [];
  toasttype: string = "toast-success";
  AssociatedServicedisabled: boolean = true;
  LimitedPeriodServicedisabled: boolean = true;
  _weekDaysList: string[] = [];
  BloodComponentdisabled: boolean;
  latestStatusOfOPVisitType: boolean;
  test: [];

  data: any;

  @Output() selectServisesdata: EventEmitter<{ item: any, itemSelect: any }> = new EventEmitter<any>();


  //@Input() TariffformGroup: FormGroup;
  // @Output() formGroupUpdate: EventEmitter<string,boolean> = new EventEmitter();
  @Output() formGroupUpdate: EventEmitter<{ item: any, itemSelect: any }> = new EventEmitter();
  constructor(private servicesInformationService: ServicesInformationService,
    public servicesService: ServicesService,
    private appointmentRestrictionMasterService: AppointmentRestrictionMasterService,
    private applicableVisitTypeMasterService: ApplicableVisitTypeMasterService,
    private bloodComponentMasterService: BloodComponentMasterService,
    private serviceCategoryMasterService: ServiceCategoryMasterService,
    private router: Router,
    private consentFormMasterService: ConsentFormMasterService,
    private formValidationService: FormValidationService,
    private fb: FormBuilder,
    private uomMasterService: UOMMasterService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private route: ActivatedRoute) { }
  // get f() {
  //   return this.ServiceInfoformGroup.controls;
  // }
  setDays = ["Tuesday", "Wednesday"];
  selected_Weekdays: string = "";
  onSelection(v) {
    this.selected_Weekdays = v.selected.map((item) => item.value);
  }

  ngOnInit() {
    this.item.isLimitedPeriodService = false;
    this.item.isAssociatedWithOthers = false;
    if(!this.item.isAssociatedWithOthers) {
      this.item.associatedServiceId = undefined;
    }
    this.AssociatedServicedisabled = this.item.isAssociatedWithOthers;
    this.LimitedPeriodServicedisabled = this.item.isLimitedPeriodService;

    this.route.params.subscribe((params) => {
      var id = params["id"];

      //this.onSelectServices(id);

    });

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,

    };
    this.selectedItems = [
      { item_id: 'CHARGEABLE', item_text: 'Chargeable' },
      { item_id: 'DEFAULTRENDERED', item_text: 'Default Rendered' }
    ];
    this.myForm = this.fb.group({
      config_service: [this.selectedItems],
    });
    this.appointmentRestrictionMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        this.AppointmentRestrictionsData = response.value;
      });
    this.consentFormMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        this.ConsentFormData = response.value;
      });
    this.uomMasterService.fetchOdata("", "").then((response: any) => {
      this.DurationUomData = response.value;
    });
    this.serviceCategoryMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        // this.ServiceCategoryData = response.value;
        this.ServiceCategoryListComponent.setDataSource(response.value);
      });
    this.servicesService.fetchOdata("", "")
      .then((response: any) => {
        this.ServiceData = response.value;
      });

    this.bloodComponentMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        //this.BloodComponentData = response.value;
        this.BloodComponentDatalistComponent.setDataSource(response.value);
      });
    this.servicesService.fetchOdata("", "")
      .then((response: any) => {
        // this.AssosiatedServiceData = response.value;
        this.AssosiatedServiceDatalistComponent.setDataSource(response.value);
      });


    this.applicableVisitTypeMasterService.fetchOdata("", "").then((response: any) => {
      this.ApplicableVisitTypeData = response.value;
      if(this.ApplicableVisitTypeListComponent) {
        this.ApplicableVisitTypeListComponent.setDataSource(response.value);
        //this.ApplicableVisitTypeListComponent.selected = this.ApplicableVisitTypeData.find(x => x.displayName.trim().toLocaleLowerCase() == "all").id;
      }
      //this.item.applicableVisitTypeId = this.ApplicableVisitTypeData.find(x => x.displayName.toLocaleLowerCase().trim() == "all").id;
      this.item.applicableVisitType = "Both (OP & IP)";
    });

    this.servicesService.fetch_Enum("ServiceList").then((response: any) => {
      this.servicesData = response;
    });

    // this.servicesService.fetch_Enum("ServiceList").then((response) => {


    // this.sharedService.fetch_Enum_From_PatientService("ApplicableVisitType").then((response) => {
    //   this.ApplicableVisitTypeData = response;
    //   this.item.applicableVisitType = "BOTH";
    // });

    this.servicesService.fetch_Enum('ServiceOpVisitType').then((response) => {
      this.ServiceOpVisitTypeData = response;
    });


    this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender").then((response) => {
      this.ApplicableGenderData = response;
      this.route.params.subscribe((params) => {
        var id = params["id"];
        if(!id) {
          if (this.ApplicableList)
            this.ApplicableList.selected = "BOTH";
          this.item.applicableGender = "BOTH";
          //this.item.applicableGender = this.ApplicableGenderData.find(x => x.displayName === "BOTH").displayName;
        } else {
          if (this.ApplicableList)
            this.ApplicableList.selected = this.item.applicableGender;
        }
      });
    });

    if(this.itemServiceInformationSetting && this.itemServiceInformationSetting.weekDaysList != undefined) {
      this.itemServiceInformationSetting.weekDaysList = JSON.parse(
        this.itemServiceInformationSetting.weekDaysList
      );
    }

    this.ConditionalValidation1();
    this.ConditionalValidation2();
    this.ConditionalValidation3();
    this.ConditionalValidation4();
    this.ConditionalValidation5();
  }
  onApplicableTypeSelection(id) {
    this.item.applicableVisitTypeId = id;

    if(this.servicesService.ServiceType === undefined) {
      return;
    }
    var applicableVisitType = this.ApplicableVisitTypeData.find(x => x.id === this.item.applicableVisitTypeId).name
    this.servicesService.AVType = applicableVisitType
    this.servicesService.getSOVStatus();
    this.latestStatusOfOPVisitType = this.servicesService.SOVType;
    if(this.latestStatusOfOPVisitType) {
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setValidators([Validators.required]);
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setErrors({ 'required': true });
    }
    else {
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setValidators(null);
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setErrors(null);
      this.item.serviceOpVisitTypeId = undefined;
    }
    this.ServiceInfoformGroup.updateValueAndValidity();
  }
  onServiceOpVisitTypeSelection(id) {
    this.item.serviceOpVisitTypeId = id;
  }
  onServiceCategoryIdSelection(id) {
    this.item.serviceCategoryId = id;
  }
  // onItemDeSelect(item: any) {
  //   this.onItemSelect(item, false)
  // }
  onItemSelect(item: any, select: boolean) {
    if(item.displayName != undefined) {
      if (item.displayName.toLowerCase() === 'service deposit required' && select === true) {
        this.servicesService.ServiceDipositeDisable = true;
        this.formGroupUpdate.emit({ item: item.displayName.toLowerCase(), itemSelect: select });
      }
      else if (item.displayName.toLowerCase() === 'security deposit required' && select === true) {
        this.servicesService.SecurityDipositeDisable = true;
        this.formGroupUpdate.emit({ item: item.displayName.toLowerCase(), itemSelect: select });
      }
      else {
        if (item.displayName.toLowerCase() === 'service deposit required' && select === false) {
          this.servicesService.ServiceDipositeDisable = false;
          this.formGroupUpdate.emit({ item: item.displayName.toLowerCase(), itemSelect: select });
        }
        else {
          this.servicesService.SecurityDipositeDisable = false;
          this.formGroupUpdate.emit({ item: item.displayName.toLowerCase(), itemSelect: select });
        }
      }
      this.selectServisesdata.emit(this.item.serviceIds);
    }
  }
  handleReset() {
    this.myForm.get("city").setValue([]);
  }
  onBloodComponentSelection(id) {
    this.item.bloodComponentId = id;
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.ServiceInfoformGroup.controls[fcName].setErrors({ 'incorrect': true });
    } else {
      if ((new Date(inputDate).getFullYear().toString().length != 4)) {
        this.ServiceInfoformGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        this.ServiceInfoformGroup.controls[fcName].setErrors(null);
      }
    }
  }

  onassociatedServicSelection(id) {
    this.item.associatedServiceId = id;

  }
  isAppointmentRequiredChanged(itemServicesInformationSetting, field) {
    if(field == "appointmentRequired") {
      this.itemServiceInformationSetting.appointmentRequired = !itemServicesInformationSetting.appointmentRequired;
      this.AppointmentRestrictionsdisabled = !itemServicesInformationSetting.appointmentRequired;
      this.ConditionalValidation1();
    }
  }
  isConsentRequiredChanged(itemServicesInformationSetting, field) {
    if(field == "consentRequired") {
      this.itemServiceInformationSetting.consentRequired = !itemServicesInformationSetting.consentRequired;
      this.ConsentFormdisabled = !itemServicesInformationSetting.consentRequired;
      this.ConditionalValidation2();
    }
  }
  // IsPerformedOnSpecificDaysChanged(itemServicesInformationSetting, field) {
  //   if(field == "isPerformedOnSpecificDays") {
  //     this.itemServiceInformationSetting.isPerformedOnSpecificDays = !itemServicesInformationSetting.isPerformedOnSpecificDays;
  //     this.WeekDaysListdisabled = !itemServicesInformationSetting.isPerformedOnSpecificDays;
  //     this.ConditionalValidation3();
  //   }
  // }
  IsPerformedOnSpecificDaysChanged(itemServicesInformationSetting, field) {
    if(field == "isPerformedOnSpecificDays") {
      this.itemServiceInformationSetting.isPerformedOnSpecificDays = !this.itemServiceInformationSetting.isPerformedOnSpecificDays;
      this.WeekDaysListdisabled = this.itemServiceInformationSetting.isPerformedOnSpecificDays;
      this.ConditionalValidation3();
    }
  }
  isLimitedPeriodServiceChanged(item, field) {
    if(field == "isLimitedPeriodService") {
      this.item.isLimitedPeriodService = !this.item.isLimitedPeriodService;
      this.LimitedPeriodServicedisabled = !this.item.isLimitedPeriodService;
      this.ConditionalValidation4();
    }
  }

  AssociatedWithOthersChanged(item, field) {
    if(field == "isAssociatedWithOthers") {
      this.item.isAssociatedWithOthers = !this.item.isAssociatedWithOthers;
      this.AssociatedServicedisabled = this.item.isAssociatedWithOthers;

      if(!this.item.isAssociatedWithOthers) {
        this.item.associatedServiceId = undefined;
      }
      // this.ConditionalValidation5();
    }
  }
  ConditionalValidation3() {
    if(this.WeekDaysListdisabled == false) {
      //disabled
      this.ServiceInfoformGroup.get("WeekDaysList").setValidators([
        Validators.required,
      ]);
    } else if(this.WeekDaysListdisabled == true) {
      //enabled
      this.ServiceInfoformGroup.get("WeekDaysList").setValidators(null);
    }
    this.ServiceInfoformGroup.get("WeekDaysList").updateValueAndValidity();
    this.ServiceInfoformGroup.updateValueAndValidity();
  }
  ConditionalValidation5() {
    if(this.AssociatedServicedisabled == false) {
      //disabled
      this.ServiceInfoformGroup.get("AssociatedService").setValidators([
        Validators.required,
      ]);
    } else if(this.AssociatedServicedisabled == true) {
      //enabled
      this.ServiceInfoformGroup.get("AssociatedService").setValidators(null);
    }
    this.ServiceInfoformGroup.get("AssociatedService").updateValueAndValidity();
    this.ServiceInfoformGroup.updateValueAndValidity();
  }
  ConditionalValidation1() {
    if(this.AppointmentRestrictionsdisabled == false) {
      //disabled
      this.ServiceInfoformGroup.get("AppointmentRestrictions").setValidators([
        null
      ]);
    } else if(this.AppointmentRestrictionsdisabled == true) {
      //enabled
      this.ServiceInfoformGroup.get("AppointmentRestrictions").setValidators(
        null
      );
    }
    this.ServiceInfoformGroup.get(
      "AppointmentRestrictions"
    ).updateValueAndValidity();
    this.ServiceInfoformGroup.updateValueAndValidity();
  }
  ConditionalValidation2() {
    if(this.ConsentFormdisabled == false) {
      //disabled
      this.ServiceInfoformGroup.get("ConsentForm").setValidators([
        Validators.required,
      ]);
    } else if(this.ConsentFormdisabled == true) {
      //enabled
      this.ServiceInfoformGroup.get("ConsentForm").setValidators(null);
    }
    this.ServiceInfoformGroup.get("ConsentForm").updateValueAndValidity();
    this.ServiceInfoformGroup.updateValueAndValidity();
  }

  ConditionalValidation4() {
    if(this.LimitedPeriodServicedisabled == false) {
      //disabled
      this.ServiceInfoformGroup.get("FromDateAndTime").setValidators([
        Validators.required,
      ]);
      this.ServiceInfoformGroup.get("ToDateAndTime").setValidators([
        Validators.required,
      ]);
    } else if(this.LimitedPeriodServicedisabled == true) {
      //enabled
      this.ServiceInfoformGroup.get("FromDateAndTime").setValidators(null);
      this.ServiceInfoformGroup.get("ToDateAndTime").setValidators(null);
    }
    this.ServiceInfoformGroup.get("FromDateAndTime").updateValueAndValidity();
    this.ServiceInfoformGroup.get("ToDateAndTime").updateValueAndValidity();
    this.ServiceInfoformGroup.updateValueAndValidity();
  }

  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
  onServiceCategoryDataSelection(event) {
    this.item.serviceCategoryId = event;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }


  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.ServiceInfoformGroup.markAllAsTouched();

    this.submitted = true;
    // if(this.formGroup.invalid) {
    //   (button as HTMLElement).removeAttribute('disabled');
      return;
    // }
    if(this.item.checked == true) {
      this.item.status = "ACTIVE";
    } else {
      this.item.status = "INACTIVE";
    }
    this.itemServiceInformationSetting.serviceId = this.item.serviceId;
    if(this.item.id) {
      this.servicesInformationService.update(this.item).then(() => {
        this.backToList();
      });
    }
    {
      this.servicesInformationService.create(this.item).then(
        () => {
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(
            this.ServiceInfoformGroup,
            rejected
          );
        }
      );
    }
  }

  onReset() {
    this.submitted = false;
    this.ServiceInfoformGroup.reset();
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/services-information"]);
  }

  onapplicableGenderSelection(event) {
    this.item.applicableGender = event;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'FromDateAndTime')
      this.item.fromDateAndTime = datevalue;
    else if(fieldName === 'ToDateAndTime') {
      this.item.toDateAndTime = datevalue;
    }
  }
  onserviceTypeIdSelection(event) { }

  // onSelectServices(id?: string) {
  //   this.servicesService.fetch_Enum("ServiceList").then((response) => {
  //     this.servicesData = response;
  //     if(!id) {
  //       this.data = this.servicesData.find((x) => x.id == "CHARGEABLE");
  //       this.item.serviceIds = [];
  //       this.item.serviceIds.push(this.data.id);
  //     }
  //   });
  // }
}