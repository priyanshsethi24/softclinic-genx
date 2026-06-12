import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ResourceTranslationService } from 'pck-general-components';
import { AdmissionNotesModel } from '../../../models/directadmission-model';

@Component({
  selector: 'ipd-admission-notes',
  templateUrl: './admission-notes.component.html',
  styleUrls: ['./admission-notes.component.scss']
})
export class AdmissionNotesComponent implements OnInit {

  @Input() item: AdmissionNotesModel;
  @Input() formGroup: FormGroup;

  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
