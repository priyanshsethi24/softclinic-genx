import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { InlineEditableTableComponent, MatSelectComponent } from 'pck-general-components';

@Component({
  selector: 'acc-service-code-mapping',
  templateUrl: './service-code-mapping.component.html',
  styleUrls: ['./service-code-mapping.component.scss']
})
export class ServiceCodeMappingComponent implements OnInit {
  @ViewChild("facility", { static: true }) public facilitySelect: MatSelectComponent;
  @ViewChild("serviceGroup", { static: true }) public serviceGroupSelect: MatSelectComponent;
  @ViewChild("contractOrganisation", { static: true }) public contractOrganisationSelect: MatSelectComponent;
  @ViewChild("speciality", { static: true }) public specialitySelect: MatSelectComponent;
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Output() onCancelClick = new EventEmitter();
  servicecodeMappingformGroup: FormGroup;
  customLargeWidth = '650px';
  tableData: Array<{
    servicecode: string,
    serviceName: string,
    servicegroup: string,
    serviceType: string,
    contractservicecode: string
  }>;
  constructor(private router: Router) { }

  ngOnInit(): void {
    this.servicecodeMappingformGroup = new FormGroup({
      facility: new FormControl(null),
      serviceGroup: new FormControl(null),
      contractOrganisation: new FormControl(null),
      speciality: new FormControl(null),
    });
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
        contractservicecode: '',
      },
      {
        servicecode: 'LA0139',
        serviceName: 'Alpha Fetoprotein serum',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        contractservicecode: '',
      },
      {
        servicecode: 'LA0364',
        serviceName: 'Alpha-1 Fectoprotain(amniotic Fluid)',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        contractservicecode: '',
      },
      {
        servicecode: 'LA0334',
        serviceName: 'Activated Protain C Resistance',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        contractservicecode: '',
      },
      {
        servicecode: 'LA0123',
        serviceName: 'Chloride 24 Hrs',
        servicegroup: 'Laboratory',
        serviceType: 'Investigation',
        contractservicecode: '',
      }
    ]
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.onCancelClick.emit("Close")
  }
}
