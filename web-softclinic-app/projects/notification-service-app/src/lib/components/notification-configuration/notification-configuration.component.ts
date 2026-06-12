import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { NotificationConfigurationModel } from '../../models/notification-configuration-model';
import { jsonModel } from '../../models/notification-model';
import { NotificationConfigService } from '../../services/notification-config-service';
import { NotificationService } from '../../services/notification-service';

@Component({
  selector: 'noti-notification-configuration',
  templateUrl: './notification-configuration.component.html',
  styleUrls: ['./notification-configuration.component.scss']
})
export class NotificationConfigurationComponent implements OnInit {
  item: NotificationConfigurationModel = new NotificationConfigurationModel();
  emailHeader: string;
  smsHeader: string;
  showEmail: boolean = true;
  showSms: boolean = false;
  showWhatsapp: boolean = false;
  emailTypeData: any = [];
  routeTransectionalData: any = [];
  routePromotionalData: any = [];
  routeOtpData: any = [];
  submitted: boolean;
  jsonModelList: jsonModel[] = [];
  jsonModel: jsonModel = new jsonModel();
  smsList: any = [];
  emailList: any = [];
  whatsappTypeData: any = [];
  whatsappHeader: string;

  formGroup = new FormGroup({
    Name: new FormControl(null),
    TransectionalRoute: new FormControl(null),
    PromotionalRoute: new FormControl(null),
    OTPRoute: new FormControl(null),
    WhatsappTypeName: new FormControl(null)
  });
  constructor(public translationService: ResourceTranslationService,
    private notificationService: NotificationService,
    private formValidationService: FormValidationService,
    private notificationConfigService: NotificationConfigService) { }

  ngOnInit() {
    this.emailHeader = this.translationService.translate("Notification.emailHeader");
    this.smsHeader = this.translationService.translate("Notification.smsHeader");
    this.whatsappHeader = this.translationService.translate("Notification.whatsappHeader");
    this.bindDropDownData();
    this.notificationConfigService.getnotification().then((response) => {
      if (response)
        this.item = response;
      else
        this.item = new NotificationConfigurationModel();
    });
  }
  onChange(item, field) {
    if(field === "isEmail") {
      this.item.isEmail = !item.isEmail;
      this.showEmail = this.item.isEmail;
    }
    if(field === "isSms") {
      this.item.isSms = !item.isSms;
      this.showSms = this.item.isSms;
    }
    if(field === "isWhatsapp") {
      this.item.isWhatsapp = !item.isWhatsapp;
      this.showWhatsapp = this.item.isWhatsapp;
    }
  }
  routeTransectionalChange(event: any) {
    this.item.routeTransectional = event;
  }
  routePromotionalChange(event: any) {
    this.item.routePromotional = event;
  }
  routeOtpChange(event: any) {
    this.item.routeOtp = event;
  }
  emailOnChange(event) {
    this.item.emailType = event;
  }
  whatsappOnChange(event) {
    this.item.whatsappType = event;
  }
  bindDropDownData() {
    this.notificationService.getnotification().then((response) => {
      this.emailTypeData = JSON.parse(response.find(x => x.type == "email").customJson);
      this.routeTransectionalData = JSON.parse(response.find(x => x.type == "sms").customJson).filter((f) => f.route == "TRANSACTIONAL");
      this.routePromotionalData = JSON.parse(response.find(x => x.type == "sms").customJson).filter((f) => f.route == "PROMOTIONAL");
      this.routeOtpData = JSON.parse(response.find(x => x.type == "sms").customJson).filter((f) => f.route == "OTP");
      this.whatsappTypeData = JSON.parse(response.find(x => x.type == "whatsapp").customJson);
    });
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.notificationConfigService.create(this.item).then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }
  onBackClick() {
  }
}
