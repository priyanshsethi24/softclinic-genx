import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'ins-billing-servicedetails',
  templateUrl: './billing-servicedetails.component.html',
  styleUrls: ['./billing-servicedetails.component.scss']
})
export class BillingServicedetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() BillingClassDetailsformGroup: FormGroup;
  customLargeWidth = '650px';
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];
  tableData: Array<{
    servicecode: string,
    serviceName: string,
    StdPriceOPD: number,
    DebtorPriceOPD: number,
    StdGeneral: number,
    DebtorGeneral: number,
    StdTwinSharing: number,
  }>;
  constructor() { }

  ngOnInit(): void {
    this.getTableData();
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [current.slice(0, position), event.key == 'Decimal' ? '.' : event.key, current.slice(position)].join('');
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  getTableData() {
    this.tableData = [
      {
        servicecode: 'LA0365',
        serviceName: 'Acid Fast Bacilli Histological Stain(2n)',
        StdPriceOPD: 250.00,
        DebtorPriceOPD: 0,
        StdGeneral: 250.00,
        DebtorGeneral: 0,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0139',
        serviceName: 'Alpha Fetoprotein serum',
        StdPriceOPD: 250.00,
        DebtorPriceOPD: 0,
        StdGeneral: 250.00,
        DebtorGeneral: 0,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0364',
        serviceName: 'Alpha-1 Fectoprotain(amniotic Fluid)',
        StdPriceOPD: 250.00,
        DebtorPriceOPD: 0,
        StdGeneral: 250.00,
        DebtorGeneral: 0,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0334',
        serviceName: 'Activated Protain C Resistance',
        StdPriceOPD: 250.00,
        DebtorPriceOPD: 0,
        StdGeneral: 250.00,
        DebtorGeneral: 0,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0123',
        serviceName: 'Chloride 24 Hrs',
        StdPriceOPD: 250.00,
        DebtorPriceOPD: 0,
        StdGeneral: 250.00,
        DebtorGeneral: 0,
        StdTwinSharing: 275.00,
      }
    ]
  }

}
