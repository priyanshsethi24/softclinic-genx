import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MatSelectComponent } from 'pck-general-components';

@Component({
  selector: 'acc-rate-plan-standard-criteria',
  templateUrl: './rate-plan-standard-criteria.component.html',
  styleUrls: ['./rate-plan-standard-criteria.component.scss']
})
export class RatePlanStandardCriteriaComponent implements OnInit {
  @ViewChild("tariffsName", { static: true }) public tariffsNameSelect: MatSelectComponent;
  @ViewChild("modificationValue", { static: true }) public modificationValueSelect: MatSelectComponent;
  @ViewChild("Roundoff", { static: true }) public RoundoffSelect: MatSelectComponent;
  searchcriteriaformGroup: FormGroup;
  constructor() { }

  ngOnInit(): void {
    this.searchcriteriaformGroup = new FormGroup({
      tariffsName: new FormControl(null),
      modificationValue: new FormControl(null),
      Roundoff: new FormControl(null),
      filterby: new FormControl(null),
      filtervalue: new FormControl(null),
    });
  }

}
