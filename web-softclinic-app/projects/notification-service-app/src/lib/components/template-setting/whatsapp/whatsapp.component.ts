import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { WhatsappModel } from '../../../models/whatsapp-model';
import { TemplateSettingService } from '../../../services/template-setting-service';

@Component({
  selector: 'noti-whatsapp',
  templateUrl: './whatsapp.component.html',
  styleUrls: ['./whatsapp.component.scss']
})
export class WhatsappComponent implements OnInit {
  @Input() item: WhatsappModel[] = [];
  @Input() itemDetail: WhatsappModel = new WhatsappModel();
  @Input() whatsappFormGroup: FormGroup;
  @Input() submitted = false;

  constructor(public translationService: ResourceTranslationService,
  ) {
  }
  get f() {
    return this.whatsappFormGroup.controls;
  }
  ngOnInit() {
  }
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

  onStatusChange(status) {
    this.itemDetail.status = status.target.checked ? 'ACTIVE' : 'INACTIVE';
  }
}
