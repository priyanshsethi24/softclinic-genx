import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../services/shared.service';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { ServiceMasterModel, ServicesInformationModel } from '../../models/service-master-model';


@Component({
  selector: 'cpoe-add-advice',
  templateUrl: './add-advice.component.html',
  styleUrls: ['./add-advice.component.scss']
})
export class AddAdviceComponent implements OnInit {
  @ViewChild('ServiceGroupListData', { static: false })
  public ServiceGroupListDataComponent: MatSelectComponent;
  @ViewChild('ServiceTypeListData', { static: false })
  public ServiceTypeListDataComponent: MatSelectComponent;
  @ViewChild('Employeespecialities', { static: false })
  public EmployeespecialitiesComponent: MatSelectComponent;





  @Output() onClose = new EventEmitter<any>();
  ServiceGroupdata: any;
  ServiceTypedata: any;
  Employeespecialities: any;
  FacilityListData: CommonDropdownModel[];
  BaseCurrencyTypeData: CommonDropdownModel[] = [];

  @Input() itemNameDisplayData;

  item: ServiceMasterModel = new ServiceMasterModel();
  submitted: boolean = false;
  nameForService: string;

  constructor(public sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
    ServiceGroup: new FormControl("", Validators.required),
    ServiceType: new FormControl("", Validators.required),
    FacilityName: new FormControl(""),
    StandardTariff: new FormControl(""),
    Specialty: new FormControl(""),

  });

  ngOnInit(): void {


    this.item.name = this.itemNameDisplayData;
    this.item.serviceName = this.itemNameDisplayData;

    this.sharedService.getServicesType("", "")
      .then((response: any) => {
        this.ServiceTypeListDataComponent.setDataSource(response.value);
        this.ServiceTypeListDataComponent.selected = response.value.find(x => x.displayName == "Investigations").id;
        this.item.serviceTypeId = this.ServiceTypeListDataComponent.selected;
      });

    this.sharedService.getServicesMasterList("type eq 'servicegroup'", "")
      .then((response: any) => {
        this.ServiceGroupListDataComponent.setDataSource(response.value);
        this.ServiceGroupListDataComponent.selected = response.value.find(x => x.name.toLowerCase() == "laboratory").id;
        this.item.serviceGroupId = this.ServiceGroupListDataComponent.selected;
      });

    this.sharedService.getEmployeespecialities("", "")
      .then((response: any) => {

        this.EmployeespecialitiesComponent.setDataSource(response.value);
      });

    this.sharedService.getFacilityList("", "")
      .then((response: any) => {
        this.FacilityListData = response.value;
      });

    this.sharedService.getcurrencymasters("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;

    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onServiceGroupSelection(event) {
    this.item.serviceGroupId = event;

  }
  onTextValueChange(field) {
    this.item.serviceName = field.value;
  }

  onStandardTariffChange(event) {
    this.item.serviceTariff.standardTariff = event.value;
  }

  onServiceTypeSelection(event) {
    this.item.serviceTypeId = event
  }

  onServiceFacilitySelection(event) {
    this.item.serviceTariff.tariffFacilityId = event;
    if(this.item.serviceTariff.tariffFacilityId) {
      this.getBaseCurrency(this.item.serviceTariff.tariffFacilityId);
    }
  }

  getBaseCurrency(tariffFacilityId) {
    this.sharedService.getFacilityList("id eq " + tariffFacilityId, "displayName,id,name,baseCurrencyid").then((response: any) => {
      if(this.BaseCurrencyTypeData && response.value[0]) {
        var getCurrency = this.BaseCurrencyTypeData.find(x => x.id === response.value[0].basecurrencyid);
        if(getCurrency) {
          this.item.serviceTariff.baseCurrencyId = getCurrency.id;
        }
      }
    });
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    this.item.code = "Auto generated"

    if(this.formGroup.invalid) {
      return
    }

    this.item.serviceTenantName = this.item.serviceName;
    this.item.serviceSynonymName = this.item.serviceName;
    this.item.type = "service"
    this.item.status = "ACTIVE"

    this.sharedService.createService(this.item).then(
      (response: any) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );

        if(this.item.moduleName == "laboratory") {
          response.moduleName = this.item.moduleName;
        }

        this.backToList(response);
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  onBackClick(response) {
    this.backToList(response);
  }

  private backToList(response) {
    this.onClose.emit(response);
  }

  onSpecialtySelection(event) {
    this.item.specialty = event;

  }
}
