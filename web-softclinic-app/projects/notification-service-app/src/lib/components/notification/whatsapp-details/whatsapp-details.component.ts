import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { WhatsappModel } from '../../../models/notification-model';

@Component({
  selector: 'noti-whatsapp-details',
  templateUrl: './whatsapp-details.component.html',
  styleUrls: ['./whatsapp-details.component.scss']
})
export class WhatsappDetailsComponent implements OnInit {
  WhatsappDetails: WhatsappModel = new WhatsappModel();
  @Input() item: WhatsappModel[] = [];

  @Output() onCloseModel = new EventEmitter<any>();
  @Output() onNewRowWhatsappAdd = new EventEmitter<any>();

  submitted = false;
  IsEditMode: any;
  edititemIndex: any;

  formGroup = new FormGroup({
    ApiKey: new FormControl("", Validators.required),
    AppName: new FormControl("", Validators.required),
    BusinessAccountNumber: new FormControl("", [Validators.required, Validators.pattern("^[0-9]+$"), Validators.maxLength(10)])
  });


  constructor() { }

  ngOnInit(): void {
    if (this.item.find(x => x.iseditmode == true)) {
      this.WhatsappDetails = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }
  }
  onTextValueChange(field) {
    this.WhatsappDetails[field.text] = field.value;
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.IsEditMode) {
      this.item[this.edititemIndex] = this.WhatsappDetails;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.item.push(this.WhatsappDetails);
      this.onNewRowWhatsappAdd.emit(this.WhatsappDetails);
    }
    this.IsEditMode = false;
    this.WhatsappDetails = new WhatsappModel();
    this.submitted = false;
    (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
  }
  onBackClick() {
    if(this.IsEditMode) {
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
    }
    this.onCloseModel.emit();
  }
}
