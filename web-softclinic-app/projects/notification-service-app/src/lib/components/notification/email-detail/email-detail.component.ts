import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, MatSelectComponent } from 'pck-general-components';
import { EmailModel } from '../../../models/notification-model';
import { NotificationService } from '../../../services/notification-service';

@Component({
  selector: 'noti-email-detail',
  templateUrl: './email-detail.component.html',
  styleUrls: ['./email-detail.component.scss']
})
export class EmailDetailComponent implements OnInit {

  @Input() item: EmailModel[];
  itemEmail: EmailModel = new EmailModel();
  @Output() onNewRowEmailAdd = new EventEmitter<any>();
  @ViewChild('emailName', { static: true }) emailNameComponnet: MatSelectComponent;
  @ViewChild('emailtype', { static: true }) emailTypeComponnet: MatSelectComponent;
  formGroup = new FormGroup({
    Server: new FormControl("", Validators.required),
    Port: new FormControl("", Validators.required),
    User: new FormControl("", [Validators.required, Validators.email]),
    Password: new FormControl("", Validators.required),
    From: new FormControl(null),
    FromToName: new FormControl(null),
    Token: new FormControl(null),
    Type: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required)
  });
  submitted: boolean = false;
  edititemIndex: number = 0;
  emailTypeData: any = [];
  emailNameData: any = [];
  smtpConfig: any;
  serverEnable: boolean = true;
  portEnable: boolean = true;
  constructor(private modalService: NgbModal,
    private notificationService: NotificationService) { }

  ngOnInit() {
    this.bindDropdwon();
    if (this.item && this.item.find(x => x.iseditmode == true)) {
      this.itemEmail = this.item.find(x => x.iseditmode == true);
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }
    if(this.item) {
      if(this.itemEmail.name == "OTHER") {
        this.serverEnable = false;
        this.portEnable = false;
      } else {
        this.serverEnable = true;
        this.portEnable = true;
      }
    }
  }
  AddItem() {
    this.formGroup.controls["Server"].setValue(this.itemEmail.server);
    this.formGroup.controls["Port"].setValue(this.itemEmail.port);
    this.submitted = true;
    this.validation();
    if(this.formGroup.invalid) {
      return;
    }
    if(this.itemEmail.iseditmode) {
      this.item[this.edititemIndex] = this.itemEmail;
      this.onNewRowEmailAdd.emit();
    } else {
      this.item.push(this.itemEmail);
      this.onNewRowEmailAdd.emit(this.itemEmail);
    }
    this.itemEmail = new EmailModel();
    this.modalService.dismissAll();
    this.submitted = false;
  }
  validation() {
    if(this.item.length > 0) {
      var type = this.item.find(x => x.name == this.itemEmail.name && x.iseditmode != this.itemEmail.iseditmode);
      if(type) {
        this.formGroup.controls["Name"].setErrors({ CustomError: true });
      } else {
        this.formGroup.controls["Name"].setErrors(null);
      }
      this.formGroup.updateValueAndValidity();
    }
  }
  onTextValueChange(field) {
    this.itemEmail[field.text] = field.value;
  }
  onBackClick() {
    this.modalService.dismissAll();
  }
  emailNameChange(event) {
    this.itemEmail.name = event;
    if(this.itemEmail.name == "GMAIL") {
      this.itemEmail.server = this.smtpConfig.GMAIL[0].Host;
      this.itemEmail.port = this.smtpConfig.GMAIL[0].Port.toString();
    } else if(this.itemEmail.name == "HOTMAIL") {
      this.itemEmail.server = this.smtpConfig.HOTMAIL[0].Host;
      this.itemEmail.port = this.smtpConfig.HOTMAIL[0].Port.toString();
    } else if(this.itemEmail.name == "SENDGRID") {
      this.itemEmail.server = this.smtpConfig.SENDGRID[0].Host;
      this.itemEmail.port = this.smtpConfig.SENDGRID[0].Port.toString();
    }
    else if(this.itemEmail.name == "YAHOO") {
      this.itemEmail.server = this.smtpConfig.YAHOO[0].Host;
      this.itemEmail.port = this.smtpConfig.YAHOO[0].Port.toString();
    }
    this.enableDesable();
  }
  emailTypeChange(event) {
    this.itemEmail.type = event;
  }
  onIsEnableSslChange(itemEmail) {
    this.itemEmail.isEnableSsl = !itemEmail.isEnableSsl;
  }
  bindDropdwon() {
    this.notificationService.fetch_Enum("PortalList").then((response: any) => {
      this.emailNameData = response;
    });
    this.notificationService.fetch_Enum("EmailTypeList").then((response: any) => {
      this.emailTypeData = response;
    });
    this.notificationService.getSmtpConfi().then((response) => {
      this.smtpConfig = JSON.parse(response);
    });
  }

  enableDesable() {
    if(this.itemEmail.name == "OTHER") {
      this.serverEnable = false;
      this.portEnable = false;
    } else {
      this.serverEnable = true;
      this.portEnable = true;
    }
  }
}
