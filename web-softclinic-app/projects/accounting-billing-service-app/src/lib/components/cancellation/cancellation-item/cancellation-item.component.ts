import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { InvoiceServiceItemDetail } from '../../../models/invoice-service-item-detail';
import { BillingService } from '../../../services/billing-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'acc-cancellation-item',
  templateUrl: './cancellation-item.component.html',
  styleUrls: ['./cancellation-item.component.scss']
})
export class CancellationItemComponent implements OnInit {

  @ViewChild('CancellationInvoiceItem', { static: true }) public CancellationInvoiceItem: InlineEditableTableComponent;
  @ViewChild('InvoicePackageDetails', { static: true }) public InvoicePackageDetails: InlineEditableTableComponent;
  @Input() item: any;
  packageDetails: any;
  serviceData: CommonDropdownModel[] = [];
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
              element.patientDiscount = Number((element.discount === null ? 0 : element.discount));
              element.sponsorNetAmount = (element.sponsorNetAmount === null ? 0 : element.sponsorNetAmount);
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

    this.InvoicePackageDetails.bind(() =>
      new Promise((resolve, reject) => {
        try {
          this.packageDetails.forEach((element: any) => {
            element.packageStartDate = this.datepipe.transform(element.packageStartDate, this.common.datepipeFormat);
            element.packageEndDate = this.datepipe.transform(element.packageEndDate, this.common.datepipeFormat);
          });

          resolve(this.packageDetails);
          this.InvoicePackageDetails.refresh();

        } catch(error) {
          reject(error);
        }
      })
    );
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
    this.InvoicePackageDetails.refresh();
  }

  public removeItem(eventId: string) {
  }

  public clearItem() {
    this.item = [];
    this.CancellationInvoiceItem.refresh();
    this.InvoicePackageDetails.refresh();
  }
}
