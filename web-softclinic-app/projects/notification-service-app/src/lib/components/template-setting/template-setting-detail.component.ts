import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorResponse, RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { EmailModel } from '../../models/email-model';
import { SmsModel } from '../../models/sms-model';
import { NotificationToDetailModel, TemplateAccordionFlag, TemplateNotifiers, TemplateSettingDetails, TemplateSettingModel } from '../../models/template-setting-model';
import { NotificationService } from '../../services/notification-service';
import { TemplateSettingService } from '../../services/template-setting-service';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { WhatsappModel } from '../../models/whatsapp-model';
import { WebModel } from '../../models/web-model';
import { SharedService } from '../../services/shared.service';
import { JsonMataData } from '../../models/meta-data-model';
import { faPlus } from '@fortawesome/free-solid-svg-icons';


@Component({
  selector: 'noti-template-setting-detail',
  templateUrl: './template-setting-detail.component.html',
  styleUrls: ['./template-setting-detail.component.scss']
})
export class TemplateSettingDetailComponent implements OnInit {
  faPlus = faPlus;
  // @ViewChild('TemplateDataList', { static: false })
  // public TemplateDataListComponent: MatSelectComponent;
  // @ViewChild('notificationToEmailList', { static: true })
  // public notificationToEmailList: InlineEditableTableComponent;
  // @ViewChild('notificationToSmsList', { static: true })
  // public notificationToSmsList: InlineEditableTableComponent;
  // @ViewChild('notificationToWhatsappList', { static: true })
  // public notificationToWhatsappList: InlineEditableTableComponent;
  // @ViewChild('notificationToWebList', { static: true })
  // public notificationToWebList: InlineEditableTableComponent;
  item: TemplateSettingModel = new TemplateSettingModel();
  emailFormGroup: FormGroup = new FormGroup({});
  smsFormGroup: FormGroup = new FormGroup({});
  whatsappFormGroup: FormGroup = new FormGroup({});
  webFormGroup: FormGroup = new FormGroup({});
  formGroup: FormGroup;
  public lblError: any;
  jsonConsultation: CommonDropdownModel[] = [];
  formArray: FormArray = new FormArray([]);
  selectedtabIndex: any = 0;

  Bindformgroup() {
    // this.notificationForEnum.forEach((ele, i) => {

    // let group = new FormGroup({});
    // group.addControl('Name' + i, new FormControl(''));
    // group.addControl('Category' + i, new FormControl(''));
    // group.addControl('SubCategory' + i, new FormControl(''));
    // group.addControl('Status' + i, new FormControl(''));

    // this.formGroup.addControl(ele.id, group);

    this.formGroup = new FormGroup({
      Name: new FormControl(null, Validators.required),
      Category: new FormControl("", Validators.required),
      SubCategory: new FormControl("", Validators.required),
      Status: new FormControl(null),
      email: this.emailFormGroup,
      sms: this.smsFormGroup,
      whatsapp: this.whatsappFormGroup,
      web: this.webFormGroup
    });

    //   this.formGroup.addControl(ele.id, group);
    //   // this.formGroupItems[ele.id].push(this.formGroup);
    //   // this.formGroup.addControl(ele.id, group);
    //   // this.formArray.push(this.formGroup);
    //   console.log(this.formArray);
    //   console.log(this.formArray);
    // })
    // console.log(this.formGroup)
    // console.log(this.formGroup.controls['PATIENT']['controls']);
    // console.log(this.formGroup.controls['PATIENT']['controls']['Name']);
  }

  initializeDynamicControls() {
    this.notificationForEnum.forEach((ele) => {
      if (!this.emailFormGroup.contains(ele.id)) {
        this.emailFormGroup.addControl(ele.id, new FormGroup({
          Subject: new FormControl('', Validators.required),
          Status: new FormControl(null),
        }));
      }

      if (!this.smsFormGroup.contains(ele.id)) {
        this.smsFormGroup.addControl(ele.id, new FormGroup({
          Status: new FormControl(null),
          Body: new FormControl('', Validators.required),
          SmsType: new FormControl('', Validators.required),
          DltId: new FormControl('', Validators.required),
        }));
      }

      if (!this.whatsappFormGroup.contains(ele.id)) {
        this.whatsappFormGroup.addControl(ele.id, new FormGroup({
          Status: new FormControl(null)
        }));
      }

      if (!this.webFormGroup.contains(ele.id)) {
        this.webFormGroup.addControl(ele.id, new FormGroup({
          Title: new FormControl("", Validators.required),
          Status: new FormControl(null)
        }));
      }
    });
  }


  EmailBindformgroup() {
    this.notificationForEnum.forEach((ele, i) => {
      let group = this.formGroup.get("email") as FormGroup;
      console.log(group);
      this.emailFormGroup.addControl(ele.id, group);
      console.log(this.emailFormGroup)
    });
  }
  SmsBindformgroup() {
    this.notificationForEnum.forEach((ele, i) => {
      let group = this.formGroup.get("sms") as FormGroup;
      console.log(group);
      this.smsFormGroup.addControl(ele.id, group);
      console.log(this.smsFormGroup)
    });
  }
  WhatsappBindformgroup() {
    this.notificationForEnum.forEach((ele, i) => {
      let group = this.formGroup.get("whatsapp") as FormGroup;
      console.log(group);
      this.whatsappFormGroup.addControl(ele.id, group);
      console.log(this.whatsappFormGroup)
    });
  }
  WebBindformgroup() {
    this.notificationForEnum.forEach((ele, i) => {
      let group = this.formGroup.get("web") as FormGroup;
      console.log(group);
      this.webFormGroup.addControl(ele.id, group);
      console.log(this.webFormGroup)
    });
  }
  templateSettingDetails: TemplateSettingDetails[] = [];
  templateSettingDetailsModel: TemplateSettingDetails = new TemplateSettingDetails();
  templateSetDetGroupItems: Map<string, TemplateSettingDetails> = new Map<string, TemplateSettingDetails>();
  public errors: ErrorResponse[] = [];

  EmailDetails: EmailModel = new EmailModel();
  SmsDetails: SmsModel = new SmsModel();
  WhatsappDetails: WhatsappModel = new WhatsappModel();
  WebDetails: WebModel = new WebModel();
  jsonData: any;
  jsonMataDataAllRead: JsonMataData = new JsonMataData();
  jsonMataData: any;
  jsonCategory: CommonDropdownModel[] = [];
  jsonSubCategory: CommonDropdownModel[] = [];
  jsonAppointment: CommonDropdownModel[] = [];
  jsonDefault: CommonDropdownModel[] = [];
  jsonPateint: CommonDropdownModel[] = [];
  jsonUser: CommonDropdownModel[] = [];
  jsonLaboratory: CommonDropdownModel[] = [];
  jsonBilling: CommonDropdownModel[] = [];
  jsonMataDataRead: boolean = false;
  jsonAdmission: CommonDropdownModel[] = [];
  jsonDischarge: CommonDropdownModel[] = [];
  submitted = false;
  //TemplateData: any = [];
  public metadatalist: any;
  NotificationData: any = [];
  NotificationDatalist: any = [];
  list: any = [];
  showEmail: boolean = false;
  showSms: boolean = false;
  showWhatsapp: boolean = false;
  showWeb: boolean = false;
  groupItems: Map<string, TemplateSettingModel> = new Map<string, TemplateSettingModel>();
  emailGroupItems: Map<string, EmailModel> = new Map<string, EmailModel>();
  smsGroupItems: Map<string, SmsModel> = new Map<string, SmsModel>();
  whatsappGroupItems: Map<string, WhatsappModel> = new Map<string, WhatsappModel>();
  webGroupItems: Map<string, WebModel> = new Map<string, WebModel>();
  flagGroupItems: Map<string, TemplateAccordionFlag> = new Map<string, TemplateAccordionFlag>();
  step = 0;
  notificationForEnum: CommonDropdownModel[] = [];
  public emailtemplateNotifiers: any;
  public smstemplateNotifiers: any;
  public whatsapptemplateNotifiers: any;
  public webtemplateNotifiers: any;
  public emailsetting: any;
  public smssetting: any;
  public whatsappsetting: any;
  public websetting: any;

  constructor(private templateSettingService: TemplateSettingService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private notificationService: NotificationService,
    private sharedService: SharedService,
    private fb: FormBuilder) {
    this.formGroup = this.fb.group({});
  }

  ngOnInit() {
    this.Bindformgroup();
    this.templateSettingService.fetch_Enum("NotificationFor").then((res) => {
      console.log(res)
      this.notificationForEnum = res;
      console.log(this.notificationForEnum)
    }).then(() => {
      this.initializeDynamicControls();
    }).then(() => {
      this.route.params.subscribe((params) => {
        var id = params["id"];
        if(id) {
          this.templateSettingService.gettemplatesetting(id).then((response) => {
            this.item = response;
            //Email
            setTimeout(() => {
              this.onCategorySelectedChange(this.item.category);
              //this.onTemplateSelectedChange(this.item.id);
            }, 20);

            /*if (response.templateSettingDetails.find(x => x.sendVia == "email") != null) {
              if (response.templateSettingDetails.find(x => x.sendVia == "email").sendVia === "email") {
                this.emailsetting = response.templateSettingDetails.find(x => x.sendVia == "email").setting;
                this.emailtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "email").templateNotifiers;
              }
            }
            else {
               this.EmailDetails = new EmailModel();
             }*/
            this.notificationForEnum.forEach(ele => {
              const found = this.item.templateSettingDetails.filter(x => x.notificationFor == ele.id);
              if(found && found != null && found.length) {
                let obj = new TemplateAccordionFlag();
                obj.emailFlag = found.some(x => x.emailFlag == true);
                obj.smsFlag = found.some(x => x.smsFlag == true);
                obj.whatsappFlag = found.some(x => x.whatsappFlag == true);
                obj.webFlag = found.some(x => x.webFlag == true);
                this.flagGroupItems[ele.id] = obj;
              }
              else {
                let obj = new TemplateAccordionFlag();
                obj.emailFlag = false;
                obj.smsFlag = false;
                obj.whatsappFlag = false;
                obj.webFlag = false;
                this.flagGroupItems[ele.id] = obj;
              }

              var email = response.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == ele.id);
              if(email && email.sendVia === "email") {
                //Sms
                this.emailsetting = response.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == ele.id).setting;
                this.emailtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == ele.id).templateNotifiers;
              }

              var sms = response.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == ele.id);
              if(sms && sms.sendVia === "sms") {
                //Sms
                this.smssetting = response.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == ele.id).setting;
                this.smstemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == ele.id).templateNotifiers;
              }
              var whatsapp = response.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == ele.id);
              if(whatsapp && whatsapp.sendVia === "whatsapp") {
                //whatsapp

                this.whatsappsetting = response.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == ele.id).setting;
                this.whatsapptemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == ele.id).templateNotifiers;
              }
              var web = response.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == ele.id);
              if(web && web.sendVia == "web") {
                //web
                this.websetting = response.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == ele.id).setting;
                this.webtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == ele.id).templateNotifiers;
              }

              if(this.showEmail != undefined) {
                this.showEmail = true;
                if(this.emailsetting) {
                  this.EmailDetails = JSON.parse(this.emailsetting);
                  if(!this.emailGroupItems[ele.id]) {
                    this.emailGroupItems[ele.id] = [];
                  }
                  this.emailGroupItems[ele.id] = this.EmailDetails;
                  //this.notificationToEmailList.dataSource.data = this.emailtemplateNotifiers;
                }
                else {
                  this.EmailDetails = new EmailModel();
                  this.EmailDetails.status = "ACTIVE";
                  if(!this.emailGroupItems[ele.id]) {
                    this.emailGroupItems[ele.id] = [];
                  }
                  this.emailGroupItems[ele.id] = this.EmailDetails;
                }
              }
              if(this.showSms != undefined) {
                this.showSms = true;
                if(this.smssetting) {
                  this.SmsDetails = JSON.parse(this.smssetting);
                  if(!this.smsGroupItems[ele.id]) {
                    this.smsGroupItems[ele.id] = [];
                  }
                  this.smsGroupItems[ele.id] = this.SmsDetails;
                  //this.notificationToSmsList.dataSource.data = this.smstemplateNotifiers;
                } else {
                  this.SmsDetails = new SmsModel();
                  this.SmsDetails.status = "ACTIVE";
                  if(!this.smsGroupItems[ele.id]) {
                    this.smsGroupItems[ele.id] = [];
                  }
                  this.smsGroupItems[ele.id] = this.SmsDetails;
                }
              }
              if(this.showWhatsapp != undefined) {
                if(this.whatsappsetting) {
                  this.WhatsappDetails = JSON.parse(this.whatsappsetting);
                  if(!this.whatsappGroupItems[ele.id]) {
                    this.whatsappGroupItems[ele.id] = [];
                  }
                  this.whatsappGroupItems[ele.id] = this.WhatsappDetails;
                  // if (this.item.whatsappFlag)
                  //   this.showWhatsapp = true;
                  // else
                  //   this.showWhatsapp = false;
                  // this.WhatsappDetails = JSON.parse(this.whatsappsetting);
                  // this.notificationToWhatsappList.dataSource.data = this.whatsapptemplateNotifiers;
                }
                else {
                  this.WhatsappDetails = new WhatsappModel();
                  this.WhatsappDetails.status = "ACTIVE";
                  if(!this.whatsappGroupItems[ele.id]) {
                    this.whatsappGroupItems[ele.id] = [];
                  }
                  this.whatsappGroupItems[ele.id] = this.WhatsappDetails;
                }
              }
              if(this.showWeb != undefined) {
                if(this.websetting) {
                  this.showWeb = true;
                  this.WebDetails = JSON.parse(this.websetting);
                  if(!this.webGroupItems[ele.id]) {
                    this.webGroupItems[ele.id] = [];
                  }
                  this.webGroupItems[ele.id] = this.WebDetails;
                  //this.notificationToWebList.dataSource.data = this.webtemplateNotifiers;
                }
                else {
                  this.WebDetails = new WebModel();
                  this.WebDetails.status = "ACTIVE";
                  if(!this.webGroupItems[ele.id]) {
                    this.webGroupItems[ele.id] = [];
                  }
                  this.webGroupItems[ele.id] = this.WebDetails;
                }
              }
              if(this.item == undefined) {
                this.item = new TemplateSettingModel();
              }

              console.log(this.flagGroupItems)
              console.log(this.emailGroupItems)
              console.log(this.smsGroupItems)
              console.log(this.whatsappGroupItems)
              console.log(this.webGroupItems)
              this.emailsetting = undefined
              this.websetting = undefined
              this.whatsappsetting = undefined
              this.smssetting = undefined
              //this.conditionalValidation(ele.id);
            })


          });
        } else {
          this.showSms = true;
          this.showEmail = true;
          this.showWhatsapp = true;
          this.showWeb = true;

          this.item = new TemplateSettingModel();
          this.item.status = "ACTIVE";
          this.item.emailFlag = true;
          this.item.smsFlag = true;
          this.item.whatsappFlag = true;
          this.item.webFlag = true;

          this.notificationForEnum.forEach(ele => {
            var obj = new TemplateAccordionFlag();
            obj.emailFlag = true;
            obj.smsFlag = true;
            obj.whatsappFlag = true;
            obj.webFlag = true;
            if(!this.flagGroupItems[ele.id]) {
              this.flagGroupItems[ele.id] = [];
            }
            this.flagGroupItems[ele.id] = obj;
            console.log(this.flagGroupItems);

            this.EmailDetails = new EmailModel();
            this.EmailDetails.status = "ACTIVE";
            if(!this.emailGroupItems[ele.id]) {
              this.emailGroupItems[ele.id] = [];
            }
            this.emailGroupItems[ele.id] = this.EmailDetails;

            this.SmsDetails = new SmsModel();
            this.SmsDetails.status = "ACTIVE";
            if(!this.smsGroupItems[ele.id]) {
              this.smsGroupItems[ele.id] = [];
            }
            this.smsGroupItems[ele.id] = this.SmsDetails;

            this.WhatsappDetails = new WhatsappModel();
            this.WhatsappDetails.status = "ACTIVE";
            if(!this.whatsappGroupItems[ele.id]) {
              this.whatsappGroupItems[ele.id] = [];
            }
            this.whatsappGroupItems[ele.id] = this.WhatsappDetails;

            this.WebDetails = new WebModel();
            this.WebDetails.status = "ACTIVE";
            if(!this.webGroupItems[ele.id]) {
              this.webGroupItems[ele.id] = [];
            }
            this.webGroupItems[ele.id] = this.WebDetails;
          })
        }
      });
    })

    this.bindDropDown();
    this.templateSettingService.fetchOdata("", "").then((response: any) => {
    });
    this.notificationService.getnotification().then((response) => {
      if(response.length <= 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.notificationsetting")
        );
        return;
      }
      const email = response.find(x => x.type == "email");
      const sms = response.find(x => x.type == "sms");
      const whatsapp = response.find(x => x.type == "whatsapp");
      const web = response.find(x => x.type == "web");

      if(email != undefined) {
        this.showEmail = true;
      }
      if(sms != undefined) {
        this.showSms = true;
      }
      if(whatsapp != undefined) {
        this.showWhatsapp = true;
      }
      if(web != undefined) {
        this.showWeb = true;
      }
    });
    // this.bindcompoEmail();
    // this.bindcompoSms();
    // this.bindcompoWhatsapp();
    // this.bindcompoWeb();
    // this.route.params.subscribe((params) => {
    //   var id = params["id"];
    //   if(id) {
    //     this.templateSettingService.gettemplatesetting(id).then((response) => {
    //       this.item = response;
    //       //Email
    //       setTimeout(() => {
    //         this.onCategorySelectedChange(this.item.category);
    //         this.onTemplateSelectedChange(this.item.id);
    //       }, 20);

    //       /*if (response.templateSettingDetails.find(x => x.sendVia == "email") != null) {
    //         if (response.templateSettingDetails.find(x => x.sendVia == "email").sendVia === "email") {
    //           this.emailsetting = response.templateSettingDetails.find(x => x.sendVia == "email").setting;
    //           this.emailtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "email").templateNotifiers;
    //         }
    //       }
    //       else {
    //          this.EmailDetails = new EmailModel();
    //        }*/
    //       var email = response.templateSettingDetails.find(x => x.sendVia == "email");
    //       if(email && email.sendVia === "email") {
    //         //Sms
    //         this.emailsetting = response.templateSettingDetails.find(x => x.sendVia == "email").setting;
    //         this.emailtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "email").templateNotifiers;
    //       }

    //       var sms = response.templateSettingDetails.find(x => x.sendVia == "sms");
    //       if(sms && sms.sendVia === "sms") {
    //         //Sms
    //         this.smssetting = response.templateSettingDetails.find(x => x.sendVia == "sms").setting;
    //         this.smstemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "sms").templateNotifiers;
    //       }
    //       var whatsapp = response.templateSettingDetails.find(x => x.sendVia == "whatsapp");
    //       if(whatsapp && whatsapp.sendVia === "whatsapp") {
    //         //whatsapp

    //         this.whatsappsetting = response.templateSettingDetails.find(x => x.sendVia == "whatsapp").setting;
    //         this.whatsapptemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "whatsapp").templateNotifiers;
    //       }
    //       var web = response.templateSettingDetails.find(x => x.sendVia == "web");
    //       if(web && web.sendVia == "web") {
    //         //web
    //         this.websetting = response.templateSettingDetails.find(x => x.sendVia == "web").setting;
    //         this.webtemplateNotifiers = response.templateSettingDetails.find(x => x.sendVia == "web").templateNotifiers;
    //       }

    //       if(this.showEmail != undefined) {
    //         this.showEmail = true;
    //         if(this.emailsetting) {
    //           this.EmailDetails = JSON.parse(this.emailsetting);
    //           this.notificationToEmailList.dataSource.data = this.emailtemplateNotifiers;
    //         }
    //       }
    //       if(this.showSms != undefined) {
    //         this.showSms = true;
    //         if(this.smssetting) {
    //           this.SmsDetails = JSON.parse(this.smssetting);
    //           this.notificationToSmsList.dataSource.data = this.smstemplateNotifiers;
    //         }
    //       }
    //       if(this.showWhatsapp != undefined) {
    //         if(this.whatsappsetting) {
    //           if (this.item.whatsappFlag)
    //             this.showWhatsapp = true;
    //           else
    //             this.showWhatsapp = false;
    //           this.WhatsappDetails = JSON.parse(this.whatsappsetting);
    //           this.notificationToWhatsappList.dataSource.data = this.whatsapptemplateNotifiers;
    //         }
    //       }
    //       if(this.showWeb != undefined) {
    //         if(this.websetting) {
    //           this.showWeb = true;
    //           this.WebDetails = JSON.parse(this.websetting);
    //           this.notificationToWebList.dataSource.data = this.webtemplateNotifiers;
    //         }
    //       }
    //       if(this.item == undefined) {
    //         this.item = new TemplateSettingModel();
    //       }

    //     });
    //     this.conditionalValidation();
    //   } else {
    //     this.showSms = true;
    //     this.showEmail = true;
    //     this.showWhatsapp = true;
    //     this.showWeb = true;

    //     this.SmsDetails.status = "ACTIVE";
    //     this.EmailDetails.status = "ACTIVE";
    //     this.WebDetails.status = "ACTIVE";
    //     this.WhatsappDetails.status = "ACTIVE";
    //     this.notificationForEnum.forEach(ele => {
    //       this.item = new TemplateSettingModel();
    //       this.item.status = "ACTIVE";

    //       this.item.emailFlag = true;
    //       this.item.smsFlag = true;
    //       this.item.whatsappFlag = true;
    //       this.item.webFlag = true;

    //       if(!this.groupItems[ele.id]) {
    //         this.groupItems[ele.id] = [];
    //       }
    //       this.groupItems[ele.id].push(this.item);
    //       console.log(this.groupItems);
    //       this.conditionalValidation();
    //     })
    //   }
    // });
  }

  conditionalValidation(type) {
    this.emailFormGroup.controls[type].get("Subject").setValidators(null);
    if(this.flagGroupItems[type].emailFlag) {
      this.emailFormGroup.controls[type].get("Subject").setValidators([Validators.required]);
    }
    this.emailFormGroup.controls[type].get("Subject").updateValueAndValidity();
    this.emailFormGroup.controls[type].updateValueAndValidity();


    this.smsFormGroup.controls[type].get("SmsType").setValidators(null);
    this.smsFormGroup.controls[type].get("DltId").setValidators(null);
    this.smsFormGroup.controls[type].get("Body").setValidators(null);
    if(this.flagGroupItems[type].smsFlag) {
      this.smsFormGroup.controls[type].get("SmsType").setValidators([Validators.required]);
      this.smsFormGroup.controls[type].get("DltId").setValidators([Validators.required]);
      this.smsFormGroup.controls[type].get("Body").setValidators([Validators.required]);
    }

    this.smsFormGroup.controls[type].get("SmsType").updateValueAndValidity();
    this.smsFormGroup.controls[type].get("DltId").updateValueAndValidity();
    this.smsFormGroup.controls[type].get("Body").updateValueAndValidity();
    this.smsFormGroup.controls[type].updateValueAndValidity();

    if(this.flagGroupItems[type].emailFlag == true) {
      this.formGroup.addControl("email", this.emailFormGroup.controls[type]);
    } else {
      this.formGroup.removeControl("email");
    }

    if(this.flagGroupItems[type].smsFlag == true) {
      this.formGroup.addControl("sms", this.smsFormGroup);
    } else {
      this.formGroup.removeControl("sms");
    }

    if(this.flagGroupItems[type].whatsappFlag == true) {
      this.formGroup.addControl("whatsapp", this.whatsappFormGroup);
    } else {
      this.formGroup.removeControl("whatsapp");
    }

    if(this.flagGroupItems[type].webFlag == true) {
      this.formGroup.addControl("web", this.webFormGroup);
    } else {
      this.formGroup.removeControl("web");
    }
  }

  get f() {
    return this.formGroup.controls;
  }
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  public onTemplateSelectedChange(event) {
    this.item.templateId = event;
    this.templateSettingService
      .fetchOdata("Id eq " + event, "notificationTo,id")
      .then((response: any) => {
        if(response.value[0] != undefined) {
          this.NotificationData = JSON.parse(response.value[0].notificationTo);
        }
      });
  }

  ConditionalValidationEmail() {
    if(this.showEmail == true) {
      this.formGroup.addControl("email", this.emailFormGroup);
    } else if(this.showEmail == false) {
      this.formGroup.removeControl("email");
    }
  }

  ConditionalValidationSms() {
    if(this.showSms == true) {
      this.formGroup.addControl("sms", this.smsFormGroup);
    } else if(this.showSms == false) {
      this.formGroup.removeControl("sms");
    }
  }

  ConditionalValidationWhatsapp() {
    if(this.showWhatsapp == true) {
      this.formGroup.addControl("whatsapp", this.whatsappFormGroup);
    } else if(this.showWhatsapp == false) {
      this.formGroup.removeControl("whatsapp");
    }
  }

  ConditionalValidationWeb() {
    if(this.showWeb == true) {
      this.formGroup.addControl("web", this.webFormGroup);
    } else if(this.showWeb == false) {
      this.formGroup.removeControl("web");
    }
  }

  onStatusChange(item) {
    this.item.checked = !item.checked;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;
    this.formGroup.markAllAsTouched();

    ////// if(this.formGroup.invalid) {
    //   for(let i = 0; i < this.notificationForEnum.length; i++) {
    //     if(this.flagGroupItems[this.notificationForEnum[i].id].emailFlag === true) {
    //       if(this.formGroup.controls["email"] != null && this.formGroup.controls["email"].invalid == true) {
    //         this.step = 1;
    //         break;
    //       }
    //       else if(!this.emailGroupItems[this.notificationForEnum[i].id].body && this.flagGroupItems[this.notificationForEnum[i].id].emailFlag) {
    //         this.formValidationService.showFailerToast(
    //           this.translationService.translate("showSuccessToast.EmailBody")
    //         );
    //         this.step = 1;
    //         break;
    //       }
    //     }
    //     if(this.flagGroupItems[this.notificationForEnum[i].id].sms === true) {
    //       this.smsFormGroup.markAllAsTouched();
    //       if(this.formGroup.controls["sms"] != null && this.formGroup.controls["sms"].invalid == true) {
    //         this.step = 2;
    //         break;
    //       }
    //       else if(!this.smsGroupItems[this.notificationForEnum[i].id].body && this.flagGroupItems[this.notificationForEnum[i].id].smsFlag) {
    //         this.formValidationService.showFailerToast(
    //           this.translationService.translate("showSuccessToast.SMSBody")
    //         );
    //         this.step = 2;
    //         break;
    //       }
    //     }
    //     if(this.flagGroupItems[this.notificationForEnum[i].id].whatsapp === true) {
    //       if(this.formGroup.controls["whatsapp"] != null && this.formGroup.controls["whatsapp"].invalid == true) {
    //         this.step = 3;
    //         break;
    //       }
    //       else if(!this.whatsappGroupItems[this.notificationForEnum[i].id].body) {
    //         this.formValidationService.showFailerToast(
    //           this.translationService.translate("showSuccessToast.WhatsappBody")
    //         );
    //         this.step = 3;
    //         break;
    //       }
    //     }
    //     if(this.flagGroupItems[this.notificationForEnum[i].id].webFlag === true) {
    //       if(this.formGroup.controls["web"] != null && this.formGroup.controls["web"].invalid == true) {
    //         this.step = 4;
    //         break;
    //       }
    //       else if(!this.webGroupItems[this.notificationForEnum[i].id].body) {
    //         this.formValidationService.showFailerToast(
    //           this.translationService.translate("showSuccessToast.WebBody")
    //         );
    //         this.step = 4;
    //         break;
    //       }
    //     }
    //   }
    ////// }
    // if(this.formGroup.invalid) {
    //   if(this.showEmail === true) {
    //     if(this.formGroup.controls["email"] != null && this.formGroup.controls["email"].invalid == true) {
    //       this.step = 1;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //     else if(!this.EmailDetails.body && this.item.emailFlag) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("showSuccessToast.EmailBody")
    //       );
    //       this.step = 1;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //   }
    //   if(this.showSms === true) {
    //     this.smsFormGroup.markAllAsTouched();
    //     if(this.formGroup.controls["sms"] != null && this.formGroup.controls["sms"].invalid == true) {
    //       this.step = 2;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //     else if(!this.SmsDetails.body && this.item.smsFlag) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("showSuccessToast.SMSBody")
    //       );
    //       this.step = 2;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //   }
    //   if(this.showWhatsapp === true) {
    //     if(this.formGroup.controls["whatsapp"] != null && this.formGroup.controls["whatsapp"].invalid == true) {
    //       this.step = 3;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //     else if(!this.WhatsappDetails.body) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("showSuccessToast.WhatsappBody")
    //       );
    //       this.step = 3;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //   }
    //   if(this.showWeb === true) {
    //     if(this.formGroup.controls["web"] != null && this.formGroup.controls["web"].invalid == true) {
    //       this.step = 4;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //     else if(!this.WebDetails.body) {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("showSuccessToast.WebBody")
    //       );
    //       this.step = 4;
    //       (button as HTMLElement).removeAttribute('disabled');
      return;
    //     }
    //   }
    //   (button as HTMLElement).removeAttribute('disabled');
      return;
    // }
    if(!this.item.id) {
      this.item.templateSettingDetails = new Array<TemplateSettingDetails>();
    }
    for(let i = 0; i < this.notificationForEnum.length; i++) {
      ////// if(!this.emailGroupItems[this.notificationForEnum[i].id].body && this.flagGroupItems[this.notificationForEnum[i].id].emailFlag) {
      //////   this.formValidationService.showFailerToast(
      //////     this.translationService.translate("showSuccessToast.EmailBody")
      //////   );
      //////   this.step = 1;
      //////   break;
      //////   (button as HTMLElement).removeAttribute('disabled');
      return;
      ////// }
      ////// if(!this.smsGroupItems[this.notificationForEnum[i].id].body && this.flagGroupItems[this.notificationForEnum[i].id].smsFlag) {
      //////   this.formValidationService.showFailerToast(
      //////     this.translationService.translate("showSuccessToast.SMSBody")
      //////   );
      //////   this.step = 2;
      //////   (button as HTMLElement).removeAttribute('disabled');
      return;
      ////// }

      if(this.item.id) {
        var email = this.item.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == this.notificationForEnum[i].id);
        if(email) {
          this.item.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == this.notificationForEnum[i].id).setting = JSON.stringify(this.emailGroupItems[this.notificationForEnum[i].id]);
          this.checkStatus(this.emailGroupItems[this.notificationForEnum[i].id]);
          this.item.templateSettingDetails.find(x => x.sendVia == "email" && x.notificationFor == this.notificationForEnum[i].id).status = this.templateSettingDetailsModel.status;
        }
        else {
          //this.emailtemplateNotifiers = this.getDataEmail();
          if(this.emailGroupItems[this.notificationForEnum[i].id] && this.flagGroupItems[this.notificationForEnum[i].id].emailFlag) {
            var templateSettingDetails = new TemplateSettingDetails();
            templateSettingDetails.sendVia = "email";
            templateSettingDetails.setting = JSON.stringify(this.emailGroupItems[this.notificationForEnum[i].id]);
            templateSettingDetails.status = "ACTIVE";
            templateSettingDetails.notificationFor = this.notificationForEnum[i].id
            templateSettingDetails.templateNotifiers = this.smstemplateNotifiers;
            templateSettingDetails.emailFlag = true;
            this.checkStatus(this.emailGroupItems[this.notificationForEnum[i].id]);
            this.item.templateSettingDetails.push(templateSettingDetails);
          }
        }

        var sms = this.item.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == this.notificationForEnum[i].id);
        if(sms) {
          this.item.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == this.notificationForEnum[i].id).setting = JSON.stringify(this.smsGroupItems[this.notificationForEnum[i].id]);
          this.checkStatus(this.smsGroupItems[this.notificationForEnum[i].id]);
          this.item.templateSettingDetails.find(x => x.sendVia == "sms" && x.notificationFor == this.notificationForEnum[i].id).status = this.templateSettingDetailsModel.status;
        } else {
          //this.smstemplateNotifiers = this.getDataSms();
          if(this.smsGroupItems[this.notificationForEnum[i].id] && this.smsGroupItems[this.notificationForEnum[i].id].status && this.flagGroupItems[this.notificationForEnum[i].id].smsFlag) {
            var templateSettingDetails = new TemplateSettingDetails();
            templateSettingDetails.sendVia = "sms";
            templateSettingDetails.setting = JSON.stringify(this.smsGroupItems[this.notificationForEnum[i].id]);
            templateSettingDetails.status = "ACTIVE";
            templateSettingDetails.notificationFor = this.notificationForEnum[i].id
            templateSettingDetails.templateNotifiers = this.smstemplateNotifiers;
            templateSettingDetails.smsFlag = true;
            this.checkStatus(this.smsGroupItems[this.notificationForEnum[i].id]);
            this.item.templateSettingDetails.push(templateSettingDetails);
          }
        }

        var whatsapp = this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == this.notificationForEnum[i].id);
        if(whatsapp) {
          this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == this.notificationForEnum[i].id).setting = JSON.stringify(this.whatsappGroupItems[this.notificationForEnum[i].id]);
          this.checkStatus(this.whatsappGroupItems[this.notificationForEnum[i].id]);
          this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp" && x.notificationFor == this.notificationForEnum[i].id).status = this.templateSettingDetailsModel.status;
        } else {
          //this.whatsapptemplateNotifiers = this.getDataWhatsapp();
          if(this.whatsappGroupItems[this.notificationForEnum[i].id] && this.whatsappGroupItems[this.notificationForEnum[i].id].status && this.flagGroupItems[this.notificationForEnum[i].id].whatsappFlag) {
            var templateSettingDetails = new TemplateSettingDetails();
            templateSettingDetails.sendVia = "whatsapp";
            templateSettingDetails.setting = JSON.stringify(this.whatsappGroupItems[this.notificationForEnum[i].id]);
            templateSettingDetails.status = "ACTIVE";
            templateSettingDetails.notificationFor = this.notificationForEnum[i].id
            templateSettingDetails.templateNotifiers = this.whatsapptemplateNotifiers;
            templateSettingDetails.whatsappFlag = true;
            this.checkStatus(this.whatsappGroupItems[this.notificationForEnum[i].id]);
            this.item.templateSettingDetails.push(templateSettingDetails);
          }
        }

        var web = this.item.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == this.notificationForEnum[i].id);
        if(web) {
          this.item.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == this.notificationForEnum[i].id).setting = JSON.stringify(this.webGroupItems[this.notificationForEnum[i].id]);

          this.item.templateSettingDetails.find(x => x.sendVia == "web" && x.notificationFor == this.notificationForEnum[i].id).status = this.templateSettingDetailsModel.status;
        }
        else {
          //this.webtemplateNotifiers = this.getDataWeb();
          if(this.webGroupItems[this.notificationForEnum[i].id] && this.webGroupItems[this.notificationForEnum[i].id].status && this.flagGroupItems[this.notificationForEnum[i].id].webFlag) {
            var templateSettingDetails = new TemplateSettingDetails();
            templateSettingDetails.sendVia = "web";
            templateSettingDetails.setting = JSON.stringify(this.webGroupItems[this.notificationForEnum[i].id]);
            templateSettingDetails.status = "ACTIVE";
            templateSettingDetails.notificationFor = this.notificationForEnum[i].id
            templateSettingDetails.templateNotifiers = this.webtemplateNotifiers;
            templateSettingDetails.webFlag = true;
            this.checkStatus(this.webGroupItems[this.notificationForEnum[i].id]);
            this.item.templateSettingDetails.push(templateSettingDetails);
          }
        }
      }
      else {
        this.templateSettingDetailsModel = new TemplateSettingDetails();
        if(this.flagGroupItems[this.notificationForEnum[i].id].emailFlag === true) {
          this.templateSettingDetailsModel.sendVia = "email";
          this.templateSettingDetailsModel.setting = JSON.stringify(this.emailGroupItems[this.notificationForEnum[i].id]);
          this.templateSettingDetailsModel.status = this.emailGroupItems[this.notificationForEnum[i].id].status;
          //if(this.templateSettingDetailsModel.templateNotifiers === undefined) {
          this.templateSettingDetailsModel.emailFlag = true;
          this.templateSettingDetailsModel.notificationFor = this.notificationForEnum[i].id
          this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
          //}
          //this.templateSettingDetailsModel.templateNotifiers = this.getDataEmail();
          this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
        }


        this.templateSettingDetailsModel = new TemplateSettingDetails();
        if(this.flagGroupItems[this.notificationForEnum[i].id].smsFlag === true) {
          this.templateSettingDetailsModel.sendVia = "sms";
          this.templateSettingDetailsModel.setting = JSON.stringify(this.smsGroupItems[this.notificationForEnum[i].id]);
          this.templateSettingDetailsModel.status = this.smsGroupItems[this.notificationForEnum[i].id].status;
          this.templateSettingDetailsModel.smsFlag = true;
          this.templateSettingDetailsModel.notificationFor = this.notificationForEnum[i].id
          this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
          //this.templateSettingDetailsModel.templateNotifiers = this.getDataSms();
          if(this.smsGroupItems[this.notificationForEnum[i].id].body != undefined) {
          }

          this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
        }

        this.templateSettingDetailsModel = new TemplateSettingDetails();
        if(this.flagGroupItems[this.notificationForEnum[i].id].whatsappFlag === true) {
          this.templateSettingDetailsModel.sendVia = "whatsapp";
          this.templateSettingDetailsModel.setting = JSON.stringify(this.whatsappGroupItems[this.notificationForEnum[i].id]);
          this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
          this.templateSettingDetailsModel.status = this.whatsappGroupItems[this.notificationForEnum[i].id].status;
          this.templateSettingDetailsModel.whatsappFlag = true;
          this.templateSettingDetailsModel.notificationFor = this.notificationForEnum[i].id
          //this.templateSettingDetailsModel.templateNotifiers = this.getDataWhatsapp();
          if(this.whatsappGroupItems[this.notificationForEnum[i].id].body != undefined) {
          }

          this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
        }
        this.templateSettingDetailsModel = new TemplateSettingDetails();
        if(this.flagGroupItems[this.notificationForEnum[i].id].webFlag === true) {
          this.templateSettingDetailsModel.sendVia = "web";
          this.templateSettingDetailsModel.setting = JSON.stringify(this.webGroupItems[this.notificationForEnum[i].id]);
          this.templateSettingDetailsModel.status = this.webGroupItems[this.notificationForEnum[i].id].status;
          this.templateSettingDetailsModel.webFlag = true;
          this.templateSettingDetailsModel.notificationFor = this.notificationForEnum[i].id
          this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
          //this.templateSettingDetailsModel.templateNotifiers = this.getDataWeb();
          if(this.webGroupItems[this.notificationForEnum[i].id].body != undefined) {
          }
          this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
        }
      }
    }
    // if(!this.EmailDetails.body && this.item.emailFlag) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("showSuccessToast.EmailBody")
    //   );
    //   this.step = 1;
    //   (button as HTMLElement).removeAttribute('disabled');
      return;
    // }
    // if(!this.SmsDetails.body && this.item.smsFlag) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("showSuccessToast.SMSBody")
    //   );
    //   this.step = 2;
    //   (button as HTMLElement).removeAttribute('disabled');
      return;
    // }

    // if(this.item.id) {
    //   var email = this.item.templateSettingDetails.find(x => x.sendVia == "email");
    //   if(email) {
    //     this.item.templateSettingDetails.find(x => x.sendVia == "email").setting = JSON.stringify(this.EmailDetails);
    //     this.checkStatus(this.EmailDetails);
    //     this.item.templateSettingDetails.find(x => x.sendVia == "email").status = this.templateSettingDetailsModel.status;
    //   } else {
    //     this.emailtemplateNotifiers = this.getDataEmail();
    //     if(this.EmailDetails) {
    //       var templateSettingDetails = new TemplateSettingDetails();
    //       templateSettingDetails.sendVia = "email";
    //       templateSettingDetails.setting = JSON.stringify(this.EmailDetails);
    //       templateSettingDetails.status = "ACTIVE";
    //       templateSettingDetails.templateNotifiers = this.smstemplateNotifiers;
    //       this.checkStatus(this.EmailDetails);
    //       this.item.templateSettingDetails.push(templateSettingDetails);
    //     }
    //   }

    //   var sms = this.item.templateSettingDetails.find(x => x.sendVia == "sms");
    //   if(sms) {
    //     this.item.templateSettingDetails.find(x => x.sendVia == "sms").setting = JSON.stringify(this.SmsDetails);
    //     this.checkStatus(this.SmsDetails);
    //     this.item.templateSettingDetails.find(x => x.sendVia == "sms").status = this.templateSettingDetailsModel.status;
    //   } else {
    //     this.smstemplateNotifiers = this.getDataSms();
    //     if(this.SmsDetails && this.SmsDetails.status) {
    //       var templateSettingDetails = new TemplateSettingDetails();
    //       templateSettingDetails.sendVia = "sms";
    //       templateSettingDetails.setting = JSON.stringify(this.SmsDetails);
    //       templateSettingDetails.status = "ACTIVE";
    //       templateSettingDetails.templateNotifiers = this.smstemplateNotifiers;
    //       this.checkStatus(this.SmsDetails);
    //       this.item.templateSettingDetails.push(templateSettingDetails);
    //     }
    //   }
    //   var whatsapp = this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp");
    //   if(whatsapp) {
    //     this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp").setting = JSON.stringify(this.WhatsappDetails);
    //     this.checkStatus(this.WhatsappDetails);
    //     this.item.templateSettingDetails.find(x => x.sendVia == "whatsapp").status = this.templateSettingDetailsModel.status;
    //   } else {
    //     this.whatsapptemplateNotifiers = this.getDataWhatsapp();
    //     if(this.WhatsappDetails && this.WhatsappDetails.status) {
    //       var templateSettingDetails = new TemplateSettingDetails();
    //       templateSettingDetails.sendVia = "whatsapp";
    //       templateSettingDetails.setting = JSON.stringify(this.WhatsappDetails);
    //       templateSettingDetails.status = "ACTIVE";
    //       templateSettingDetails.templateNotifiers = this.whatsapptemplateNotifiers;
    //       this.checkStatus(this.WhatsappDetails);
    //       this.item.templateSettingDetails.push(templateSettingDetails);
    //     }
    //   }
    //   var web = this.item.templateSettingDetails.find(x => x.sendVia == "web");
    //   if(web) {
    //     this.item.templateSettingDetails.find(x => x.sendVia == "web").setting = JSON.stringify(this.WebDetails);

    //     this.item.templateSettingDetails.find(x => x.sendVia == "web").status = this.templateSettingDetailsModel.status;
    //   }
    //   else {
    //     this.webtemplateNotifiers = this.getDataWeb();
    //     if(this.WebDetails && this.WebDetails.status) {
    //       var templateSettingDetails = new TemplateSettingDetails();
    //       templateSettingDetails.sendVia = "web";
    //       templateSettingDetails.setting = JSON.stringify(this.WebDetails);
    //       templateSettingDetails.status = "ACTIVE";
    //       templateSettingDetails.templateNotifiers = this.webtemplateNotifiers;
    //       this.checkStatus(this.WebDetails);
    //       this.item.templateSettingDetails.push(templateSettingDetails);
    //     }
    //   }
    // }
    // else {
    //   this.item.templateSettingDetails = new Array<TemplateSettingDetails>();
    //   this.templateSettingDetailsModel = new TemplateSettingDetails();
    //   if(this.showEmail === true) {
    //     this.templateSettingDetailsModel.sendVia = "email";
    //     this.templateSettingDetailsModel.setting = JSON.stringify(this.EmailDetails);
    //     this.templateSettingDetailsModel.status = this.EmailDetails.status;
    //     //if(this.templateSettingDetailsModel.templateNotifiers === undefined) {
    //     this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
    //     //}
    //     this.templateSettingDetailsModel.templateNotifiers = this.getDataEmail();
    //     this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
    //   }


    //   this.templateSettingDetailsModel = new TemplateSettingDetails();
    //   if(this.showSms === true) {
    //     this.templateSettingDetailsModel.sendVia = "sms";
    //     this.templateSettingDetailsModel.setting = JSON.stringify(this.SmsDetails);
    //     this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
    //     this.templateSettingDetailsModel.templateNotifiers = this.getDataSms();
    //     if(this.SmsDetails.body != undefined) {
    //     }

    //     this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
    //   }
    //   this.templateSettingDetailsModel = new TemplateSettingDetails();
    //   if(this.showWhatsapp === true) {
    //     this.templateSettingDetailsModel.sendVia = "whatsapp";
    //     this.templateSettingDetailsModel.setting = JSON.stringify(this.WhatsappDetails);
    //     this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
    //     this.templateSettingDetailsModel.status = this.WhatsappDetails.status;
    //     this.templateSettingDetailsModel.templateNotifiers = this.getDataWhatsapp();
    //     if(this.WhatsappDetails.body != undefined) {
    //     }

    //     this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
    //   }
    //   this.templateSettingDetailsModel = new TemplateSettingDetails();
    //   if(this.showWeb === true) {
    //     this.templateSettingDetailsModel.sendVia = "web";
    //     this.templateSettingDetailsModel.setting = JSON.stringify(this.WebDetails);
    //     this.templateSettingDetailsModel.templateNotifiers = new Array<TemplateNotifiers>();
    //     this.templateSettingDetailsModel.templateNotifiers = this.getDataWeb();
    //     if(this.WebDetails.body != undefined) {
    //     }
    //     this.item.templateSettingDetails.push(this.templateSettingDetailsModel);
    //   }
    // }
    // let itemtoSave: TemplateSettingModel[] = [];
    // for(let key in this.groupItems) {
    //   if (this.groupItems.hasOwnProperty(key)) {
    //     itemtoSave.push(this.groupItems[key]);
    //   }
    // }

    // itemtoSave.forEach((element) => {
    if(this.item.id) {
      this.templateSettingService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.templateSettingService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
    // })

    // if(this.item.id) {
    //   this.templateSettingService.update(this.item).then(() => {
    //     this.formValidationService.showSuccessToast(
    //       this.translationService.translate("Common.UpdateMsg")
    //     );
    //     this.backToList();
    //   },
    //     (rejected: RejectedResponse) => {
    //       this.formValidationService.BindServerErrors(this.formGroup, rejected);
    //     }
    //   );
    // } else {
    //   this.templateSettingService.create(this.item).then(
    //     () => {
    //       this.formValidationService.showSuccessToast(
    //         this.translationService.translate("Common.SaveMsg")
    //       );
    //       this.backToList();
    //     },
    //     (rejected: RejectedResponse) => {
    //       this.formValidationService.BindServerErrors(this.formGroup, rejected);
    //     }
    //   );
    // }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["notification/template-setting"]);
  }

  public getDataEmail() {
    //return this.notificationToEmailList.dataSource.data;
  }

  // public setData(data) {
  //   this.notificationToEmailList.dataSource.data = data;
  // }

  // public getDataSms() {
  //   return this.notificationToSmsList.dataSource.data;
  // }

  // public getDataWhatsapp() {
  //   return this.notificationToWhatsappList.dataSource.data;
  // }

  // public getDataWeb() {
  //   return this.notificationToWebList.dataSource.data;
  // }

  public additememail() {
    if(this.item.templateId === undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.selecttemplate")
      );
      return;
    }
    else {
      let item = new NotificationToDetailModel();
      item.name = undefined;
      item.value = undefined;
      //this.notificationToEmailList.addItem(item);
    }
  }

  public additemsms() {
    if(this.item.templateId === undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.selecttemplate")
      );
      return;
    }
    else {
      let item = new NotificationToDetailModel();
      item.name = undefined;
      item.value = undefined;
      //this.notificationToSmsList.addItem(item);
    }
  }

  public additemwhatsapp() {
    if(this.item.templateId === undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.selecttemplate")
      );
      return;
    }
    else {
      let item = new NotificationToDetailModel();
      item.name = undefined;
      item.value = undefined;
      //this.notificationToWhatsappList.addItem(item);
    }
  }

  public additemweb() {
    if(this.item.templateId === undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.selecttemplate")
      );
      return;
    }
    else {
      let item = new NotificationToDetailModel();
      item.name = undefined;
      item.value = undefined;
      //this.notificationToWebList.addItem(item);
    }
  }

  // public bindcompoEmail() {
  //   this.notificationToEmailList.bind(() =>
  //     new Promise(() => {
  //     })
  //   );
  //   this.showEmail = false;
  //   this.notificationToEmailList.refresh();
  // }

  // public bindcompoWhatsapp() {
  //   this.notificationToWhatsappList.bind(() =>
  //     new Promise(() => {
  //     })
  //   );
  //   this.showWhatsapp = false;
  //   this.notificationToWhatsappList.refresh();
  // }

  // public bindcompoSms() {
  //   this.notificationToSmsList.bind(() =>
  //     new Promise(() => {
  //     })
  //   );
  //   this.showSms = false;
  //   this.notificationToSmsList.refresh();
  // }

  // public bindcompoWeb() {
  //   this.notificationToWebList.bind(() =>
  //     new Promise(() => {
  //     })
  //   );
  //   this.showWeb = false;
  //   this.notificationToWebList.refresh();
  // }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  drop(event: CdkDragDrop<string[]>) {
    if(event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex);
    }
  }

  onStatusChangeCommon(status) {
    this.item.status = status;
  }

  checkStatus(item) {
    if(item.status == "ACTIVE") {
      this.templateSettingDetailsModel.status = "ACTIVE";
    }
    else {
      this.templateSettingDetailsModel.status = "INACTIVE";
    }
  }

  bindDropDown() {
    this.sharedService.getReadJsonFile("notificationChannelSetting.json").then((response: any) => {
      this.jsonData = JSON.parse(response);
      var category = this.jsonData.NotificationChannelSetting.map(x => x.Category);
      category.forEach(element => {
        this.jsonCategory.push({ id: element, name: element, displayName: element });
      });
    });
  }

  onCategorySelectedChange(event) {
    this.item.category = event;
    var subCategory = this.jsonData.NotificationChannelSetting.filter(x => x.Category == event);
    var data = subCategory[0].SubCategory[0];
    var key = Object.keys(data);
    var resultArray = Object.values(data);
    this.jsonSubCategory = [];
    resultArray.forEach((element, index) => {
      this.jsonSubCategory.push({ id: key[index], name: element.toString(), displayName: element.toString() });
    });
    this.mataDataJsonBind(event);
  }

  onSubCategorySelectedChange(event) {
    this.item.subCategory = event;
  }

  mataDataJsonBind(event) {
    if(!this.jsonMataDataRead) {
      this.sharedService.getReadJsonFile("mataDataConfiguration.json").then((response: any) => {
        this.jsonMataData = JSON.parse(response);
        this.jsonMataDataAllRead = JSON.parse(response) as JsonMataData;
        this.hideShowMataData(event);
        this.bindData();

      });
    } else {
      this.hideShowMataData(event);
    }
  }

  hideShowMataData(event) {
    this.jsonMataDataRead = true;
    this.jsonMataDataAllRead.isShowPateint = false;
    this.jsonMataDataAllRead.isShowAppointment = false;
    this.jsonMataDataAllRead.isShowUser = false;
    this.jsonMataDataAllRead.isShowLab = false;
    this.jsonMataDataAllRead.isConsultation = false;
    this.jsonMataDataAllRead.isAdmission = false;
    this.jsonMataDataAllRead.isDischarge = false;

    if (event.toLowerCase() == "Appointment".toLowerCase()) {
      this.jsonMataDataAllRead.isShowAppointment = true;
    } else if (event.toLowerCase() == "Patient".toLowerCase()) {
      this.jsonMataDataAllRead.isShowPateint = true;
    } else if (event.toLowerCase() == "Laboratory".toLowerCase()) {
      this.jsonMataDataAllRead.isShowLab = true;
    } else if (event.toLowerCase() == "Billing".toLowerCase()) {
      this.jsonMataDataAllRead.isShowBilling = true;
    } else if (event.toLowerCase() == "User".toLowerCase()) {
      this.jsonMataDataAllRead.isShowUser = true;
    } else if (event.toLowerCase() == "Consultation".toLowerCase()) {
      this.jsonMataDataAllRead.isConsultation = true;
    } else if (event.toLowerCase() == "Admission".toLowerCase()) {
      this.jsonMataDataAllRead.isAdmission = true;
    } else if (event.toLowerCase() == "Discharge".toLowerCase()) {
      this.jsonMataDataAllRead.isDischarge = true;
    }


  }

  bindData() {
    this.jsonAppointment = [];
    this.jsonPateint = [];
    this.jsonDefault = [];
    this.jsonUser = [];
    this.jsonLaboratory = [];
    this.jsonBilling = [];
    this.jsonConsultation = [];
    this.jsonAdmission = [];
    this.jsonDischarge = [];



    this.jsonMataDataRead = true;
    var Appointmentkey = Object.keys(this.jsonMataData.Appointment);
    var AppointmentResultArray = Object.values(this.jsonMataData.Appointment);

    AppointmentResultArray.forEach((element, index) => {
      this.jsonAppointment.push({ id: Appointmentkey[index], name: element.toString(), displayName: element.toString() });
    });

    var Pateintkey = Object.keys(this.jsonMataData.Patient);
    var PateintResultArray = Object.values(this.jsonMataData.Patient);
    PateintResultArray.forEach((element, index) => {
      this.jsonPateint.push({ id: Pateintkey[index], name: element.toString(), displayName: element.toString() });
    });
    var defaultkey = Object.keys(this.jsonMataData.Default);
    var defaultArray = Object.values(this.jsonMataData.Default);

    defaultArray.forEach((element, index) => {
      this.jsonDefault.push({ id: defaultkey[index], name: element.toString(), displayName: element.toString() });
    });

    var Userkey = Object.keys(this.jsonMataData.User);
    var UserResultArray = Object.values(this.jsonMataData.User);
    UserResultArray.forEach((element, index) => {
      this.jsonUser.push({ id: Userkey[index], name: element.toString(), displayName: element.toString() });
    });
    var Laboratorykey = Object.keys(this.jsonMataData.Laboratory);
    var LaboratoryResultArray = Object.values(this.jsonMataData.Laboratory);
    LaboratoryResultArray.forEach((element, index) => {
      this.jsonLaboratory.push({ id: Laboratorykey[index], name: element.toString(), displayName: element.toString() });
    });

    var Billingkey = Object.keys(this.jsonMataData.Billing);
    var BillingResultArray = Object.values(this.jsonMataData.Billing);
    BillingResultArray.forEach((element, index) => {
      this.jsonBilling.push({ id: Billingkey[index], name: element.toString(), displayName: element.toString() });
    });

    var Consultationkey = Object.keys(this.jsonMataData.Consultation);
    var ConsultationArray = Object.values(this.jsonMataData.Consultation);
    ConsultationArray.forEach((element, index) => {
      this.jsonConsultation.push({ id: Consultationkey[index], name: element.toString(), displayName: element.toString() });
    });

    var Admissionkey = Object.keys(this.jsonMataData.Admission);
    var AdmissionArray = Object.values(this.jsonMataData.Admission);
    AdmissionArray.forEach((element, index) => {
      this.jsonAdmission.push({ id: Admissionkey[index], name: element.toString(), displayName: element.toString() });
    });

    var Dischargekey = Object.keys(this.jsonMataData.Discharge);
    var DischargeArray = Object.values(this.jsonMataData.Discharge);
    DischargeArray.forEach((element, index) => {
      this.jsonDischarge.push({ id: Dischargekey[index], name: element.toString(), displayName: element.toString() });
    });



  }

  dblRow(id, name) {
    if (this.showEmail && this.step == 1 && id)
      this.EmailDetails.body += "##" + id + "## ";
    else if (this.showSms && this.step == 2 && id)
      this.SmsDetails.body += "##" + id + "## ";
    else if (this.showWhatsapp && this.step == 3 && id)
      this.WhatsappDetails.body += "##" + id + "## ";
    else if (this.showWeb && this.step == 4 && id)
      this.WebDetails.body += "##" + id + "## ";
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onEmailFlagChange(item, type) {
    this.item.emailFlag = !item.emailFlag;
    this.flagGroupItems[type].emailFlag = !item.emailFlag;
    //this.conditionalValidation(type);
    if(this.flagGroupItems[type].emailFlag) {
      this.showEmail = true;
      this.flagGroupItems[type].emailFlag = true
      this.emailGroupItems[type].status = "ACTIVE"
    }
    else {
      this.showEmail = false;
      this.flagGroupItems[type].emailFlag = false
      this.emailGroupItems[type].status = "INACTIVE"
    }
  }

  onSmsFlagChange(item, type) {
    this.item.smsFlag = !item.smsFlag;
    this.flagGroupItems[type].smsFlag = !item.smsFlag;
    if(this.flagGroupItems[type].smsFlag) {
      this.showSms = true;
      this.flagGroupItems[type].smsFlag = true
      this.SmsDetails.status = "ACTIVE"
    }
    else {
      this.showSms = false;
      this.flagGroupItems[type].smsFlag = false
      this.SmsDetails.status = "INACTIVE"
    }
    //this.conditionalValidation(type);
  }
  onWhatsappFlagChange(item, type) {
    this.item.whatsappFlag = !item.whatsappFlag;
    this.flagGroupItems[type].whatsappFlag = !item.whatsappFlag;
    if(this.flagGroupItems[type].whatsappFlag) {
      this.showWhatsapp = true;
      this.flagGroupItems[type].whatsappFlag = true
      this.WhatsappDetails.status = "ACTIVE"
    }
    else {
      this.showWhatsapp = false;
      this.flagGroupItems[type].whatsappFlag = false
      this.WhatsappDetails.status = "INACTIVE"
    }
    //this.conditionalValidation(type);
  }
  onWebFlagChange(item, type) {
    this.item.webFlag = !item.webFlag;
    this.flagGroupItems[type].webFlag = !item.webFlag;
    if(this.flagGroupItems[type].webFlag) {
      this.showWeb = true;
      this.flagGroupItems[type].webFlag = true
      this.WebDetails.status = "ACTIVE"
    }
    else {
      this.showWeb = false;
      this.flagGroupItems[type].webFlag = false
      this.WebDetails.status = "INACTIVE"
    }
    //this.conditionalValidation(type);
  }

  tabChanged(event) {
    this.step = 0
    this.selectedtabIndex = event.index;
  }
}