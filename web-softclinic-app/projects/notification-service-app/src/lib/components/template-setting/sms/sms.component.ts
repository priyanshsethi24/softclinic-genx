import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { TemplateSettingService } from '../../../services/template-setting-service';
import { SmsModel } from '../../../models/sms-model';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { NotificationService } from '../../../services/notification-service';

@Component({
  selector: 'noti-sms',
  templateUrl: './sms.component.html',
  styleUrls: ['./sms.component.scss']
})
export class SmsComponent implements OnInit {
  @Input() item: SmsModel[] = [];
  @Input() itemDetail: SmsModel = new SmsModel();
  @Input() smsFormGroup: FormGroup;
  @Input() submitted = false;
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ]
  };
  smsTypeData: any[] = [];

  constructor(private notificationService: NotificationService,
    public translationService: ResourceTranslationService,
  ) {
  }
  get f() {
    return this.smsFormGroup.controls;
  }
  ngOnInit() {
    console.log(this.itemDetail)
    this.notificationService.fetch_Enum("RouteList").then((response: any) => {
      this.smsTypeData = response;
    });
  }

  onStatusChange(status) {
    this.itemDetail.status = status.target.checked ? 'ACTIVE' : 'INACTIVE';
  }

  smsTypeChange(event: any) {
    this.itemDetail.smsType = event;
  }

  onTextValueChange(field) {
    this.itemDetail[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
