import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ResourceTranslationService } from 'pck-general-components';
import { OtherDetailsModel } from '../../../models/other-details-model';

@Component({
  selector: 'psa-other-details',
  templateUrl: './other-details.component.html',
  styleUrls: ['./other-details.component.scss']
})
export class OtherDetailsComponent implements OnInit {
  @Input() PatientOtherDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() item: OtherDetailsModel;
  @Input() isRequiredReason: boolean;

  constructor(
    public translationService: ResourceTranslationService,
  ) { }


  ngOnInit() {
  }

  get f() {
    return this.PatientOtherDetailformGroup.controls;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
