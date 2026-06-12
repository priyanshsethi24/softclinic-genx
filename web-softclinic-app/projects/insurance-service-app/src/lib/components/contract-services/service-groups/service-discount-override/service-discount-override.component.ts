import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'ins-service-discount-override',
  templateUrl: './service-discount-override.component.html',
  styleUrls: ['./service-discount-override.component.scss']
})
export class ServiceDiscountOverrideComponent implements OnInit {
  formGroup: FormGroup;
  constructor() { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ServiceGroup: new FormControl(""),
      visitType: new FormControl(""),
      chargeType: new FormControl(""),
      discountCharge: new FormControl(""),
      chargeTypeValue: new FormControl(""),
      discountChargeValue: new FormControl("")
    })
  }

}
