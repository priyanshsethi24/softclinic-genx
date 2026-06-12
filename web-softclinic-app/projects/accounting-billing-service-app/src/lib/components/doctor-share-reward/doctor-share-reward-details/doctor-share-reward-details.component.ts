import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { DoctorShareRewardMasterDetailsModel, DoctorShareRewardModel, FilterDoctorServiceModel } from '../../../models/doctor-share-reward-model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DoctorShareRewardService } from '../../../services/doctor-share-reward-service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../../services/shared.service';
import { OrganisationService } from '../../../services/organisation-service';

@Component({
  selector: 'acc-doctor-share-reward-details',
  templateUrl: './doctor-share-reward-details.component.html',
  styleUrls: ['./doctor-share-reward-details.component.css']
})
export class DoctorShareRewardDetailsComponent implements OnInit {
  @ViewChild('billAdjustmentTable', { static: true })
  public billAdjustmentTable: InlineEditableTableComponent;

  item: DoctorShareRewardModel = new DoctorShareRewardModel();
  filterItem: FilterDoctorServiceModel = new FilterDoctorServiceModel();

  childData: Array<DoctorShareRewardMasterDetailsModel> = new Array<DoctorShareRewardMasterDetailsModel>();
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    FacilityId: new FormControl("", Validators.required),
    PattrenType: new FormControl("", Validators.required),
    DefineOn: new FormControl("", Validators.required),
    DoctorId: new FormControl("", Validators.required),
    DoctorTypeId: new FormControl("", Validators.required),
    MinGuaranteeAmount: new FormControl("", Validators.required),
    MinGuaranteeCurrency: new FormControl("", Validators.required),
    MinGuaranteeAppFlag: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  filterFormGroup = new FormGroup({
    ShareType: new FormControl(null, null),
    Value: new FormControl(null, null),
    OrganizationId: new FormControl("", Validators.required),
  });

  submitted = false;
  module: string = "DOCTORSHAREREWARD";

  facilityData: any;
  patternTypeData: any;
  defineOnData: any;
  doctorData: any;
  doctorTypeData: any;
  minGuaranteeAppFlagData: any;
  minGuaranteeCurrencyData: any;
  DoctorShareServicesData: any;
  bedClassData: any;
  shareTypeData: any;
  OrganizationData: any;
  serviceGroupData: any;
  disabledDiv: boolean = false;
  constructor(private doctorShareRewardService: DoctorShareRewardService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private organizationService: OrganisationService,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService) { }
  get CountryFormGroup() {
    return this.fGroup.controls;
  }
  ngOnInit() {
    this.bindDropdownDetails();
    this.bindDoctorShareServices();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.doctorShareRewardService.getdoctorShareReward(id).then((response) => {
          this.item = response;
          this.populateFormFields();
          this.populateExistingData();
        });
      }
      else {
        this.item = new DoctorShareRewardModel();
        this.item.doctorShareRewardMasterDetails = Array<DoctorShareRewardMasterDetailsModel>();
        this.item.status = "ACTIVE";
      }
    });
  }

  bindDropdownDetails() {
    this.bindFacilityData();
    this.bindPatternTypeData();
    this.bindDefineOnData();
    this.bindDoctorData();
    this.bindMinGuaranteeAppFlagData();
    this.bindMinGuaranteeCurrencyData();
    this.bindDoctorTypeData();
    this.bindShareTypeData();
    this.bindOrganizationData();
    this.bindServiceGroupData();
  }

  async bindDoctorShareServices() {
    await Promise.all([
      this.sharedService.serviceForDoctorShareRewards(),
      this.sharedService.fetchOdataBedClass("", ""),
    ]).then(response => {
      this.DoctorShareServicesData = response[0];
      this.bedClassData = response[1].value;
      // If editing existing record, populate data after services are loaded
      if(this.item.id) {
        this.populateExistingData();
      }
    });
  }

  bindFacilityData() {
    this.sharedService.getFacilityList("", "").then((response) => {
      this.facilityData = response.value;
    });
  }

  bindPatternTypeData() {
    this.doctorShareRewardService.fetch_Enum("PattrenType").then((response: any) => {
      this.patternTypeData = response;
    });
  }

  bindDefineOnData() {
    this.doctorShareRewardService.fetch_Enum("DefineOn").then((response: any) => {
      this.defineOnData = response;
    });
  }

  bindMinGuaranteeAppFlagData() {
    this.doctorShareRewardService.fetch_Enum("ApplicationFlag").then((response: any) => {
      this.minGuaranteeAppFlagData = response;
    });
  }

  bindShareTypeData() {
    this.doctorShareRewardService.fetch_Enum("DiscountMethod").then((response: any) => {
      this.shareTypeData = response;
    });
  }

  bindOrganizationData() {
    this.organizationService.fetchOdata("", "").then((response: any) => {
      var value = {
        id: "00000000-0000-0000-0000-000000000000",
        name: "Self",
        displayName: "Self",
      }
      response.value.push(value);
      this.OrganizationData = response.value;
      // If editing existing record, populate data after organization data is loaded
      if(this.item.id && this.DoctorShareServicesData && this.bedClassData && this.serviceGroupData) {
        this.populateExistingData();
      }
    });
  }

  bindServiceGroupData() {
    this.sharedService.getserviceslist("type eq 'servicegroup'", "").then((response: any) => {
      this.serviceGroupData = response.value;
      // If editing existing record, populate data after service group data is loaded
      if(this.item.id && this.DoctorShareServicesData && this.bedClassData && this.OrganizationData) {
        this.populateExistingData();
      }
    });
  }

  bindDoctorData() {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.doctorData = response;
    })
  }

  bindMinGuaranteeCurrencyData() {
    this.sharedService.getcurrencylist("", "").then((response) => {
      this.minGuaranteeCurrencyData = response.value;
    });
  }

  bindDoctorTypeData() {
    this.sharedService.getDoctorTypeList("EmployeeCategoryId eq 'DOCTOR'", "").then((response: any) => {
      this.doctorTypeData = response.value;
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  async ShowServices() {
    if(!this.item.facilityId) {
      this.formValidationService.showFailerToast("Please select facility");
      return;
    }

    if(!this.item.pattrenType) {
      this.formValidationService.showFailerToast("Please select pattren type");
      return;
    }

    if(!this.item.defineOn) {
      this.formValidationService.showFailerToast("Please select define on");
      return;
    }

    if(!this.item.doctorId) {
      this.formValidationService.showFailerToast("Please select doctor");
      return;
    }

    if(!this.item.doctorTypeId) {
      this.formValidationService.showFailerToast("Please select doctor type");
      return;
    }

    if(!this.item.minGuaranteeAppFlag) {
      this.formValidationService.showFailerToast("Please select min-guarantee-applicable");
      return;
    }

    if(!this.item.minGuaranteeAmount) {
      this.formValidationService.showFailerToast("Min guarantee amount is required");
      return;
    }

    if(!this.item.minGuaranteeCurrency) {
      this.formValidationService.showFailerToast("Please select min-guarantee-currency");
      return;
    }

    if(!this.filterItem.organizationId) {
      this.formValidationService.showFailerToast("Please select organization");
      return;
    }
    var response = await this.doctorShareRewardService.fetchOdata("doctorId eq " + this.item.doctorId, "");
    if(response.value.length > 0 && response.value[0].id != this.item.id) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.DoctorExistError"));
      return;
    }
    this.filterFormGroup.markAllAsTouched();
    this.submitted = true;
    if(this.filterFormGroup.invalid) {
      return;
    }
    this.disabledDiv = true;
    this.childData = [];
    if (this.item.doctorShareRewardMasterDetails.some(x => x.organizationId == this.filterItem.organizationId)) {

      const remainingClass = this.bedClassData.filter(
        s => !this.item.doctorShareRewardMasterDetails.some(f => f.classId === s.id && f.organizationId === this.filterItem.organizationId)
      );
      const remainingServices = this.DoctorShareServicesData.filter(
        s => !this.item.doctorShareRewardMasterDetails.some(f => f.serviceItemId === s.serviceId && f.organizationId === this.filterItem.organizationId)
      );
      const oldServicedData = this.DoctorShareServicesData.filter(item => !remainingServices.includes(item));

      var remainingClassItems = [];
      var remainingServiceItems = [];

      oldServicedData.forEach(service => {
        remainingClass.forEach(bedclass => {
          var data = new DoctorShareRewardMasterDetailsModel();
          data.serviceGroupItemCategoryId = service.serviceGroupId;
          data.serviceGroupName = this.serviceGroupData.find(x => x.id == service.serviceGroupId)?.displayName;
          data.serviceItemId = service.serviceId;
          data.serviceName = service.displayName;
          data.classId = bedclass.id;
          data.className = bedclass.name;
          data.shareType = this.filterItem.shareType;
          data.organizationId = this.filterItem.organizationId;
          data.organizationName = this.OrganizationData.find(x => x.id == this.filterItem.organizationId)?.displayName;
          data.value = this.filterItem.value;;
          data.confType = "SERVICE";
          // data.confSubType = "";

          remainingClassItems.push(data);
        });
      });

      remainingServices.forEach(service => {
        this.bedClassData.forEach(bedclass => {
          var data = new DoctorShareRewardMasterDetailsModel();
          data.serviceGroupItemCategoryId = service.serviceGroupId;
          data.serviceGroupName = this.serviceGroupData.find(x => x.id == service.serviceGroupId)?.displayName;
          data.serviceItemId = service.serviceId;
          data.serviceName = service.displayName;
          data.classId = bedclass.id;
          data.className = bedclass.name;
          data.shareType = this.filterItem.shareType;
          data.organizationId = this.filterItem.organizationId;
          data.organizationName = this.OrganizationData.find(x => x.id == this.filterItem.organizationId)?.displayName;
          data.value = this.filterItem.value;
          data.confType = "SERVICE";
          // data.confSubType = "";

          remainingServiceItems.push(data);
        });
      });

      var itemData = this.item.doctorShareRewardMasterDetails.filter(x => x.organizationId == this.filterItem.organizationId)
      itemData.forEach(child => {
        child.serviceGroupName = this.serviceGroupData.find(x => x.id == child.serviceGroupItemCategoryId)?.displayName;
        child.serviceName = this.DoctorShareServicesData.find(x => x.serviceId == child.serviceItemId)?.displayName
        child.className = this.bedClassData.find(x => x.id == child.classId)?.displayName
        child.organizationName = this.OrganizationData.find(x => x.id == this.filterItem.organizationId)?.displayName;
      });

      this.childData = [...itemData, ...remainingClassItems, ...remainingServiceItems];
    } else {
      var prepareData = new Array<DoctorShareRewardMasterDetailsModel>();
      this.DoctorShareServicesData.forEach(service => {
        this.bedClassData.forEach(bedclass => {
          var data = new DoctorShareRewardMasterDetailsModel();
          data.serviceGroupItemCategoryId = service.serviceGroupId;
          data.serviceGroupName = this.serviceGroupData.find(x => x.id == service.serviceGroupId)?.displayName;
          data.serviceItemId = service.serviceId;
          data.serviceName = service.displayName;
          data.classId = bedclass.id;
          data.className = bedclass.name;
          data.shareType = this.filterItem.shareType;
          data.organizationId = this.filterItem.organizationId;
          data.organizationName = this.OrganizationData.find(x => x.id == this.filterItem.organizationId)?.displayName;
          data.value = this.filterItem.value;
          data.confType = "SERVICE";
          // data.confSubType = "";

          prepareData.push(data);
        });
      });
      this.childData = [...prepareData];
    }

    // this.childData.sort((a, b) => a.serviceName.toString().trim().localeCompare(b.serviceName.toString().trim()));
    this.childData.sort((a, b) => {
      const serviceNameComparison = a.serviceName.toString().trim().localeCompare(b.serviceName.toString().trim());
      if(serviceNameComparison !== 0) {
        return serviceNameComparison;
      }
      return a.className.toString().trim().localeCompare(b.className.toString().trim());
    });
    this.billAdjustmentTable.dataSource.data = this.childData;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if(this.fGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.childData && this.childData.length > 0) {
      this.item.doctorShareRewardMasterDetails = this.item.doctorShareRewardMasterDetails.filter(x => x.organizationId != this.childData[0].organizationId);
      this.item.doctorShareRewardMasterDetails = [...this.item.doctorShareRewardMasterDetails, ...this.childData];
    }

    if(this.item.id) {
      this.doctorShareRewardService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    } else {
      this.doctorShareRewardService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
  }

  onPattrenTypeChange(event) {
    this.item.pattrenType = event;
  }

  onDefineOnChange(event) {
    this.item.defineOn = event;
  }

  onDoctorOnChange(event) {
    this.item.doctorId = event;
  }

  onDoctorTypeOnChange(event) {
    this.item.doctorTypeId = event;
  }

  onMinGuaranteeAppFlagOnChange(event) {
    this.item.minGuaranteeAppFlag = event;
  }

  onMinGuaranteeCurrencyChange(event) {
    this.item.minGuaranteeCurrency = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onFilterTextValueChange(field) {
    if(field.text === "value" && this.filterItem.shareType == "Percentage" && field.value > 100) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.PercentageError"));
      this.filterItem.value = 0;
      return;
    }
    this.filterItem[field.text] = field.value;
  }

  onChangeValue(event: any, row: any) {
    if(row.shareType == "Percentage" && row.value > 100) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.PercentageError"));
      row.value = 0;
      return;
    }
    row.value = row.value;
    console.log(event);
  }

  onChangeShareType(event: any, row: any) {
    if(row.shareType == "Percentage" && row.value > 100) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.PercentageError"));
      row.value = 0;
      return;
    }
  }

  onShareTypeChange(event) {
    if(event == "Percentage" && this.filterItem.value > 100) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.PercentageError"));
      this.filterItem.value = 0;
    }
    this.filterItem.shareType = event;
  }

  onOrganizationChange(event) {
    this.filterItem.organizationId = event;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["accounts/doctor-share-reward"]);
  }

  populateFormFields() {
    this.fGroup.patchValue({
      Code: this.item.code,
      FacilityId: this.item.facilityId,
      PattrenType: this.item.pattrenType,
      DefineOn: this.item.defineOn,
      DoctorId: this.item.doctorId,
      DoctorTypeId: this.item.doctorTypeId,
      MinGuaranteeAmount: this.item.minGuaranteeAmount,
      MinGuaranteeCurrency: this.item.minGuaranteeCurrency,
      MinGuaranteeAppFlag: this.item.minGuaranteeAppFlag,
      Status: this.item.status
    });
  }

  populateExistingData() {
    if(!this.item.doctorShareRewardMasterDetails || this.item.doctorShareRewardMasterDetails.length === 0) {
      return;
    }
    
    // Wait for dropdown data to be loaded
    if(!this.DoctorShareServicesData || !this.bedClassData || !this.OrganizationData || !this.serviceGroupData) {
      setTimeout(() => this.populateExistingData(), 100);
      return;
    }

    // Populate existing details with display names
    this.item.doctorShareRewardMasterDetails.forEach(detail => {
      detail.serviceGroupName = this.serviceGroupData.find(x => x.id === detail.serviceGroupItemCategoryId)?.displayName || detail.serviceGroupName;
      detail.serviceName = this.DoctorShareServicesData.find(x => x.serviceId === detail.serviceItemId)?.displayName || detail.serviceName;
      detail.className = this.bedClassData.find(x => x.id === detail.classId)?.displayName || detail.className;
      detail.organizationName = this.OrganizationData.find(x => x.id === detail.organizationId)?.displayName || detail.organizationName;
    });

    // Set child data and update table
    this.childData = [...this.item.doctorShareRewardMasterDetails];
    if(this.billAdjustmentTable) {
      this.billAdjustmentTable.dataSource.data = this.childData;
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector('button[type="submit"], button.btn-add') as HTMLButtonElement;
      if (saveButton && !saveButton.disabled) { saveButton.click(); }
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
