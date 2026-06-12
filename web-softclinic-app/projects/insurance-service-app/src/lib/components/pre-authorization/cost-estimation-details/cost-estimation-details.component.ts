import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TableActionColumn } from 'pck-general-components';

@Component({
  selector: 'ins-cost-estimation-details',
  templateUrl: './cost-estimation-details.component.html',
  styleUrls: ['./cost-estimation-details.component.css']
})
export class CostEstimationDetailsComponent implements OnInit {

  costEstimationFormGroup : FormGroup = new FormGroup({
    estimationRequest : new FormControl(),
    expectedDate : new FormControl(),
    expectedLength : new FormControl(),
    approvedLength : new FormControl(),
    billingClass : new FormControl(),
    roomCharges : new FormControl(),
    dailyHourly : new FormControl(),
    noOfDaysHours : new FormControl(),
    charges : new FormControl(),
    bedCharges : new FormControl(),
    bedCurrencyId : new FormControl(),
    surgicalProcedure : new FormControl(),
    price : new FormControl(),
    quantity : new FormControl(),
    totalPrice : new FormControl(),
    surgicalProcedureCharges : new FormControl(),
    surgicalProcedureChargesId : new FormControl(),
    estimationCharges : new FormControl(),
    estimationChargesId : new FormControl(),
    ApprovedAmt : new FormControl(),
    ApprovedAmtId : new FormControl(),
  });

  step = 0;

  constructor() { }

  ngOnInit(): void {
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Common.Remove",
      click: (row: any) => {;
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    }
  ]

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

}
