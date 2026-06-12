import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'acc-rateplan-standrad-service-details',
  templateUrl: './rateplan-standrad-service-details.component.html',
  styleUrls: ['./rateplan-standrad-service-details.component.scss']
})
export class RateplanStandradServiceDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  serviceDetailsformGroup: FormGroup;
  customLargeWidth = '650px';
  tableData: Array<{
    servicecode: string,
    serviceName: string,
    servicegroup: string,
    serviceType: string,
    basePrice: number,
    planRate: number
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

  getTableData() {
    this.tableData = [
      {
        servicecode: 'LA0365',
        serviceName: 'Acid Fast Bacilli Histological Stain(2n)',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        basePrice: 250.00,
        planRate: 0
      },
      {
        servicecode: 'LA0139',
        serviceName: 'Alpha Fetoprotein serum',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        basePrice: 290.00,
        planRate: 0
      },
      {
        servicecode: 'LA0364',
        serviceName: 'Alpha-1 Fectoprotain(amniotic Fluid)',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        basePrice: 290.00,
        planRate: 0
      },
      {
        servicecode: 'LA0334',
        serviceName: 'Activated Protain C Resistance',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        basePrice: 350.00,
        planRate: 0
      },
      {
        servicecode: 'LA0123',
        serviceName: 'Chloride 24 Hrs',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        basePrice: 80.00,
        planRate: 0
      }
    ]
  }

}
