import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InlineEditableTableComponent } from 'pck-general-components';
import { BaseRateplanService } from '../../../../services/baserateplan-service';

@Component({
  selector: 'acc-billing-service-details',
  templateUrl: './billing-service-details.component.html',
  styleUrls: ['./billing-service-details.component.scss']
})
export class BillingServiceDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() billingserviceDetailsformGroup: FormGroup;
  customLargeWidth = '650px';
  tableData: Array<{
    servicecode: string,
    serviceName: string,
    StdPriceOPD: number,
    StdGeneral: number,
    StdTwinSharing: number,
  }>;
  constructor(public baseRateplanService: BaseRateplanService) { }

  ngOnInit(): void {
    // this.prepareDataSource();
    this.getTableData();
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
  }

  getTableData() {
    this.tableData = [
      {
        servicecode: 'LA0365',
        serviceName: 'Acid Fast Bacilli Histological Stain(2n)',
        StdPriceOPD: 250.00,
        StdGeneral: 250.00,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0139',
        serviceName: 'Alpha Fetoprotein serum',
        StdPriceOPD: 250.00,
        StdGeneral: 250.00,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0364',
        serviceName: 'Alpha-1 Fectoprotain(amniotic Fluid)',
        StdPriceOPD: 250.00,
        StdGeneral: 250.00,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0334',
        serviceName: 'Activated Protain C Resistance',
        StdPriceOPD: 250.00,
        StdGeneral: 250.00,
        StdTwinSharing: 275.00,
      },
      {
        servicecode: 'LA0123',
        serviceName: 'Chloride 24 Hrs',
        StdPriceOPD: 250.00,
        StdGeneral: 250.00,
        StdTwinSharing: 275.00,
      }
    ]
  }


}
