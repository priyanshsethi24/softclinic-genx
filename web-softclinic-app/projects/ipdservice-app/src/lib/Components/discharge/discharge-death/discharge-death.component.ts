import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DischargeDeathDetailModel } from '../../../models/discharge-model';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-discharge-death',
  templateUrl: './discharge-death.component.html',
  styleUrls: ['./discharge-death.component.scss']
})
export class DischargeDeathComponent implements OnInit {

  @Input() item: DischargeDeathDetailModel;
  @Input() formGroup: FormGroup;
  @Input() isExpiredDeath: boolean = false;
  public disDate: Date;
  public admDate: Date;
  public deathDate: Date;
  @ViewChild('doctorData') public doctorDataComponent: MatSelectComponent;
  constructor(public sharedservice: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorDataComponent.setDataSource(response);
    });

    this.updateValidators();
  }

  updateValidators() {
    if(this.isExpiredDeath) {
      this.formGroup.get('declarationDate').setValidators([Validators.required]);
      this.formGroup.get('declarationTime').setValidators([Validators.required]);
      this.formGroup.get('declaredBy').setValidators([Validators.required]);
    } else {
      this.formGroup.get('declarationDate').clearValidators();
      this.formGroup.get('declarationTime').clearValidators();
      this.formGroup.get('declaredBy').clearValidators();
    }
    this.formGroup.get('declarationDate').updateValueAndValidity();
    this.formGroup.get('declarationTime').updateValueAndValidity();
    this.formGroup.get('declaredBy').updateValueAndValidity();
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'declarationDate') {
      this.item.declarationDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onDeclaredbySelectedChange(event) {
    this.item.declaredBy = event;
  }
  isroutinevisitChanged(item, isAutoSelectedValue = false) {
    if (!isAutoSelectedValue)
      this.item.isDeathCertificateIssued = !item.isDeathCertificateIssued;

    this.formGroup.get('isDeathCertificateIssued').setValue(this.item.isDeathCertificateIssued);
  }

  public onreferredtoChange(event) {
    this.item.isMortuary = event.value;
  }
  isValidDate(item) {
    let dated = new Date(this.item.declarationDate);
    let date = new Date(this.item.dischargeDate);
    let date1 = new Date(this.item.admissionDate);

    this.deathDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.disDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.admDate = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());

    if(this.admDate && this.disDate >= this.deathDate) {
      this.formGroup.controls["declarationDate"].setErrors({ 'incorrect': true });
      this.formGroup.updateValueAndValidity();
      return;
    } else {
      this.formGroup.controls['declarationDate'].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }


}
