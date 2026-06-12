import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PurchaseOrderModel } from '../../../models/purchase-order-model';
import { PurchaseOrderService } from '../../../services/purchase-order-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'invt-purchase-lc-details',
  templateUrl: './purchase-lc-details.component.html',
  styleUrls: ['./purchase-lc-details.component.css']
})
export class PurchaseLcDetailsComponent implements OnInit {

  @Input() item: PurchaseOrderModel;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  agemtData: any;

  constructor(private sharedService: SharedService,
    public purchaseOrderService: PurchaseOrderService) { }

  ngOnInit(): void {
    this.BindMasterData();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getVendorsSupplier("vendorType in ('AGENT')", "*", false),
      ]).then(function (response: any) {
        current.agemtData = response[0].value;
        resolve();
      });
    });
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onagentSelection(event) {
    this.item.agentId = event;
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'StartDate') {
      this.item.startDate = datevalue;
    }
    if(fieldName === 'EndDate') {
      this.item.endDate = datevalue;
    }
  }
}
