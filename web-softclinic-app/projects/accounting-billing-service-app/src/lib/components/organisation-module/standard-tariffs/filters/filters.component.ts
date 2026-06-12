import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'acc-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  formGroup: FormGroup;
  constructor() { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      facility: new FormControl(),
      serviceGroup: new FormControl(),
      serviceType: new FormControl(),
      speciality: new FormControl(),
      applicableGender: new FormControl(),
      applicableVisitTypeMaster: new FormControl(),
      serviceCode: new FormControl(),
      serviceName: new FormControl(),
      
    })
  }

}
