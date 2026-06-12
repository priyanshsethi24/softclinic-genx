import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonMethod, FormValidationService, QrCodeViewerModel, ResourceTranslationService } from 'pck-general-components';
import { WidgettagModel } from '../../models/widgettag-model';
import { SharedService } from '../../services/shared.service';
import { widgettagService } from '../../services/widgettag-service';

@Component({
  selector: 'cmn-widget-setting',
  templateUrl: './widget-setting.component.html',
  styleUrls: ['./widget-setting.component.scss']
})
export class WidgetSettingComponent implements OnInit {

  item: WidgettagModel = new WidgettagModel();
  formGroup = new FormGroup({
    Status: new FormControl(null),
    WidgetString: new FormControl("", Validators.required)
  });
  encrypttenantid: string;
  usertenantid = this.common.getTokenValue("TenantId");
  encrypttenant: QrCodeViewerModel = new QrCodeViewerModel();

  constructor(private sharedService: SharedService,
    private common: CommonMethod,
    private widgetservice: widgettagService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.getdata().then((tenantresponse) => {
      if(!tenantresponse) {
        this.getEncrpttenant().then((response) => {
          if(response) {
            this.item.widgetTagString = "<link rel='stylesheet' type='text/css' href='" + location.origin + "/" + "styles_widget.css'> <widget-app token='" + response + "' base='" + location.origin + "/" + "'></widget-app><script src='" + location.origin + "/widgetApp-elements-es2015.js'></script>";
          }
          else {
            this.item.widgetTagString = "<link rel='stylesheet' type='text/css' href='" + location.origin + "/" + "styles_widget.css'> <widget-app token = " + this.encrypttenantid + " base = " + location.origin + " / " + " > </widget-app><script src='" + location.origin + "/widgetApp-elements-es2015.js'></script>";
          }
          this.item.status = "ACTIVE";
        });
      }
    });
  }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    this.widgetservice.create(this.item).then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
      },
      (rejected: RejectedResponse) => {
        (button as HTMLElement).removeAttribute('disabled');
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  onBackClick() {
  }
  getEncrpttenant(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedService.getEncodeDatareportdata("common", "report", this.usertenantid, "false").then((reportresponse) => {
        this.encrypttenantid = reportresponse.tenantId;
        resolve(this.encrypttenantid);
      });
    });
  }

  getdata(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.widgetservice.getByTenantid(this.usertenantid).then((response) => {
        if(response) {
          this.item = response;
          resolve(this.item);
        }
        else {
          resolve(null);
        }
      });
    });
  }

  onTextValueChange(field) {
    ////    this.videoConsulatationList[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
  }

  onStatusChange(status) {
    this.item.status = status;
  }
}
