import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { GenericSmsModel, ProcessModel } from '../../models/generic-sms-model';

@Component({
  selector: 'noti-generic-sms-configuration',
  templateUrl: './generic-sms-configuration.component.html',
  styleUrls: ['./generic-sms-configuration.component.scss']
})
export class GenericSmsConfigurationComponent implements OnInit {
  @ViewChild('GenericSms', { static: true })
  public GenericSms: InlineEditableTableComponent;
  @Input() data: ProcessModel[] = [];
  @Input() item: GenericSmsModel = new GenericSmsModel();
  public errors: ErrorResponse[] = [];
  @Input() genericSmsFormGroup: FormGroup;
  processInfoformGroup = new FormGroup({
    Name: new FormControl(null),
    Value: new FormControl(null),
  })
  // genericSmsFormGroup = new FormGroup({
  //   Name: new FormControl(null),
  //   Description: new FormControl(null),
  //   Url: new FormControl(null)
  // })
  constructor(public common: CommonMethod) { }

  ngOnInit() {
    this.bindcompo();
  }
  public bindcompo() {
    this.GenericSms.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.GenericSms.refresh();
  }

  public getData() {
    return this.GenericSms.dataSource.data;
  }

  public additem() {
    let item = new ProcessModel();
    item.name = "";
    item.value = "";
    this.GenericSms.addItem(item);
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

  }

  onBackClick() {
  }
}
