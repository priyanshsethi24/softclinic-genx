import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { CancellationSettlementItem } from '../../../models/cancellation-model';

@Component({
  selector: 'acc-invoice-detail-item',
  templateUrl: './invoice-detail-item.component.html',
  styleUrls: ['./invoice-detail-item.component.scss']
})
export class InvoiceDetailItemComponent implements OnInit {


  @ViewChild('CancellationInvoiceItemDetail', { static: true }) public CancellationInvoiceItemDetail: InlineEditableTableComponent;
  @Input() item: CancellationSettlementItem[];
  itemSettlement: CancellationSettlementItem;
  constructor(public datepipe: DatePipe,
    public common: CommonMethod) { }

  ngOnInit() {
    console.log(this.item)
    //this.bindcompo();
  }

  public bindcompo() {
    this.CancellationInvoiceItemDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );
  }

  public addItem(groupitem: any) {
    if (this.item === undefined) { this.item = []; }
    this.item = [];
    this.itemSettlement = new CancellationSettlementItem();
    this.itemSettlement.code = groupitem.code;
    this.itemSettlement.createdAt = this.datepipe.transform(groupitem.createdAt, this.common.datepipeFormat);
    // this.itemSettlement.createdAt = this.datepipe.transform(groupitem.createdAt, this.common.inputMomentDateFormat);
    this.itemSettlement.totalInvoiceAmount = groupitem.settlementDetail.totalPayableAmount;
    this.item.push(this.itemSettlement);
    this.bindcompo();
    this.CancellationInvoiceItemDetail.refresh();
  }

  public removeItem(eventId: string) {
  }

  public clearItem() {
    this.item = [];
    this.CancellationInvoiceItemDetail.refresh();
  }
}
