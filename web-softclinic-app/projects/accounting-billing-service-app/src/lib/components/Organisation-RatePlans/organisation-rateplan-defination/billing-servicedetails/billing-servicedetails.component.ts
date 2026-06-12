import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { OrganisationRatePlanDefinitionModel, OrganisationRatePlanDetails } from '../../../../models/organisation-rateplan-definition-model';
import { OrganisationRatePlanService } from '../../../../services/organisation-rateplan-service';
import { OrganisationStandardServiceDetailsComponent } from '../organisation-standard-service-details/organisation-standard-service-details.component';
import { MatPaginator } from '@angular/material/paginator';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'acc-billing-servicedetails',
  templateUrl: './billing-servicedetails.component.html',
  styleUrls: ['./billing-servicedetails.component.scss']
})
export class BillingServicedetailsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  // @Input() BillingClassDetailsformGroup: FormGroup;
  @Input() itemRatePlan: OrganisationRatePlanDefinitionModel;
  @Output() closeModal = new EventEmitter<OrganisationRatePlanDetails[]>();
  @Input() selectedFilter: any;
  fetchingData = false;
  serviceData: any[];
  data = [];
  item: OrganisationRatePlanDetails;
  customLargeWidth = '650px';
  serviceDetail: OrganisationRatePlanDetails[];
  isSaveDisabled: boolean = false;
  selectservicedata = [];

  constructor(public sharedService: SharedService,
    public organisationRatePlanService: OrganisationRatePlanService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private spinner: NgxSpinnerService) {
    // this.organisationRatePlanService.organisationBaseRateServiceType.subscribe((value) => {
    //   this.showServiceEntries(value);
    // });
  }

  ngOnInit(): void {
    this.data = this.itemRatePlan.organisationRatePlanDetails;
    this.prepareDataSource();
  }

  ngAfterViewInit() {
    this.tableComponent.dataSource.paginator = this.paginator;
  }

  // showServiceEntries(value) {
  //   this.selectedFilter = value;
  //   this.data = this.itemRatePlan.organisationRatePlanDetails;
  //   this.prepareDataSource();
  // }

  private BindMasterData(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      let current = this;
      Promise.all<any>([
        // this.sharedService.getBaseRatePlanDetails(value.baseRateId, value.serviceType),
        // this.itemRatePlan.baseRefTariffId && this.itemRatePlan.baseRefTariffId != '00000000-0000-0000-0000-000000000000' ?
        //     this.sharedService.getBaseRatePlanDetails(this.itemRatePlan.baseRefTariffId, this.selectedFilter.filterby, this.selectedFilter.filterValue) :
        await this.sharedService.getServiceByFilter(this.selectedFilter.filterby, this.selectedFilter.filterValue)

      ]).then(function (response: any) {
        current.serviceDetail = response[0];
        resolve();
      });
    });
  }


  onSelectAllCheckBox(isSelected: boolean) {
    const allData = this.tableComponent.dataSource.data;
    allData.forEach((row, index) => {
      if (index < 10) {
        row.select = isSelected;
      } else {
        row.select = false;
      }
    });
    this.filterTableBasedOnCheckboxHeader(allData);
  }



  async filterTableBasedOnCheckboxHeader(data) {
    const selectedService = data.filter(x => x.select === true);
    if (selectedService.length > 10) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.ServiceSelectionValidation10"));
      this.isSaveDisabled = true;
    }
    else {
      if (selectedService.length > 0) {
        this.selectservicedata = [];
        selectedService.forEach((x) => {
          const matchedServices = this.serviceData.filter(k => k.serviceId === x.serviceId);
          this.selectservicedata = this.selectservicedata.concat(matchedServices);
        });
        this.itemRatePlan.organisationRatePlanDetails = this.selectservicedata;
      }
      this.isSaveDisabled = false;
    }
  }


  onSelectFilterCheckbox(event, row) {
    row.select = !row.select;
    this.tableComponent.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    const selectedService = this.tableComponent.dataSource.data.filter(x => x.select === true);
    if (selectedService.length > 10) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.ServiceSelectionValidation10"));
      this.isSaveDisabled = true;
    }
    else {
      if (selectedService.length > 0) {
        this.selectservicedata = [];
        selectedService.forEach((x) => {
          const matchedServices = this.serviceData.filter(k => k.serviceId === x.serviceId);
          this.selectservicedata = this.selectservicedata.concat(matchedServices);
        });
        this.itemRatePlan.organisationRatePlanDetails = this.selectservicedata;
      }
      this.isSaveDisabled = false;
    }
  }

  prepareDataSource() {
    this.spinner.show('serviceDetailSpinner');
    if (this.fetchingData) {
      return;
    }
    this.fetchingData = true;
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        if (this.selectedFilter) {
          this.serviceDetail = new Array<OrganisationRatePlanDetails>();
          this.BindMasterData()
            .then(() => {
              this.serviceData = [];
              this.itemRatePlan.organisationRatePlanDetails = new Array<OrganisationRatePlanDetails>();
              if (this.data == null || this.data.length < 0) {
                this.serviceDetail.forEach((x) => {
                  this.item = new OrganisationRatePlanDetails();
                  this.item.code = x.code;
                  this.item.serviceName = x.serviceName;
                  this.item.serviceGroup = x.serviceGroup;
                  this.item.serviceType = x.serviceType;
                  this.item.defaultRate = x.defaultRate;
                  this.item.billClassId = x.billClassId;
                  this.item.facilityId = x.facilityId;
                  this.serviceData.push(this.item);
                })
                resolve(this.serviceDetail);
                this.spinner.hide('serviceDetailSpinner');
              } else {

                this.serviceDetail.forEach((x) => {
                  const foundItems = this.data.filter(ele => ele.serviceId === x.serviceId);

                  if (foundItems.length > 0) {
                    foundItems.forEach(found => {
                      const newItem = { ...x };
                      newItem.defaultRate = found.defaultRate;
                      newItem.minimumRate = found.minimumRate;
                      newItem.maximumRate = found.maximumRate;
                      newItem.ratePlanId = found.ratePlanId;
                      newItem.billClassId = found.billClassId;
                      newItem.facilityId = found.facilityId;
                      newItem.id = found.id;
                      this.serviceData.push(newItem);
                    });
                  } else {
                    const newItem = { ...x };
                    newItem.defaultRate = 0;
                    this.serviceData.push(newItem);
                  }
                  if (x.serviceCode) {
                    x.code = x.serviceCode;
                  }

                });
                if (this.selectedFilter.priceFilter == 'servicewithprice') {
                  this.serviceDetail = this.serviceDetail.filter(x => x.defaultRate != 0);
                }
                else if (this.selectedFilter.priceFilter == 'servicewithoutprice') {
                  this.serviceDetail = this.serviceDetail.filter(x => x.defaultRate == 0);
                }
                resolve(this.serviceDetail);
                this.spinner.hide('serviceDetailSpinner');
              }
            })
            .catch((reason) => {
              reject(reason);
              this.spinner.hide('serviceDetailSpinner');
            })
            .finally(() => {
              this.fetchingData = false;
            });
        } else {
          this.fetchingData = false;
          resolve(this.serviceDetail);
          this.spinner.hide('serviceDetailSpinner');
        }
      })
    );
    this.tableComponent.refresh();
  }

  onClosePopUp() {
    this.itemRatePlan.organisationRatePlanDetails = new Array<OrganisationRatePlanDetails>();
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit(this.itemRatePlan.organisationRatePlanDetails);
  }
}
