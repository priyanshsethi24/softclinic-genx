import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { InvoiceServiceItemDetail } from '../.../../../../models/invoice-service-item-detail';
import { BillingService } from '../../../services/billing-service';
import { InlineEditableTableComponent, CommonDropdownModel, CommonMethod } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
@Component({
  selector: 'acc-invoice-cancellation-item',
  templateUrl: './invoice-cancellation-item.component.html',
  styleUrls: ['./invoice-cancellation-item.component.scss']
})
export class InvoiceCancellationItemComponent implements OnInit {
  @ViewChild('CancellationInvoiceItem', { static: true }) public CancellationInvoiceItem: InlineEditableTableComponent;
  // @ViewChild('InvoicePackageDetails', { static: true }) public InvoicePackageDetails: InlineEditableTableComponent;
  @Input() item: any;
  @Output() totalAmountChange = new EventEmitter<object>();
  packageDetails: any;
  serviceData: CommonDropdownModel[] = [];
  totalAmount: number = 0;
  servicedetails: any;
  selectedServicedetails: any;
  constructor(private billingService: BillingService,
    private sharedService: SharedService,
    public datepipe: DatePipe,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    console.log(this.item)
    //this.bindcompo();
  }

  // public bindcompo() {
  //   this.CancellationInvoiceItem.bind(() =>
  //     new Promise((resolve, reject) => {
  //       resolve(this.item);
  //     })
  //   );
  // }

  initializeSelections() {
    this.CancellationInvoiceItem.dataSource.data.forEach(x => x.selectAll = false);
    this.CancellationInvoiceItem.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.CancellationInvoiceItem.dataSource.data.forEach(x => x.selectAll = isSelected);
    this.filterTableBasedOnCheckbox();
  }

  onSelectFilterCheckbox(event, row) {
    row.selectAll = !row.selectAll;
    this.CancellationInvoiceItem.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  filterTableBasedOnCheckbox() {
    const selectedService = this.CancellationInvoiceItem.dataSource.data.filter(x => x.selectAll === true);
    this.totalAmount = 0;
    var totalDiscount = 0;
    this.selectedServicedetails = [];

    selectedService.forEach(elementser => {
      const discount = Math.round((elementser.discount || 0) * 100) / 100;
      const amount = Math.round((elementser.amount || 0) * 100) / 100;
      this.totalAmount = this.totalAmount + amount - discount;
      totalDiscount = totalDiscount + discount;

      // this.totalAmount = this.totalAmount + Number(elementser.amount) - parseFloat(Number(elementser.discount).toFixed(2));
      // totalDiscount = totalDiscount + parseFloat(Number(elementser.discount).toFixed(2));
      const matchingServiceDetail = this.servicedetails.find(x => x.id === elementser.invoiceServiceDetailId);
      if (matchingServiceDetail && !this.selectedServicedetails.find(x => x.id === matchingServiceDetail.id)) {
        this.selectedServicedetails.push(matchingServiceDetail);
      }
    });
    console.log(this.selectedServicedetails);
    this.selectedServicedetails.forEach(element => {
      const relatedItems = selectedService.filter(s => s.invoiceServiceDetailId === element.id);
      element.invoiceServiceItemDetails = relatedItems;
      element.totalAmount = relatedItems.reduce((sum, item) => sum + Number(item.amount), 0);
    });
    console.log(this.selectedServicedetails);
    var amountdata = new Object();
    amountdata['totalAmount'] = Math.round(this.totalAmount * 100) / 100;
    amountdata['totalDiscount'] = totalDiscount
    this.totalAmountChange.emit(amountdata);
  }


  // filterTableBasedOnCheckbox() {
  //   const selectedService = this.CancellationInvoiceItem.dataSource.data.filter(x => x.selectAll === true);
  //   this.totalAmount = 0;
  //   this.selectedServicedetails = [];

  //   selectedService.forEach(elementser => {
  //     this.totalAmount = this.totalAmount + Number(elementser.amount);
  //     const matchingServiceDetail = this.servicedetails.find(x => x.id === elementser.invoiceServiceDetailId);
  //     if(matchingServiceDetail) {
  //       this.selectedServicedetails.push(matchingServiceDetail);
  //     }
  //   });
  //   console.log(this.selectedServicedetails);
  //   this.selectedServicedetails.forEach(element => {
  //     const relatedItems = selectedService.filter(s => s.invoiceServiceDetailId === element.id);
  //     element.invoiceServiceItemDetails = relatedItems;
  //     element.totalAmount = relatedItems.reduce((sum, item) => sum + Number(item.amount), 0);
  //   });
  //   console.log(this.selectedServicedetails);

  //   this.totalAmountChange.emit(this.totalAmount);
  // }


  public bindcompo() {
    this.CancellationInvoiceItem.bind(() =>
      new Promise((resolve, reject) => {
        this.BindMasterData()
          .then(() => {
            this.item.forEach((element: InvoiceServiceItemDetail) => {
              const servicedata = this.serviceData.find(
                (x) => x.id === element.id
              );
              if(servicedata) {
                element.serviceName = servicedata.displayName;
              }
              element.displayserviceDate = this.datepipe.transform(element.displayserviceDate, this.common.datepipeFormat);
              element.patientNetAmount = (element.patientNetAmount === null ? 0 : element.patientNetAmount);
              // element.patientDiscount = Number((element.discount === null ? 0 : element.discount));
              element.patientDiscount = parseFloat(Number(element.discount === null ? 0 : element.discount).toFixed(2));
              element.sponsorNetAmount = (element.sponsorNetAmount === null ? 0 : element.sponsorNetAmount);
              element.selectAll = false;
              // element.amount = element.quantity * element.price;
            });
            resolve(this.item);
            this.CancellationInvoiceItem.refresh();
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );

    // this.InvoicePackageDetails.bind(() =>
    //   new Promise((resolve, reject) => {
    //     try {
    //       this.packageDetails.forEach((element: any) => {
    //         element.packageStartDate = this.datepipe.transform(element.packageStartDate, this.common.datepipeFormat);
    //         element.packageEndDate = this.datepipe.transform(element.packageEndDate, this.common.datepipeFormat);
    //       });

    //       resolve(this.packageDetails);
    //       this.InvoicePackageDetails.refresh();

    //     } catch(error) {
    //       reject(error);
    //     }
    //   })
    // );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.serviceData || current.serviceData.length == 0)) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.getserviceslist("type eq 'servicegroup'", "")
        ]).then(function (response: any) {
          current.serviceData = response[0].value;
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  public addItem(groupitem: any) {
    if (this.item === undefined) { this.item = []; }
    this.item = [];
    this.servicedetails = groupitem.invoiceServiceDetails;
    groupitem?.invoiceServiceDetails?.forEach(servicegroup => {
      servicegroup.invoiceServiceItemDetails.forEach(serviceitem => {
        if (serviceitem.packageId === null || serviceitem.packageId === '00000000-0000-0000-0000-000000000000') {
          serviceitem.displayserviceDate = this.datepipe.transform(groupitem.invoiceDatetime, this.common.inputMomentDateFormat);
          this.item.push(serviceitem);
        }
      });
    });
    this.packageDetails = JSON.parse(groupitem.packageDetails || '[]')

    this.bindcompo();
    this.CancellationInvoiceItem.refresh();
    // this.InvoicePackageDetails.refresh();
  }

  public removeItem(eventId: string) {
  }

  public clearItem() {
    this.item = [];
    this.CancellationInvoiceItem.refresh();
    // this.InvoicePackageDetails.refresh();
  }
}
