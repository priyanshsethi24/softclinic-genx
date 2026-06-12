import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'ins-service-amount-authorization',
  templateUrl: './service-amount-authorization.component.html',
  styleUrls: ['./service-amount-authorization.component.scss']
})
export class ServiceAmountAuthorizationComponent implements OnInit {
  @ViewChild("tableComponent", { static: true }) public TableComponent: InlineEditableTableComponent;
  formGroup: FormGroup;
  tableData: Array<{
    IsChecked: boolean,
    VisitType: string,
    AmountPattern: string,
    Amount: string,
  }>;

  constructor() { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ServiceGroup: new FormControl(""),
      visitType: new FormControl(""),
      AmountPattern: new FormControl(""),
      preType: new FormControl(""),
      preValue: new FormControl("")
    })
    this.tableData = [
      {
        IsChecked: true,
        VisitType: 'Out Patient (OP)',
        AmountPattern: '',
        Amount: '',
      },
      {
        IsChecked: true,
        VisitType: 'In Patient (IP)',
        AmountPattern: '',
        Amount: '',
      },
      {
        IsChecked: true,
        VisitType: 'Emergency',
        AmountPattern: '',
        Amount: '',
      },
      {
        IsChecked: true,
        VisitType: 'Home Care (HC)',
        AmountPattern: '',
        Amount: '',
      },
    ]
    this.TableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
  }
}
