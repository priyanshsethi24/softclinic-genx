import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { EmailProviderModel } from '../../../models/provider-model';

@Component({
  selector: 'noti-email-provider',
  templateUrl: './email-provider.component.html',
  styleUrls: ['./email-provider.component.scss']
})
export class EmailProviderComponent implements OnInit {

  @Input() item: EmailProviderModel = new EmailProviderModel();
  @Input() formGroup: FormGroup;
  @Input() submitted = false;

  constructor(private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) {
  }
  get femail() {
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
