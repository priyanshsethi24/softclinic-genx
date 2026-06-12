import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DischargeBillClearanceDetailModel } from '../../../models/discharge-model';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-discharge-clearance',
  templateUrl: './discharge-clearance.component.html',
  styleUrls: ['./discharge-clearance.component.scss']
})
export class DischargeClearanceComponent implements OnInit {

  @Input() item: DischargeBillClearanceDetailModel;
  @Input() formGroup: FormGroup;

  constructor(public sharedservice: SharedService) { }

  ngOnInit(): void {
  }

  onauthorizationclearenceChange(item) {
    this.item.isClearanceWithAuthorization = !item.isClearanceWithAuthorization;
  }

  onauthoriserselection(event) {
    this.item.authoriserBy = event;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

}
