import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel } from 'pck-general-components';
import { AdvanceDetailModel } from '../../../models/purchase-order-model';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'invt-purchase-advance',
  templateUrl: './purchase-advance.component.html',
  styleUrls: ['./purchase-advance.component.css']
})
export class PurchaseAdvanceComponent implements OnInit {

  @Input() item: AdvanceDetailModel;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  recoveryData: any;
  termtypeData: any;
  currencyData: any;

  constructor(private sharedService: SharedService) { }

  ngOnInit(): void {
    this.BindMasterData();
  }

  private syncControlValue(controlName: string, value: any) {
    this.formGroup?.controls?.[controlName]?.setValue(value, { emitEvent: false });
  }

  private syncCurrencyControlsFromItem() {
    this.syncControlValue("advanceCurr", this.item?.advanceCurr ?? null);
    this.syncControlValue("amountCurr", this.item?.amountCurr ?? null);
    this.syncControlValue("balanceCurr", this.item?.balanceCurr ?? null);
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("TermType"),
        this.sharedService.fetch_Enum_From_stockIssueMethod("RecoveryType"),
        this.sharedService.getBaseCurrencyList("", "")
      ]).then(function (response: any) {
        console.log(response)
        current.termtypeData = response[0];
        current.recoveryData = response[1];
        current.currencyData = response[2].value;

        // Ensure reactive form currency controls reflect any pre-set defaults.
        current.syncCurrencyControlsFromItem();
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

  onrecoverySelection(event) {
    this.item.recoveryType = event;
  }

  onadvcurr(event) {
    this.item.advanceCurr = event;
    this.syncControlValue("advanceCurr", this.item.advanceCurr);
  }

  onamutcurr(event) {
    this.item.amountCurr = event;
    this.syncControlValue("amountCurr", this.item.amountCurr);
  }

  onbalancurr(event) {
    this.item.balanceCurr = event;
    this.syncControlValue("balanceCurr", this.item.balanceCurr);
  }

}
