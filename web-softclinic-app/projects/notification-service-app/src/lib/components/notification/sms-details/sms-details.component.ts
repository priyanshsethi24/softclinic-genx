import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { GenericSmsModel, ProcessModel } from '../../../models/generic-sms-model';
import { SmsModel } from '../../../models/notification-model';
import { NotificationService } from '../../../services/notification-service';

@Component({
  selector: 'noti-sms-details',
  templateUrl: './sms-details.component.html',
  styleUrls: ['./sms-details.component.scss']
})
export class SmsDetailsComponent implements OnInit {
  SmsDetails: SmsModel = new SmsModel();
  submitted: boolean;
  @Input() item: SmsModel[];
  genericSmsData: GenericSmsModel = new GenericSmsModel();
  processData: ProcessModel[] = []
  @Output() onNewRowAdd = new EventEmitter<any>();
  @Output() onCloseModel = new EventEmitter<any>();
  @ViewChild('branchDetailTable', { static: true })
  providerData: any = [];
  routeData: any = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  showGenericConfig: boolean = false;
  genericSmsFormGroup: FormGroup;
  formGroup = new FormGroup({
    Provider: new FormControl("", Validators.required),
    UserName: new FormControl(null),
    SenderId: new FormControl(null),
    ApiKey: new FormControl(null),
    Url: new FormControl(null),
    Route: new FormControl("", Validators.required),
    Password: new FormControl(null),
    CountryCode: new FormControl(null),
    genericSms: new FormGroup({
      Name: new FormControl(null),
      Description: new FormControl(null),
      Url: new FormControl(null)
    })
  });
  constructor(private notificationService: NotificationService) { }

  ngOnInit() {
    this.genericSmsFormGroup = this.formGroup.controls['genericSms'] as FormGroup;

    this.notificationService.fetch_Enum("RouteList").then((response: any) => {
      this.routeData = response;
    });
    this.notificationService.fetch_Enum("ProviderList").then((response: any) => {
      this.providerData = response;
    });
    if (this.item.find(x => x.iseditmode == true)) {
      this.SmsDetails = this.item.find(x => x.iseditmode == true);
      if(this.SmsDetails.provider == "GENERIC") {
        this.showGenericConfig = true;
        this.genericSmsData = this.SmsDetails.genericSmsDetails;
        this.processData = this.genericSmsData.processData;
      }
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }
  }
  onTextValueChange(field) {
    this.SmsDetails[field.text] = field.value;
  }
  routeChange(event: any) {
    this.SmsDetails.route = event;
  }
  providerChange(event: any) {
    this.SmsDetails.provider = event;
    if(this.SmsDetails.provider == "GENERIC") {
      this.showGenericConfig = true;
    }
    else {
      this.showGenericConfig = false;
    }
  }
  addItem() {
    this.submitted = true;

    this.validation();
    if(this.formGroup.invalid) {
      return;
    }
    if(this.SmsDetails.provider == "GENERIC") {
      this.genericSmsData.processData = this.processData;
      this.SmsDetails.genericSmsDetails = this.genericSmsData;
    }
    if(this.IsEditMode) {
      this.item[this.edititemIndex] = this.SmsDetails;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.onNewRowAdd.emit(this.SmsDetails);
      this.item.push(this.SmsDetails);
    }
    this.IsEditMode = false;
    this.SmsDetails = new SmsModel();
    this.onCloseModel.emit(true);
    this.submitted = false;
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addItem();
  }
  onBackClick() {
    if(this.IsEditMode) {
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
    }
    //this.modalService.dismissAll();
    this.onCloseModel.emit(true);
  }
  validation() {
    var checkInfo = this.item.find(x => x.provider == this.SmsDetails.provider && x.route == this.SmsDetails.route && x.iseditmode != this.SmsDetails.iseditmode);
    if(checkInfo) {
      this.formGroup.controls["Route"].setErrors({ CustomError: true });
    } else {
      this.formGroup.controls["Route"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }
}
