import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'ins-service-preauth-def',
  templateUrl: './service-preauth-def.component.html',
  styleUrls: ['./service-preauth-def.component.scss']
})
export class ServicePreAuthDefComponent implements OnInit {
  formGroup: FormGroup;
  @ViewChild("tableComponent", { static: true }) public TableComponent: InlineEditableTableComponent;
  @ViewChild("limitTableComponent", { static: true }) public LimitTableComponent: InlineEditableTableComponent;
  tableData: Array<{
    IsChecked: boolean,
    VisitType: string,
    VisitAmount: string,
    AnnualAmount: string,
    TearmsYears: string,
    TearmsAmount: string,
  }>;

  constructor() { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ServiceGroup: new FormControl(""),
      visitType: new FormControl(""),
      visitTypes: new FormControl("")
    })

    this.tableData = [
      {
        IsChecked: true,
        VisitType: 'Out Patient (OP)',
        VisitAmount: '',
        AnnualAmount: '',
        TearmsYears: '',
        TearmsAmount: '',
      },
      {
        IsChecked: true,
        VisitType: 'In Patient (IP)',
        VisitAmount: '',
        AnnualAmount: '',
        TearmsYears: '',
        TearmsAmount: '',
      },
      {
        IsChecked: true,
        VisitType: 'Emergency',
        VisitAmount: '',
        AnnualAmount: '',
        TearmsYears: '',
        TearmsAmount: '',
      },
      {
        IsChecked: true,
        VisitType: 'Home Care (HC)',
        VisitAmount: '',
        AnnualAmount: '',
        TearmsYears: '',
        TearmsAmount: '',
      }
    ]
    this.TableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.LimitTableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
  }
}
