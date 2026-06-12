import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'ins-service-copay-override',
  templateUrl: './service-copay-override.component.html',
  styleUrls: ['./service-copay-override.component.scss']
})
export class ServiceCoPayOverrideComponent implements OnInit {
  formGroup: FormGroup;
  constructor() { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ServiceGroup: new FormControl(""),
      visitType: new FormControl(""),
      chargePattern: new FormControl(""),
      chargeType: new FormControl(""),
      chargeTypeValue: new FormControl(""),
      visitTypeApp: new FormControl(""),
      coChargePattern: new FormControl(""),
      coChargeType: new FormControl(""),
      coChargeTypeValue: new FormControl("")
    })
  }
}
