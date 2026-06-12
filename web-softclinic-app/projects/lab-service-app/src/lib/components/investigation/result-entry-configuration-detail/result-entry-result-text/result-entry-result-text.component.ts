import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ResultEntryResultText } from '../../../../models/result-entry-result-text';
import { FormControl, FormGroup } from '@angular/forms';
import { ResourceTranslationService } from 'pck-general-components';
@Component({
  selector: 'lab-result-entry-result-text',
  templateUrl: './result-entry-result-text.component.html',
  styleUrls: ['./result-entry-result-text.component.scss']
})
export class ResultEntryResultTextComponent implements OnInit {
  @Input() item: ResultEntryResultText;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() disableAllFields: boolean = false;

  ResultEntryResultText: FormGroup = new FormGroup({
    srNo: new FormControl(null),
    id: new FormControl(null),
    resultEntryConfigurationDetailCode: new FormControl(null),
    resultEntryText: new FormControl(null)
  });

  constructor(
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    console.log(this.item)
    if(this.disableAllFields) {
      this.formGroup.controls['resultEntryText'].disable();
    }
    else {
      this.formGroup.controls['resultEntryText'].enable();
    }
  }

  get f() {
    return this.ResultEntryResultText.controls;
  }

  onTextAreaValueChange(value: string) {
    this.item.resultEntryText = value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
