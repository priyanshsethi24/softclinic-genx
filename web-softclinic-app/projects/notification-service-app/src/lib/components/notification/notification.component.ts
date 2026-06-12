import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { ActivatedRoute, Router } from '@angular/router';
import { EmailModel, jsonModel, NotificationModel, SmsModel, WebModel, WhatsappModel } from '../../models/notification-model';
import { NotificationService } from '../../services/notification-service';
import { RejectedResponse } from 'pck-api';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SmsTableComponent } from './sms-table/sms-table.component';
import { NotificationEmailTableComponent } from './notification-email-table/notification-email-table.component';
import { NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { EmailDetailComponent } from './email-detail/email-detail.component';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { WhatsappTableComponent } from './whatsapp-table/whatsapp-table.component';

import { WebTableComponent } from './web-table/web-table.component';
@Component({
  selector: 'noti-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss']
})
export class NotificationComponent implements OnInit {
  faPlus = faPlus;
  @ViewChild("content", { static: false }) content: ElementRef;
  @ViewChild('SmsTableComponent', { static: false }) SmsTableComponent: SmsTableComponent;
  @ViewChild('WebTableComponent', { static: false }) WebTableComponent: WebTableComponent;
  @ViewChild("WebContent", { static: false }) webcontent: ElementRef;
  @ViewChild('WhatsappTableComponent', { static: false }) WhatsappTableComponent: WhatsappTableComponent;
  @ViewChild("contentWhatsApp", { static: false }) modalcontentWhatsApp: ElementRef;
  item: NotificationModel = new NotificationModel();
  listitem: NotificationModel[] = [];
  jsonModelList: jsonModel[] = [];
  jsonModel: jsonModel = new jsonModel();
  emailformgroup: FormGroup;
  smsformgroup: FormGroup;
  whatsappformgroup: FormGroup;
  webformgroup: FormGroup;
  formGroup: FormGroup;

  EmailDetails: EmailModel = new EmailModel();
  SmsDetails: SmsModel = new SmsModel();
  WhatsappDetails: WhatsappModel = new WhatsappModel();
  WebDetails: WebModel = new WebModel();
  submitted = false;

  showEmail: boolean = true;
  showSms: boolean = false;
  showWhatsapp: boolean = false;
  showWeb: boolean = false;
  panelOpenState = false;
  isDisabled = true;
  step = 0;
  ProviderData: any = [];
  modalReference: NgbModalRef;
  closeResult: string;
  smsList: SmsModel[] = [];
  emailList: EmailModel[] = [];
  whatsappList: WhatsappModel[] = [];
  WebDetailsList: WebModel[] = [];
  ngbModalOptions: NgbModalOptions = {
    size: "lg"
  };

  @ViewChild('emailTable', { static: false }) emailTableComponent: NotificationEmailTableComponent;
  @ViewChild('emailDetails', { static: false }) emailDetailsComponnet: EmailDetailComponent;
  @ViewChild("modalContentEmail", { static: false }) modalContentEmail: ElementRef;
  itemEmail: EmailModel = new EmailModel();

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  constructor(private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal) { }


  ngOnInit() {
    this.item.emailChecked = true;
    this.notificationService.fetch_Enum("ProviderList").then((response) => {
      this.ProviderData = response;
    });

    this.notificationService.getnotification().then((response) => {
      this.jsonModelList = response;
      this.bindData();
    });
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(!this.item.emailChecked &&
      !this.item.smsChecked &&
      !this.item.whatsappChecked &&
      !this.item.webChecked) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.configureconfigurenotification")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.submitted = true;


    ////this.jsonModelList = new Array<jsonModel>();
    if(this.item.emailChecked === true) {
      this.jsonModel.type = "email";
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "email")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "email")[0].customJson = JSON.stringify(this.emailList);
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "email")[0].status = "Active";
        }
        else {
          this.jsonModel.customJson = JSON.stringify(this.emailList);
          this.jsonModelList.push(this.jsonModel);
        }
      }
      else {
        this.jsonModel.customJson = JSON.stringify(this.emailList);
        this.jsonModelList.push(this.jsonModel);
      }
    }
    else {
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "email")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "email")[0].status = "InActive";
        }
      }
    }
    if(this.item.smsChecked === true) {
      this.jsonModel = new jsonModel();
      this.jsonModel.type = "sms";
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "sms")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "sms")[0].customJson = JSON.stringify(this.smsList);
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "sms")[0].status = "Active";
        }
        else {
          this.jsonModel.customJson = JSON.stringify(this.smsList);
          this.jsonModelList.push(this.jsonModel);
        }
      } else {
        this.jsonModel.customJson = JSON.stringify(this.smsList);
        this.jsonModelList.push(this.jsonModel);
      }
    }
    else {
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "sms")
        this.smsList = [];
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "sms")[0].status = "InActive";
        }
      }
    }
    if(this.item.whatsappChecked === true) {
      this.jsonModel = new jsonModel();
      this.jsonModel.type = "whatsapp";
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "whatsapp")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "whatsapp")[0].customJson = JSON.stringify(this.whatsappList);
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "whatsapp")[0].status = "Active";
        }
        else {
          this.jsonModel.customJson = JSON.stringify(this.whatsappList);
          this.jsonModelList.push(this.jsonModel);
        }
      } else {
        this.jsonModel.customJson = JSON.stringify(this.whatsappList);
        this.jsonModelList.push(this.jsonModel);
      }
    }
    else {
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "whatsapp")
        this.whatsappList = [];
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "whatsapp")[0].status = "InActive";
        }
      }
    }

    if(this.item.webChecked === true) {
      this.jsonModel = new jsonModel();
      this.jsonModel.type = "web";
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "web")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "web")[0].customJson = JSON.stringify(this.WebDetailsList);
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "web")[0].status = "Active";
        }
        else {
          this.jsonModel.customJson = JSON.stringify(this.WebDetailsList);
          this.jsonModelList.push(this.jsonModel);
        }
      }
      else {
        this.jsonModel.customJson = JSON.stringify(this.WebDetailsList);
        this.jsonModelList.push(this.jsonModel);
      }
    }
    else {
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "web")
        this.WebDetailsList = [];
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "web")[0].status = "InActive";
        }
      }
    }

    this.notificationService.create(this.jsonModelList).then(
      (response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.ngOnInit();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  onNotificationChange(item, field) {
    if(field === "emailChecked") {
      this.item.emailChecked = !item.emailChecked;
      this.showEmail = this.item.emailChecked;
      this.step = 1;
      //    this.ConditionalValidationEmail();
    }
    if(field === "smsChecked") {
      this.item.smsChecked = !item.smsChecked;
      this.showSms = this.item.smsChecked;
      this.step = 2;
      // this.ConditionalValidationSms();
    }
    if(field === "whatsappChecked") {
      this.item.whatsappChecked = !item.whatsappChecked;
      this.showWhatsapp = this.item.whatsappChecked;
      this.step = 3;
      // this.ConditionalValidationWhatsapp();
    }
    if(field === "webChecked") {
      this.item.webChecked = !item.webChecked;
      this.showWeb = this.item.webChecked;
      this.step = 4;
      // this.ConditionalValidationWeb();
    }
  }
  // ConditionalValidationEmail() {
  //   if(this.showEmail == true) {
  //     this.formGroup.addControl("email", this.emailformgroup);
  //   } else if(this.showEmail == false) {
  //     this.formGroup.removeControl("email");
  //   }
  // }
  // ConditionalValidationSms() {
  //   if(this.showSms == true) {
  //     this.formGroup.addControl("sms", this.smsformgroup);
  //   } else if(this.showSms == false) {
  //     this.formGroup.removeControl("sms");
  //   }
  // }
  // ConditionalValidationWhatsapp() {
  //   if(this.showWhatsapp == true) {
  //     this.formGroup.addControl("whatsapp", this.whatsappformgroup);
  //   } else if(this.showWhatsapp == false) {
  //     this.formGroup.removeControl("whatsapp");
  //   }
  // }
  // ConditionalValidationWeb(hatsapp) {
  //   if(this.showWeb == true) {
  //     this.formGroup.addControl("web", this.webformgroup);
  //   } else if(this.showWeb == false) {
  //     this.formGroup.removeControl("web");
  //   }
  // }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
  public openEmail(modalContentEmail) {
    const modal = this.modalService.open(modalContentEmail, this.ngbModalOptions);
    modal.result.then(() => { }, () => {
      this.itemEmail = new EmailModel();
    });
  }
  onTextValueChange(field) {
    this.EmailDetails[field.text] = field.value;
  }
  onEmailEditRow(event) {
    this.openContact(this.modalContentEmail);
  }
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content) {
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
      if(this.smsList.length > 0) {
        this.smsList.forEach(element => {
          element.iseditmode = false;
        });
      }
      if(this.emailList.length > 0) {
        this.emailList.forEach(element => {
          element.iseditmode = false;
        });
      }
      if(this.whatsappList.length > 0) {
        this.whatsappList.forEach(element => {
          element.iseditmode = false;
        });
      }
      if(this.WebDetailsList.length > 0) {
        this.WebDetailsList.forEach(element => {
          element.iseditmode = false;
        });
      }
    });
  }
  onNewRowAddinDetail(event: any) {
    if (this.SmsTableComponent)
      this.SmsTableComponent.tableComponent.refresh();
  }

  onSmsEdit(event: any) {
    this.openContact(this.content);
  }

  onCloseModelPopup(event) {
    this.modalReference.close();
  }

  onNewRowEmailAddClick() {
    this.emailTableComponent.tableComponent.refresh();
  }

  onNewRowWhatsappAdd(event: any) {
    this.WhatsappTableComponent.tableComponent.refresh();
  }
  onWhatsappEdit(event: any) {
    this.openContact(this.modalcontentWhatsApp);
  }

  bindData() {
    console.log(this.jsonModelList);
    if(this.jsonModelList.length > 0) {
      const email = this.jsonModelList.find(x => x.type == "email");
      const sms = this.jsonModelList.find(x => x.type == "sms");
      const whatsapp = this.jsonModelList.find(x => x.type == "whatsapp");
      const web = this.jsonModelList.find(x => x.type == "web");

      if(email != undefined) {
        this.showEmail = true;
        this.emailList = JSON.parse(email.customJson);
        this.emailTableComponent.item = this.emailList;
        this.emailTableComponent.tableComponent.refresh();
        if (email && email.status.toLocaleLowerCase() == "active") {
          this.item.emailChecked = true;
        } else {
          this.item.emailChecked = false;
        }
        this.showEmail = this.item.emailChecked;
      }

      if(sms != undefined) {
        this.showSms = true;
        this.smsList = JSON.parse(sms.customJson);
        if(this.SmsTableComponent) {
          this.SmsTableComponent.item = this.smsList;
          this.SmsTableComponent.tableComponent.refresh();
        }
        if (sms && sms.status.toLocaleLowerCase() == "active") {
          this.item.smsChecked = true;
        } else {
          this.item.smsChecked = false;
        }
        this.showSms = this.item.smsChecked;
      }
      if(whatsapp != undefined) {
        this.item.whatsappChecked = true;
        this.showWhatsapp = true;
        this.whatsappList = JSON.parse(whatsapp.customJson);
        if(this.WhatsappTableComponent) {
          this.WhatsappTableComponent.item = this.whatsappList;
          this.WhatsappTableComponent.tableComponent.refresh();
          if (whatsapp && whatsapp.status.toLocaleLowerCase() == "active") {
            this.item.whatsappChecked = true;
          } else {
            this.item.whatsappChecked = false;
          }
          this.showWhatsapp = this.item.whatsappChecked;
        }
      }
      if(web != undefined) {
        this.item.webChecked = true;
        this.showWeb = true;
        this.WebDetailsList = JSON.parse(web.customJson);
        if (typeof (this.WebDetailsList) == 'object' && this.WebDetailsList.length == 0) {
          this.WebDetailsList = [];
        }
        if(this.WebTableComponent) {
          this.WebTableComponent.item = this.WebDetailsList;
          this.WebTableComponent.tableComponent.refresh();
          if (web && web.status.toLocaleLowerCase() == "active") {
            this.item.webChecked = true;
          } else {
            this.item.webChecked = false;
          }
          this.showWeb = this.item.webChecked;
        }
      }
    }
  }
  // ngAfterViewInit() {
  //   this.bindData();
  // }

  onNewRowWebDetail(event: any) {
    if (this.WebTableComponent)
      this.WebTableComponent.tableComponent.refresh();
  }
  onWebEdit(event: any) {
    this.openContact(this.webcontent);
  }

}

