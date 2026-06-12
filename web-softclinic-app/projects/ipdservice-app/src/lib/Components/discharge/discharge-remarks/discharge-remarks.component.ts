import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DischargeRemarksModel } from '../../../models/discharge-model';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-discharge-remarks',
  templateUrl: './discharge-remarks.component.html',
  styleUrls: ['./discharge-remarks.component.scss']
})
export class DischargeRemarksComponent implements OnInit {

  @Input() item: DischargeRemarksModel;
  @Input() formGroup: FormGroup;
  @Input() isDischargeType: string;

  lamadama: boolean = false;
  abscond: boolean = false;
  // @ViewChild('doctorData') public doctorDataComponent: MatSelectComponent;

  doctorData: CommonDropdownModel[] = [];

  constructor(public sharedservice: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorData = response;
      //   this.doctorDataComponent.setDataSource(response);

    });

    if (this.isDischargeType == 'ABSCOND') {
      this.lamadama = false;
      this.abscond = true;
    } else if (this.isDischargeType == 'DAMALAMA' || this.isDischargeType == 'DAMA' || this.isDischargeType == 'LAMA') {
      this.abscond = false;
      this.lamadama = true;
    } else {
      this.lamadama = false;
      this.abscond = false;
    }
    this.formGroup.updateValueAndValidity()
  }

  onauthorizationpatientChange(item) {
    this.item.isAuthorizationFromPatient = !item.isAuthorizationFromPatient;
  }

  onconsultantselection(item) {
    this.item.approvedConsultant = item;
  }

  onReportedDateChange(datevalue, fieldName) {
    if (fieldName === 'reportedDate') {
      this.item.reportedDate = datevalue;
    }
  }

  onReportedTimeChange(field) {
    this.item.reportedTime = field.value;
  }

  visibleLamaDamaAbscond(event) {
    if (event == 'ABSCOND') {
      this.lamadama = false;
      this.abscond = true;

      this.formGroup.get("reportedDate").setValidators([Validators.required]);
      this.formGroup.get("reportedTime").setValidators([Validators.required]);
      this.formGroup.get("approvedConsultant").setErrors(null);

    } else if (event == 'DAMALAMA' || event == 'DAMA' || event == 'LAMA') {
      this.abscond = false;
      this.lamadama = true;
      this.formGroup.get("reportedDate").setErrors(null);
      this.formGroup.get("reportedTime").setErrors(null);
      this.formGroup.get("approvedConsultant").setValidators([Validators.required]);


    } else {
      this.lamadama = false;
      this.abscond = false;
      this.formGroup.get("approvedConsultant").setErrors(null);
      this.formGroup.get("reportedDate").setErrors(null);
      this.formGroup.get("reportedTime").setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
