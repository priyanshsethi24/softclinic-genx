import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { SmsProviderModel } from '../../../models/provider-model';

@Component({
  selector: 'noti-sms-provider',
  templateUrl: './sms-provider.component.html',
  styleUrls: ['./sms-provider.component.scss']
})
export class SmsProviderComponent implements OnInit {

  @Input() item: SmsProviderModel = new SmsProviderModel();
  @Input() formGroup: FormGroup;
  @Input() submitted = false;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) {
  }
  get fsms() {
    return this.formGroup.controls;
  }
  ngOnInit() {
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
