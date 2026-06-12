import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorResponse, RejectedResponse } from 'pck-api';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { MetaDataModel } from '../../models/meta-data-model';
import { EventType, NotificationTemplateModel } from '../../models/notification-template-model';
import { NotificationService } from '../../services/notification-service';
import { TemplateService } from '../../services/template-service';

@Component({
  selector: 'noti-template-master',
  templateUrl: './template-master.component.html',
  styleUrls: ['./template-master.component.scss']
})
export class TemplateMasterComponent implements OnInit {

  @ViewChild('metadata', { static: true })
  public metadata: InlineEditableTableComponent;
  item: NotificationTemplateModel;
  data: MetaDataModel[] = [];
  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
    Code: new FormControl("", Validators.required),
    Discription: new FormControl(null),
    EventType: new FormControl("", Validators.required),
    NotifyTo: new FormControl("", Validators.required),
    Status: new FormControl(null)
  });
  submitted = false;
  public errors: ErrorResponse[] = [];
  eventTypeData = EventType;
  eventTypeEnumData = [];
  module: string = "TEMPLATEMASTER";
  constructor(private templateService: TemplateService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
    this.eventTypeEnumData = Object.keys(this.eventTypeData).filter(f => !isNaN(Number(f)));
  }
  get f() {
    return this.formGroup.controls;
  }

  notifyToList = [];
  addCustomUser = (term) => ({ id: term, name: term });
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.templateService.gettemplate(id).then((response) => {
          this.item = response;
          //// this.item.notificationTo = JSON.stringify(this.item.notificationTo);
          this.item.notificationTo = JSON.parse(this.item.notificationTo);
          this.metadata.dataSource.data = this.item.templateMetadatas;
          if(this.item == undefined) {
            this.item = new NotificationTemplateModel();
            this.item.templateMetadatas = new Array<MetaDataModel>();
          }
          if(this.item.templateMetadatas === undefined) {
            this.item.templateMetadatas = new Array<MetaDataModel>();
          }
          this.bindcompo();


        });
      } else {
        this.item = new NotificationTemplateModel();
        this.item.status = "ACTIVE";
        this.item.templateMetadatas = new Array<MetaDataModel>();
        this.bindcompo();
      }
    });
  }
  public getData() {
    return this.metadata.dataSource.data;
  }
  public bindcompo() {
    this.metadata.bind(() =>
      new Promise((resolve, reject) => {
      })
    );
    this.metadata.refresh();
  }

  public additem() {
    let item = new MetaDataModel();
    item.name = undefined;
    item.description = undefined;
    this.metadata.addItem(item);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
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
    this.item.templateMetadatas = this.getData();
    //// this.item.notificationTo = JSON.parse(this.item.notificationTo);
    if(this.item.templateMetadatas.length <= 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.metadata")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.notificationTo = JSON.stringify(this.item.notificationTo);
    if(this.item.id) {
      this.templateService.update(this.item).then(() => {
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
      this.templateService.create(this.item).then(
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
  }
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
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["notification/template"]);
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
}
