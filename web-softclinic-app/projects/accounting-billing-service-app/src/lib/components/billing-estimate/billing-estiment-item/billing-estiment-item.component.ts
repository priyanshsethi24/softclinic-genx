import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonMethod, FormValidationService, ResourceTranslationService, TableActionColumn, TableComponent } from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { BillingEstimentServiceItemDetail } from '../../../models/BillingEstimentServiceItemDetail-model';

@Component({
  selector: 'acc-billing-estiment-item',
  templateUrl: './billing-estiment-item.component.html',
  styleUrls: ['./billing-estiment-item.component.scss']
})
export class BillingEstimentItemComponent implements OnInit {

  @ViewChild('InvoicesServiceItem', { static: true }) public Invoices: TableComponent;
  @Input() item: BillingEstimentServiceItemDetail[];
  @Input() isLineWiseDiscount: boolean = false;
  @Output() onDeleteService = new EventEmitter<any>();
  @Output() onEditService = new EventEmitter<any>();
  @Output() allData = new EventEmitter<any>();
  @Input() DiscountData: any;

  constructor(
    private _decimalPipe: DecimalPipe,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
  ) { }

  ngOnInit() {
    console.log(this.item);
    this.bindcompo();
    this.Invoices.bindFooterRow(() =>
      new Promise((resolve, reject) => {
        var totldata = this.Invoices.dataSource.data;
        var qty = 0;
        var amt = 0;

        for(var i = 0; i < totldata.length; i++) {
          qty = qty + parseInt(totldata[i].quantity);
          // price = price + parseInt(totldata[i].price);
          amt = amt + parseFloat(totldata[i].amount);
        }
        var footerRow: any = {};
        // footerRow['SrNo'] = "mainBilling.RequisitionNumber";
        footerRow['serviceName'] = "Grand Total";
        footerRow['serviceDoctorName'] = "";
        footerRow['displayserviceDate'] = "";
        footerRow['displayprice'] = "";
        footerRow['quantity'] = "";
        footerRow['displayamount'] = this._decimalPipe.transform(Number(amt), "1.2-2");
        footerRow['amount'] = this._decimalPipe.transform(Number(amt), "1.2-2");
        resolve(footerRow);
      })
    );
    SwalLoaderUtility.hideLoader();
  }

  public bindcompo() {
    this.Invoices.bind(() =>
      new Promise((resolve, reject) => {
        SwalLoaderUtility.showLoader();
        console.log(this.item);
        this.item.forEach(element => {
          if (element.quantity == null || element.quantity == undefined) {
            element.quantity = 0;
          }

          if(element.price == null || element.price == undefined) {
            element.price = 0;
          }
          element.serviceDate = new Date();
        });

        this.allData.emit(this.item);
        resolve(this.item);

        SwalLoaderUtility.hideLoader();
      })
    );
    this.Invoices.refresh();
  }



  public addItem(groupitem: any) {
    if (this.item.filter(x => x.serviceId == groupitem.serviceId).length <= 0) {
      this.item.push(groupitem);
      this.Invoices.refresh();
    }
  }
  public clearItem() {
    this.item = [];
    this.Invoices.refresh();
  }
  public removeItem(eventId: string) {
    var _item = this.item.filter(x => x.serviceId == eventId)[0];
    if(_item != null && _item != undefined) {
      var indx = this.item.indexOf(_item);
      this.item.splice(indx, 1);
    }
    // this.item = this.item.filter(x => x.serviceGroupId != eventId);
    this.Invoices.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.onDeleteService.emit(row.srNo);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true; // Always enable delete
      },
    },
    {
      icon: "edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.onEditService.emit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true; // Always enable delete
      },
    },
  ];

  onServiceDate(event: any, row: any) {
    row.serviceDate = new Date(event.target.value)
    // if (new Date() < new Date(event.target.value)) {
    //   row.serviceDate = new Date();
    // } else {
    //   row.serviceDate = new Date(event.target.value);
    // }
  }


}

