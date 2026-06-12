import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { WebModel } from '../../../models/notification-model';

@Component({
  selector: 'noti-web-details',
  templateUrl: './web-details.component.html',
  styleUrls: ['./web-details.component.css']
})
export class WebDetailsComponent implements OnInit {

  WebDetails: WebModel = new WebModel();
  @Input() item: WebModel[] = [];

  @Output() onCloseModel = new EventEmitter<any>();
  @Output() onNewRowAddWeb = new EventEmitter<any>();

  submitted = false;
  IsEditMode: any;
  edititemIndex: any;

  formGroup = new FormGroup({
    messagingSenderId: new FormControl("", Validators.required),
    apiKey: new FormControl("", Validators.required),
    authDomain: new FormControl("", Validators.required),
    projectId: new FormControl("", Validators.required),
    storageBucket: new FormControl("", Validators.required),
    appId: new FormControl("", Validators.required),
    measurementId: new FormControl("", Validators.required)
  });

  constructor() {
  }

  ngOnInit(): void {
    if(this.item.length > 0) {
      //this.item.find(x => x.iseditmode == true);
      this.WebDetails = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }
  }

  onBackClick() {
    if(this.IsEditMode) {
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
    }
    this.onCloseModel.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.IsEditMode) {
      this.item[this.edititemIndex] = this.WebDetails;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      //this.item = [];
      this.item.push(this.WebDetails);
      this.onNewRowAddWeb.emit(this.WebDetails);
    }
    this.IsEditMode = false;
    this.WebDetails = new WebModel();
    this.submitted = false;
    (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
  }

  onTextValueChange(field) {
    this.WebDetails[field.text] = field.value;
  }

}
