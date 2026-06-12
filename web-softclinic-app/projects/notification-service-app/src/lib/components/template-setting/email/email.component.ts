import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { EmailModel } from '../../../models/email-model';
import { TemplateSettingService } from '../../../services/template-setting-service';

@Component({
  selector: 'noti-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss']
})
export class EmailComponent implements OnInit {
  NotifyToData: any = [];
  @Input() item: EmailModel[] = [];
  @Input() itemDetail: EmailModel = new EmailModel();
  @Input() emailFormGroup: FormGroup;
  @Input() submitted = false;
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    sanitize: false,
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

  constructor(private templateSettingService: TemplateSettingService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) {
  }
  get f() {
    return this.emailFormGroup.controls;
  }

  ngOnInit() {
    console.log(this.emailFormGroup)
  }

  onStatusChange(status) {
    this.itemDetail.status = status.target.checked ? 'ACTIVE' : 'INACTIVE';
  }

  translationServicefuc(transstring) {
    return this.translationService.translate(transstring);
  }
}
