import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { CommunicationSetting } from '../../models/communicationsetting-model';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'cmn-application-configuration-integration',
  templateUrl: './application-configuration-integration.component.html',
  styleUrls: ['./application-configuration-integration.component.scss']
})
export class ApplicationConfigurationIntegrationComponent implements OnInit {
  saveHidewb: boolean = false;
  editHidewb: boolean = false;
  cancelHidewb: boolean = false;
  saveHidesms: boolean = false;
  editHidesms: boolean = false;
  cancelHidesms: boolean = false;
  saveHidewa: boolean = false;
  editHidewa: boolean = false;
  cancelHidewa: boolean = false;
  saveHideemail: boolean = false;
  editHideemail: boolean = false;
  cancelHideemail: boolean = false;
  webhookSettingDetail: boolean = true;
  smsSettingDetail: boolean = true;
  waSettingDetail: boolean = true;
  emailSettingDetail: boolean = true;
  item: CommunicationSetting;
  itemsms: CommunicationSetting;
  itemwh: CommunicationSetting;
  itememail: CommunicationSetting;
  notificationdata: Array<CommunicationSetting>;
  status: string = "ACTIVE";
  formGroup = new FormGroup({
    url: new FormControl(""),
    Status: new FormControl(""),
    username: new FormControl(""),
    password: new FormControl(""),
    details: new FormControl(""),
    smsurl: new FormControl(""),
    apikey: new FormControl(""),
    waurl: new FormControl(""),
    waapikey: new FormControl(""),
    appid: new FormControl(""),
    emailurl: new FormControl(""),
    emailapikey: new FormControl("")
  })

  constructor(public translationService: ResourceTranslationService,
    public formValidationService: FormValidationService,
    public sharedService: SharedService) { }

  ngOnInit(): void {
    this.status = "ACTIVE";
    this.getNotificationData();
  }

  async getNotificationData() {
    this.notificationdata = await this.sharedService.getCommunicationdataBytenent();
    this.initializeItems();
  }

  initializeItems() {
    // if(this.notificationdata.length <= 0) {
    this.resetItems();
    // } else {
    this.populateItems();
    // }
  }

  resetItems() {
    this.item = new CommunicationSetting();
    this.itemsms = new CommunicationSetting();
    this.itemwh = new CommunicationSetting();
    this.itememail = new CommunicationSetting();
    this.item.status = "ACTIVE";
    this.itemsms.status = "ACTIVE";
    this.itemwh.status = "ACTIVE";
    this.itememail.status = "ACTIVE";
  }

  populateItems() {
    const smsData = this.notificationdata.find(x => x.type === 'SMS');
    if(smsData) {
      Object.assign(this.itemsms, smsData);
    }

    const whatsappData = this.notificationdata.find(x => x.type === 'WhatsApp');
    if(whatsappData) {
      Object.assign(this.itemwh, whatsappData);
    }

    const emailData = this.notificationdata.find(x => x.type === 'Email');
    if(emailData) {
      Object.assign(this.itememail, emailData);
    }
  }

  save(event, type) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(event) {
      this.saveHidewb = false;
      this.cancelHidewb = false;
      this.editHidewb = false;
      this.saveHidesms = false;
      this.cancelHidesms = false;
      this.editHidesms = false;
      this.saveHidewa = false;
      this.cancelHidewa = false;
      this.editHidewa = false;
      this.saveHideemail = false;
      this.cancelHideemail = false;
      this.editHideemail = false;
      this.webhookSettingDetail = true;
      this.smsSettingDetail = true;
      this.waSettingDetail = true;
      this.emailSettingDetail = true;
    } else {
      this.saveHidewb = true;
      this.cancelHidewb = true;
      this.editHidewb = true;
      this.saveHidesms = true;
      this.cancelHidesms = true;
      this.editHidesms = true;
      this.saveHidewa = true;
      this.cancelHidewa = true;
      this.editHidewa = true;
      this.saveHideemail = true;
      this.cancelHideemail = true;
      this.editHideemail = true;
      this.webhookSettingDetail = false;
      this.smsSettingDetail = false;
      this.waSettingDetail = false;
      this.emailSettingDetail = false;
    }
    console.log(this.item);
    this.item.type = type;
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    this.formGroup.markAllAsTouched();
    if(type == 'SMS') {
      this.itemsms.type = type;
      this.item = this.itemsms;
    }
    if(type == 'WhatsApp') {
      this.itemwh.type = type;
      this.item = this.itemwh;
    }
    if(type == 'Email') {
      this.itememail.type = type;
      this.item = this.itememail;
    }
    this.item.status = "ACTIVE";
    const data = this.notificationdata.find(x => x.type == type)
    if(data) {
      this.sharedService.updateCommunicationsetting(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.item = new CommunicationSetting();
          this.item.status = "ACTIVE";
          this.formGroup.markAsUntouched();
          (button as HTMLElement).removeAttribute('disabled');
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
    else {
      this.sharedService.createCommunicationsetting(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.item = new CommunicationSetting();
          this.item.status = "ACTIVE";
          this.formGroup.markAsUntouched();
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  cancelButtonwb(event) {
    if(event) {
      this.saveHidewb = false;
      this.cancelHidewb = false;
      this.editHidewb = false;
      this.webhookSettingDetail = true;
    } else {
      this.saveHidewb = true;
      this.cancelHidewb = true;
      this.editHidewb = true;
      this.webhookSettingDetail = false;
    }
  }

  EditButtonwb(event) {
    if(event) {
      this.saveHidewb = true;
      this.cancelHidewb = true;
      this.editHidewb = true;
      this.webhookSettingDetail = false;
    } else {
      this.saveHidewb = false;
      this.cancelHidewb = false;
      this.editHidewb = false;
      this.webhookSettingDetail = true;
    }
  }

  cancelButtonsms(event) {
    if(event) {
      this.saveHidesms = false;
      this.cancelHidesms = false;
      this.editHidesms = false;
      this.smsSettingDetail = true;
    } else {
      this.saveHidesms = true;
      this.cancelHidesms = true;
      this.editHidesms = true;
      this.smsSettingDetail = false;
    }
  }

  EditButtonsms(event) {
    this.getNotificationData();
    if(event) {
      this.saveHidesms = true;
      this.cancelHidesms = true;
      this.editHidesms = true;
      this.smsSettingDetail = false;
    } else {
      this.saveHidesms = false;
      this.cancelHidesms = false;
      this.editHidesms = false;
      this.smsSettingDetail = true;
    }
  }
  cancelButtonwa(event) {
    if(event) {
      this.saveHidewa = false;
      this.cancelHidewa = false;
      this.editHidewa = false;
      this.waSettingDetail = true;
    } else {
      this.saveHidewa = true;
      this.cancelHidewa = true;
      this.editHidewa = true;
      this.waSettingDetail = false;
    }
  }

  EditButtonwa(event) {
    this.getNotificationData();
    if(event) {
      this.saveHidewa = true;
      this.cancelHidewa = true;
      this.editHidewa = true;
      this.waSettingDetail = false;
    } else {
      this.saveHidewa = false;
      this.cancelHidewa = false;
      this.editHidewa = false;
      this.waSettingDetail = true;
    }
  }

  cancelButtonemail(event) {
    if(event) {
      this.saveHideemail = false;
      this.cancelHideemail = false;
      this.editHideemail = false;
      this.emailSettingDetail = true;
    } else {
      this.saveHideemail = true;
      this.cancelHideemail = true;
      this.editHideemail = true;
      this.emailSettingDetail = false;
    }
  }

  EditButtonemail(event) {
    this.getNotificationData();
    if(event) {
      this.saveHideemail = true;
      this.cancelHideemail = true;
      this.editHideemail = true;
      this.emailSettingDetail = false;
    } else {
      this.saveHideemail = false;
      this.cancelHideemail = false;
      this.editHideemail = false;
      this.emailSettingDetail = true;
    }
  }

  onTextValueChange(field) {
  }

  onTextValueChangeSMS(field) {
    this.itemsms[field.text] = field.value;
  }

  onTextValueChangewh(field) {
    this.itemwh[field.text] = field.value;
  }

  onTextValueChangeEmail(field) {
    this.itememail[field.text] = field.value;
  }

  onStatusChange(event) {
    this.status = event;
  }

  radioChange(event, type) {
    if(type == 'SMS') {
      if(event == 'SystemDefault') {
        this.itemsms.communicationType = event;
      }
      else if(event == 'UserDefine') {
        this.itemsms.communicationType = event;
      }
    }
    if(type == 'WhatsApp') {
      if(event == 'SystemDefault') {
        this.itemwh.communicationType = event;
      }
      else if(event == 'UserDefine') {
        this.itemwh.communicationType = event;
      }
    }
    if(type == 'Email') {
      if(event == 'SystemDefault') {
        this.itememail.communicationType = event;
      }
      else if(event == 'UserDefine') {
        this.itememail.communicationType = event;
      }
    }
  }
}

