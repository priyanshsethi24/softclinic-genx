import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';

import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { InvoiceMaster } from '../../../models/invoice-master';
import { SharedService } from '../../../services/shared.service';
import { FormControl, FormGroup } from '@angular/forms';
import { InvoiceServiceItemDetail } from '../../../models/invoice-service-item-detail';
import { InvoiceServiceDetail } from '../../../models/invoice-service-detail';
import { BillingItemComponent } from '../../billing-item/billing-item.component';
import { OrganisationRatePlanService } from '../../../services/organisation-rateplan-service';

@Component({
  selector: 'acc-billing-load-requisition',
  templateUrl: './billing-load-requisition.component.html',
  styleUrls: ['./billing-load-requisition.component.scss']
})
export class BillingLoadRequisitionComponent implements OnInit {
  @ViewChild("InvoicesServiceItem", { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild("billingItemComponent", { static: true }) public billingItemComponent: BillingItemComponent;
  @Input() item: InvoiceMaster;
  @Output() closeModal = new EventEmitter<InvoiceServiceItemDetail[]>();
  invoiceServiceItemDetail: any;
  @Input() DoctorItems: any;
  @Input() serviceTax: any;
  @Input() ServiceGroupItems: any;
  @Input() invoiceServiceItemList: any;
  OtherService: any = [];
  InvestigationData: any = [];
  @Input() InvoiceServiceItemData: InvoiceServiceItemDetail[] = [];
  @Input() opdBedClassId: any;
  fromdate: any;
  todate: any;
  patientorder: any;
  isSaveDisabled: boolean = false;
  allSelected: boolean = true;
  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null)
  })
  isVariable: boolean = false;
  isAllowMultiple: boolean = false;
  rateDetails: any;
  testPrice: number = 0;
  isTariff: boolean = false;
  /*  @Inject('routType') private routTypePassed: string; */
  @Input() routType: string;

  constructor(private sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private organisationrateplanService: OrganisationRatePlanService,
    public common: CommonMethod) {
  }

  ngOnInit(): void {
    this.fromdate = new Date();
    this.todate = new Date();
    var tenantId = this.common.getTokenValue("TenantId");
    /*   this.routType = this.routTypePassed; */

    console.log('Received routType:', this.routType);
    this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId).then((res) => {
      if (res.tariffType.toLowerCase() == 'tariff') {
        this.isTariff = true;
      }
    })
    this.getorganisationData();
    this.bindLoadRequisitionTable();
    this.initializeSelections();
  }

  getorganisationData() {
    if(this.item.organisationId) {
      this.sharedservice.getorganisationById(this.item.organisationId).then((res) => {
        if(res.organisationAgreementTariffsClaimPatternsDtls.length > 0) {
          const data = res.organisationAgreementTariffsClaimPatternsDtls.find(x => x.organisationRatePlanId);
          if(data) {
            this.organisationrateplanService.getRatePlan(data.organisationRatePlanId).then((response) => {
              this.rateDetails = response;
            });
          }
        }
      })
    }
  }

  async getbaseRatebyService(serviceId: string) {
    if(this.item.organisationId) {
      if(this.rateDetails.organisationRatePlanDetails.length > 0) {
        var found = this.rateDetails.organisationRatePlanDetails.find(x => x.serviceId === serviceId && x.billClassId === this.opdBedClassId);
        if(found) {
          this.testPrice = found.defaultRate
        }
        else {
          this.testPrice = 0;
          // this.formValidationService.showFailerToast(
          //   this.translationService.translate("Billing.ServiceNotFoundInRate")
          // );
        }
      }
    }
  }

  initializeSelections() {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = false);
    this.tableComponent.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = isSelected);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    const selectedService = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
    const selectedServiceIds = selectedService.map(a => a.serviceId);

    if(selectedServiceIds.length > 0) {
      const uniqueServiceIds = new Set<string>();
      const duplicateServiceNames = new Set<string>();
      const data = [];
      const unchargebleservice = new Set<string>();
      const unrateplandata = new Set<string>();

      for(const service of selectedService) {
        if(this.isTariff) {
          if(service.netamonunt > 0) {
            if (uniqueServiceIds.has(service.serviceId)) {
              duplicateServiceNames.add(service.serviceName);
            } else {
              uniqueServiceIds.add(service.serviceId);
              data.push(service);
            }
          }
          else {
            unchargebleservice.add(service.serviceName);
          }
          if(this.item.organisationId) {
            if(this.rateDetails.organisationRatePlanDetails.length > 0) {
              var found = this.rateDetails.organisationRatePlanDetails.find(x => x.serviceId === service.serviceId && x.billClassId === this.opdBedClassId);
              if(found) {
                this.testPrice = found.defaultRate
              }
              else {
                unrateplandata.add(service.serviceName);
              }
            }
          }
        }
        else {
          const found = await this.checkChargeble(service.serviceId);
          if(found) {
            if (uniqueServiceIds.has(service.serviceId)) {
              duplicateServiceNames.add(service.serviceName);
            } else {
              uniqueServiceIds.add(service.serviceId);
              data.push(service);
            }
          }
          else {
            unchargebleservice.add(service.serviceName);
          }
        }
      }

      let hasValidationErrors = false;

      if(unchargebleservice.size > 0) {
        this.formValidationService.showFailerToast(
          `${this.translationService.translate("Common.selectChargebleService")}, ${this.translationService.translate("Common.UnchargebleServiceValidation")}: ${Array.from(unchargebleservice).join(', ')}`
        );
        hasValidationErrors = true;
      }

      if(duplicateServiceNames.size > 0) {
        this.formValidationService.showFailerToast(
          `${this.translationService.translate("Common.InvoiceserviceValidation")}: ${Array.from(duplicateServiceNames).join(', ')}`
        );
        hasValidationErrors = true;
      }

      if(unrateplandata.size > 0) {
        this.formValidationService.showFailerToast(
          `${this.translationService.translate("Billing.ServiceNotFoundInRate")}: ${Array.from(unrateplandata).join(', ')}`
        );
        hasValidationErrors = true;
      }
      this.isSaveDisabled = hasValidationErrors;

      this.InvoiceServiceItemData = data;
    } else {
      this.InvoiceServiceItemData = [];
      this.isSaveDisabled = false;
    }
  }

  checkChargeble(serviceids): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getService(serviceids)
      ]).then(function (response: any) {
        var servicesTenantMasterList = response[0];
        if(servicesTenantMasterList) {
          //servicesTenantMasterList.forEach((element) => {
          if(servicesTenantMasterList.serviceInformation && servicesTenantMasterList.serviceInformation.serviceIds) {
            var serviceTypeArray = JSON.parse(servicesTenantMasterList.serviceInformation.serviceIds);
            var isChargable = serviceTypeArray ? serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "CHARGEABLE") : [];
            var _isVariable = serviceTypeArray ? serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "VARIABLETARIFFPRICE") : [];
            var _isAllowMultiple = serviceTypeArray ? serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "ALLOWMULTIPLE") : [];

            if(_isVariable.length == 0) {
              current.isVariable = false;
            } else {
              current.isVariable = true;
            }

            if(_isAllowMultiple.length == 0) {
              current.isAllowMultiple = false;
            } else {
              current.isAllowMultiple = true;
            }

            if(isChargable.length == 0) {
              resolve(false)

            } else {
              resolve(true);
            }
          } else {
            resolve(false);
          }

          //});
        } else {
          resolve(false);
        }
      });
    })
  }

  onSelectFilterCheckbox(event, row) {
    row.selectAll = !row.selectAll;
    this.tableComponent.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'FromDate') {
      this.fromdate = datevalue._d.toDateString();
      if(this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if(fieldName === 'ToDate') {
      this.todate = datevalue._d.toDateString();
      if(this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
  }

  searchRequisition() {
    if(this.fromdate != null && this.todate != null) {
      this.bindLoadRequisitionTable();
    }
  }

  async getPatientOrderdetails(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        this.invoiceServiceItemDetail = [];
        this.InvoiceServiceItemData = [];
        // this.item.invoiceServiceDetails = new Array<InvoiceServiceDetail>();
        let orders = await this.sharedservice.getbypatientDateFilter(this.item.patientId, this.fromdate, this.todate);
        if(orders) {
          if(this.routType === 'laboratory') {
            const laboratoryOrders = orders.map(order => {
              if (order.orderdetails && Array.isArray(order.orderdetails)) {
                const filteredOrderDetails = order.orderdetails.filter(detail => {
                  try {
                    const otherDetail = detail.otherDetail ? JSON.parse(detail.otherDetail) : null;
                    return otherDetail && otherDetail.serviceGroupId === '0f08fad1-7a2d-405d-beea-2a0aa58b5d20';
                  } catch(error) {
                    return false;
                  }
                });
                if(filteredOrderDetails.length > 0) {
                  return { ...order, orderdetails: filteredOrderDetails };
                }
              }
              return null;
            }).filter(order => order !== null);
            orders = laboratoryOrders;
            console.log('Filtered Laboratory Orders:', laboratoryOrders);
          }

          if(this.routType == 'radiology') {
            const radiologyOrders = orders.map(order => {
              if (order.orderdetails && Array.isArray(order.orderdetails)) {
                const filteredOrderDetails = order.orderdetails.filter(detail => {
                  try {
                    const otherDetail = detail.otherDetail ? JSON.parse(detail.otherDetail) : null;
                    return otherDetail && otherDetail.serviceGroupId === '0cb072c8-a462-4861-a0f1-ca4919a45999';
                  } catch(error) {
                    return false;
                  }
                });
                if(filteredOrderDetails.length > 0) {
                  return { ...order, orderdetails: filteredOrderDetails };
                }
              }
              return null;
            }).filter(order => order !== null);
            orders = radiologyOrders;
            console.log('Filtered Radiology Orders:', radiologyOrders);
          }

          if(this.InvoiceServiceItemData.length === 0) {
            this.InvoiceServiceItemData = [];
          }
          this.patientorder = orders;
          // Collect all unique service IDs
          const serviceIds = new Set<string>();

          for(const order of orders) {
            for(const detail of order.orderdetails) {
              const servicegroup = JSON.parse(detail.otherDetail);
              if(servicegroup.serviceId) {
                serviceIds.add(servicegroup.serviceId);

              }
            }
          }

          if(serviceIds.size > 0) {
            const serviceIdsString = Array.from(serviceIds).join(',');
            await this.BindInvestigationData(serviceIdsString);
          }

          if(serviceIds.size > 0) {
            const serviceIdsString = Array.from(serviceIds).join(',');
            await this.BindInvestigationTenantData(serviceIdsString);
          }

          for(const order of orders) {
            for(const detail of order.orderdetails) {
              const servicegroup = JSON.parse(detail.otherDetail);
              if (this.isTariff)
                await this.getbaseRatebyService(servicegroup.serviceId)
              if(this.isTariff && this.item.organisationId) {
                servicegroup.totalPrice = this.testPrice || 0;
              } else {
                servicegroup.totalPrice = servicegroup.totalPrice || servicegroup.testPrice || 0;
              }
              console.log('Service Group Total Price:', servicegroup.totalPrice);

              let serviceGroupName = "";
              let serviceItemName = "";
              let doctorName = "";
              let serviceitemId = "";
              const doctorId = order.doctorId ? order.doctorId : "00000000-0000-0000-0000-000000000000";

              const serviceGroupItem = this.ServiceGroupItems.find(x => x.id === servicegroup.serviceGroupId);
              if(serviceGroupItem) {
                serviceGroupName = serviceGroupItem.displayName;
              }

              const invoiceServiceDetail = new InvoiceServiceDetail();
              invoiceServiceDetail.serviceGroupId = servicegroup.serviceGroupId;
              invoiceServiceDetail.serviceGroupName = serviceGroupName;
              invoiceServiceDetail.totalAmount = servicegroup.totalPrice;
              invoiceServiceDetail.isPay = true;
              console.log('Invoice Service Detail Total Amount:', invoiceServiceDetail.totalAmount);

              let investigation = this.OtherService.find(x => x.id === servicegroup.serviceId);
              let investigationId = '';
              if(investigation) {
                serviceItemName = investigation.displayName;
                serviceitemId = investigation.id;
                investigationId = this.InvestigationData.find(x => x.serviceCode == servicegroup.serviceId)?.id
              }

              if (detail.moduleName.toLowerCase() === "otherservices") {
                investigation = this.OtherService.find(x => x.id === servicegroup.serviceId);
                if(investigation) {
                  serviceItemName = investigation.displayName;
                  serviceitemId = investigation.id;
                }
              }

              const doctor = this.DoctorItems.find(x => x.id === order.doctorId);
              if(doctor) {
                doctorName = doctor.displayName;
              }

              const invoiceServiceItemDetail = new InvoiceServiceItemDetail();
              invoiceServiceItemDetail.serviceName = serviceItemName;
              invoiceServiceItemDetail.serviceId = serviceitemId;
              invoiceServiceItemDetail.quantity = servicegroup.quantity;
              invoiceServiceItemDetail.serviceGroupId = servicegroup.serviceGroupId
              invoiceServiceItemDetail.serviceGroupName = serviceGroupName;
              invoiceServiceItemDetail.investigationId = investigationId;
              if(this.isTariff && this.item.organisationId) {
                invoiceServiceItemDetail.price = Math.round((this.testPrice + Number.EPSILON) * 100) / 100;
              } else {
                invoiceServiceItemDetail.price = Math.round((servicegroup.testPrice + Number.EPSILON) * 100) / 100;
              }
              invoiceServiceItemDetail.serviceDate = order.orderDate;
              invoiceServiceItemDetail.netamonunt = Math.round((invoiceServiceItemDetail.price * invoiceServiceItemDetail.quantity + Number.EPSILON) * 100) / 100;
              invoiceServiceItemDetail.displayserviceDate = new Date(order.orderDate);

              if(this.serviceTax != undefined && this.serviceTax != 0) {
                invoiceServiceItemDetail.taxAmount = Math.round(((invoiceServiceItemDetail.netamonunt * this.serviceTax) / 100 + Number.EPSILON) * 100) / 100;
              } else {
                invoiceServiceItemDetail.taxAmount = 0;
              }

              invoiceServiceItemDetail.amount = Math.round((invoiceServiceItemDetail.netamonunt + invoiceServiceItemDetail.taxAmount + Number.EPSILON) * 100) / 100;
              invoiceServiceItemDetail.orderingConsultantId = doctorId;
              invoiceServiceItemDetail.serviceDoctorName = doctorName;
              invoiceServiceItemDetail.selectAll = false;
              this.invoiceServiceItemDetail.push(invoiceServiceItemDetail);
            }
          }
          resolve();
        } else {
          this.patientorder = new OrdermasterModel();
          resolve();
        }
      } catch(error) {
        console.error('Error fetching patient order details:', error);
        reject(error);
      }
    });
  }


  bindLoadRequisitionTable() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.getPatientOrderdetails()
          .then(() => {
            resolve(this.invoiceServiceItemDetail);
          })
          .catch((error) => {
            console.error('Error in bindLoadRequisitionTable:', error);
            reject(error);
          });
      })
    );
    // Duplicate refresh removed: inline table refreshes in ngAfterContentInit after bind().
  }

  private BindInvestigationData(invIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetchOdataServices(
          "id in(" + invIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response: any) {
        current.OtherService = response[0].value;
        resolve();
      });
    });
  }

  private BindInvestigationTenantData(invIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getInvestigationOdata(
          "serviceCode in(" + invIds + ")",
          "id,name,displayName,serviceCode"
        ),
      ]).then(function (response: any) {
        current.InvestigationData = response[0].value;
        resolve();
      });
    });
  }

  onClosePopUp() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.InvoiceServiceItemData?.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("Billing.LoadOrderValidation"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    else {
      this.closeModal.emit(this.InvoiceServiceItemData);
    }
  }
}
