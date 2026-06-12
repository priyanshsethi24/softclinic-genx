import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { TemplateSettingService } from '../../../services/template-setting-service';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { WebModel } from '../../../models/web-model';

@Component({
  selector: 'noti-web',
  templateUrl: './web.component.html',
  styleUrls: ['./web.component.scss']
})
export class WebComponent implements OnInit {

  @Input() item: WebModel[] = [];
  @Input() itemDetail: WebModel = new WebModel();
  @Input() webFormGroup: FormGroup;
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

  constructor(public translationService: ResourceTranslationService,
  ) {
  }

  get f() {
    return this.webFormGroup.controls;
  }

  ngOnInit() {
  }

  onStatusChange(status) {
    this.itemDetail.status = status.target.checked ? 'ACTIVE' : 'INACTIVE';
  }

  onTextValueChange(field) {
    this.itemDetail[field.text] = field.value;
  }
}
