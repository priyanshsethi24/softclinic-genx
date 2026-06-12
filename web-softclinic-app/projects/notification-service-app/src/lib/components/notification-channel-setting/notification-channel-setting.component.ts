import { Component, ElementRef, Injectable, OnInit, ViewChild } from "@angular/core";
// import { UserRoleModel, ModuleRoleRightDTOs } from '../../model/user-role-model';
// import { UserRoleService } from '../../service/user-role-service';
// import { NotificationSettingModel, settingArray } from '../../models/notification-setting-model';
import { NotificationSettingModel } from "../../models/notification-setting-model";
import { TemplateSettingService } from "../../services/template-setting-service";
import { NotificationSettingService } from "../../services/notification-setting-service";
import { Router, ActivatedRoute } from "@angular/router";
import { Validators, FormGroup, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  Filter,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { filter } from "rxjs/operators";
import { faEdit, faInfo, faPlus } from '@fortawesome/free-solid-svg-icons';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
// import { NotificationModel } from 'notification-service-app/lib/models/notification-model';

@Component({
  selector: "noti-notification-channel-setting",
  templateUrl: "./notification-channel-setting.component.html",
  styleUrls: ["./notification-channel-setting.component.scss"],
})
@Injectable()
export class NotificationChannelSettingComponent implements OnInit {
  faEdit = faEdit;
  faInfo = faInfo;
  // item: UserRoleModel = new UserRoleModel();
  modalReference: NgbModalRef;
  index: number = 0;
  otherItems: any = [];
  smsFlag: boolean = false;
  emailFlag: boolean = false;
  whatsappFlag: boolean = false;
  smsInput: string = ''; // Two-way data binding for SMS textarea
  emailInput: string = ''; // Two-way data binding for Email textarea
  whatsappInput: string = ''; // Two-way data binding for WhatsApp textarea
  item: NotificationSettingModel[] = [];
  itemUpdatedIndex = 0;
  jsonData: any;
  jsonCategory: CommonDropdownModel[] = [];
  jsonSubCategory: CommonDropdownModel[] = [];
  fGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
  });
  filter = new Filter();
  submitted = false;
  arrParent: number[] = [1, 2, 4, 8, 16, 32];
  patientLabel: string;
  doctorLabel: string;
  refDotorLabel: string;
  otherLabel: string;
  notificationForEnum: CommonDropdownModel[] = [];
  groupedItems: Map<string, NotificationSettingModel[]> = new Map();
  @ViewChild("content", { static: true }) content: ElementRef;
  constructor(// private userroleService: UserRoleService,
    private notificationSettingService: NotificationSettingService,
    private templateSettingService: TemplateSettingService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public modalService: NgbModal) { }

  ngOnInit() {
    this.patientLabel = this.translationService.translate("Notification.Patient");
    this.doctorLabel = this.translationService.translate("Notification.Doctor");
    this.refDotorLabel = this.translationService.translate("Notification.RefDoctor");
    this.otherLabel = this.translationService.translate("Notification.Other");

    this.notificationSettingService.fetch_Enum("NotificationFor").then((res) => {
      console.log(res)
      this.notificationForEnum = res;
      console.log(this.notificationForEnum)
    })

    this.sharedService
      .getReadJsonFile("notificationChannelSetting.json")
      .then((response: any) => {
        this.jsonData = JSON.parse(response);
        this.jsonData.NotificationChannelSetting.forEach((element, index) => {
          let subCatKeys = Object.keys(element.SubCategory[0]);
          let subCatValues = Object.values(element.SubCategory[0]);

          for(let a = 0; a < this.notificationForEnum.length; a++) {
            for(let p = 0; p < subCatValues.length; p++) {
              let newItem = new NotificationSettingModel();
              newItem.srno = this.itemUpdatedIndex;
              newItem.category = element.Category;
              newItem.smsSettings = false;
              newItem.emailSettings = false;
              newItem.whatsappSettings = false;
              newItem.webSettings = false;
              newItem.subCategoryDisplayName = JSON.parse(JSON.stringify(subCatValues[p]));
              newItem.subCategory = JSON.parse(JSON.stringify(subCatKeys[p]));
              newItem.notificationFor = this.notificationForEnum[a].id;

              // Group items dynamically based on notificationFor text
              if(!this.groupedItems[this.notificationForEnum[a].id]) {
                this.groupedItems[this.notificationForEnum[a].id] = [];
              }
              this.groupedItems[this.notificationForEnum[a].id].push(newItem);

              this.itemUpdatedIndex++;
            }
          }
        });
      }).then(() => {
        console.log(this.groupedItems);
        console.log(this.groupedItems["DOCTOR"]);
        let data = Array.from(this.groupedItems.entries());
        console.log(data);
      });

    this.updateData();
  }

  updateData() {
    this.notificationSettingService
      .getNotificationSettings()
      .then((response: any) => {
        console.log("hi");
        console.log(response.body);
        console.log(this.item);

        for(let a = 0; a < this.notificationForEnum.length; a++) {
          for(let p = 0; p < response.body.length; p++) {
            for(let i = 0; i < this.groupedItems[this.notificationForEnum[a].id]?.length; i++) {
              if(this.groupedItems[this.notificationForEnum[a].id][i].category == response.body[p].category &&
                this.groupedItems[this.notificationForEnum[a].id][i].subCategory == response.body[p].subCategory &&
                this.groupedItems[this.notificationForEnum[a].id][i].notificationFor == response.body[p].notificationFor
              ) {
                this.groupedItems[this.notificationForEnum[a].id][i].id = response.body[p].id;
                this.groupedItems[this.notificationForEnum[a].id][i].category = response.body[p].category;
                this.groupedItems[this.notificationForEnum[a].id][i].smsSettings =
                  response.body[p].smsSettings == "False" ? false : true;
                this.groupedItems[this.notificationForEnum[a].id][i].emailSettings =
                  response.body[p].emailSettings == "False" ? false : true;
                this.groupedItems[this.notificationForEnum[a].id][i].whatsappSettings =
                  response.body[p].whatsappSettings == "False" ? false : true;
                this.groupedItems[this.notificationForEnum[a].id][i].webSettings =
                  response.body[p].webSettings == "False" ? false : true;
                this.groupedItems[this.notificationForEnum[a].id][i].subCategory = response.body[p].subCategory;
                this.groupedItems[this.notificationForEnum[a].id][i].notificationFor = response.body[p].notificationFor;
                this.groupedItems[this.notificationForEnum[a].id][i].otherSms = response.body[p].otherSms;
                this.groupedItems[this.notificationForEnum[a].id][i].otherEmail = response.body[p].otherEmail;
                this.groupedItems[this.notificationForEnum[a].id][i].otherWhatsapp = response.body[p].otherWhatsapp;

              }
            }
          }
        }
      });
  }

  get UserRoleFormGroup() {
    return this.fGroup.controls;
  }

  onChangeItem(type: string, key: string, rowNumber: number) {
    if(type == "smsSettings") {
      this.groupedItems[key][rowNumber].smsSettings = !this.groupedItems[key][rowNumber].smsSettings;
    }
    if(type == "emailSettings") {
      this.groupedItems[key][rowNumber].emailSettings = !this.groupedItems[key][rowNumber].emailSettings;
    }
    if(type == "whatsappSettings") {
      this.groupedItems[key][rowNumber].whatsappSettings =
        !this.groupedItems[key][rowNumber].whatsappSettings;
    }
    if(type == "webSettings") {
      this.groupedItems[key][rowNumber].webSettings = !this.groupedItems[key][rowNumber].webSettings;
    }

    if(key == "OTHER") {
      if(type == "smsSettings") {
        if(this.groupedItems[key][rowNumber].smsSettings) {
          if (this.modalService.hasOpenModals()) {
            this.modalService.dismissAll()
          }
          else {
            this.openModal(this.content, this.groupedItems[key], rowNumber, key, type);
          }
        }
      }
      if(type == "emailSettings") {
        if(this.groupedItems[key][rowNumber].emailSettings) {
          if (this.modalService.hasOpenModals()) {
            this.modalService.dismissAll()
          }
          else {
            this.openModal(this.content, this.groupedItems[key], rowNumber, key, type);
          }
        }
      }
      if(type == "whatsappSettings") {
        if(this.groupedItems[key][rowNumber].whatsappSettings) {
          if (this.modalService.hasOpenModals()) {
            this.modalService.dismissAll()
          }
          else {
            this.openModal(this.content, this.groupedItems[key], rowNumber, key, type);
          }
        }
      }

      if(this.groupedItems[key][rowNumber].smsSettings == false && this.groupedItems[key][rowNumber].whatsappSettings == false) {
        this.groupedItems[key][rowNumber].otherSms = '';
      }
      if(this.groupedItems[key][rowNumber].emailSettings == false) {
        this.groupedItems[key][rowNumber].otherEmail = '';
      }
      // if(this.groupedItems[key][rowNumber].whatsappSettings == false) {
      //   this.groupedItems[key][rowNumber].otherWhatsapp = '';
      // }
    }
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    console.log(this.groupedItems);
    // Transform groupedItems into a flat array of NotificationSettingModel
    // Create an array to hold the items to be saved
    let itemsToSave: NotificationSettingModel[] = [];

    // Iterate over groupedItems and construct the itemsToSave array
    for(let key in this.groupedItems) {
      if (this.groupedItems.hasOwnProperty(key)) {
        this.groupedItems[key].forEach((element) => {
          itemsToSave.push(element);
        });
      }
    }

    console.log(itemsToSave);

    this.fGroup.markAllAsTouched();
    this.submitted = true;
    let updateCount = 0;
    itemsToSave.forEach((element) => {
      if(element.id) {
        this.notificationSettingService.update(element).then(
          (response) => {
            updateCount++;
            if(updateCount == this.itemUpdatedIndex) {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              //this.updateData();
              updateCount = 0;
              this.backToList();
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.fGroup, rejected);
          }
        );
      } else {
        this.notificationSettingService.create(element).then(
          (response) => {
            updateCount++;
            if(updateCount == this.itemUpdatedIndex) {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              //this.updateData();
              updateCount = 0;
              this.backToList();
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.fGroup, rejected);
          }
        );
      }
    });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard/home"]);
  }

  selAllColumn(item) { }

  openModal(content, item, index, type, checkboxType?) {
    if(item[index].smsSettings == false && item[index].emailSettings == false && item[index].whatsappSettings == false) {
      this.formValidationService.showFailerToast("Select atleast one channel");
      return
    }
    this.modalReference = this.modalService.open(content, {
      size: "md",
      backdrop: "static",
      keyboard: false,
      beforeDismiss: (): boolean => {
        if(checkboxType == "smsSettings") {
          item[index].smsSettings = false;
        }
        if(checkboxType == "emailSettings") {
          item[index].emailSettings = false;
        }
        if(checkboxType == "whatsappSettings") {
          item[index].whatsappSettings = false;
        }
        return true;
      }
    });
    if(item[index]) {
      this.smsFlag = item[index].smsSettings;
      this.emailFlag = item[index].emailSettings;
      this.whatsappFlag = item[index].whatsappSettings;
      this.smsInput = item[index].smsSettings || item[index].whatsappSettings ? item[index].otherSms : '';
      this.emailInput = item[index].emailSettings ? item[index].otherEmail : '';
      this.whatsappInput = item[index].whatsappSettings ? item[index].otherWhatsapp : '';
    } else {
      // Reset inputs for new entry
      this.smsInput = '';
      this.emailInput = '';
      this.whatsappInput = '';
    }
    this.index = index;
    this.otherItems = item;
  }

  // Method to validate numbers, plus, and comma
  validateNumberAndSpecialChar(event: KeyboardEvent): boolean {
    const charCode = event.key;
    const validChars = '0123456789+,'; // Allow numbers, plus, and comma
    if (validChars.includes(charCode) || event.key === 'Backspace' || event.key === 'Tab') {
      return true;
    }
    event.preventDefault();
    return false;
  }

  // Email input handling remains unchanged
  onInput(type: string): void {
    if(type === 'email') {
      const values = this.emailInput.split(',').map(value => value.trim()).filter(value => value);
      this.emailInput = values.join(',\n');
    }
  }

  saveModal() {
    if(this.groupedItems['OTHER'][this.index].smsSettings || this.groupedItems['OTHER'][this.index].whatsappSettings) {
      if(this.smsInput != null && this.smsInput != "") {
        this.groupedItems['OTHER'][this.index].otherSms = this.smsInput;
      }
      else {
        this.formValidationService.showFailerToast('Enter altleast one number');
        return;
      }
    }
    if(this.groupedItems['OTHER'][this.index].emailSettings) {
      if(this.emailInput != null && this.emailInput != "") {
        this.groupedItems['OTHER'][this.index].otherEmail = this.emailInput.replace("\n", "");
      }
      else {
        this.formValidationService.showFailerToast('Enter altleast one email');
        return;
      }
    }
    // if(this.groupedItems['OTHER'][this.index].whatsappSettings) {
    //   // if(this.whatsappInput != null && this.whatsappInput != "") {
    //   this.groupedItems['OTHER'][this.index].otherWhatsapp = this.whatsappInput;
    //   // }
    //   // else {
    //   //   this.formValidationService.showFailerToast('Enter altleast one whatsapp number');
    //   //   return;
    //   // }
    // }
    this.smsInput = this.emailInput = this.whatsappInput = '';
    this.modalReference.close();
  }
}
