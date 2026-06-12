import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { EmailProviderModel, jsonModel, ProviderModel, SmsProviderModel } from '../../models/provider-model';
import { ProviderService } from '../../services/provider-service';

@Component({
  selector: 'noti-provider-detail',
  templateUrl: './provider-detail.component.html',
  styleUrls: ['./provider-detail.component.scss']
})
export class ProviderDetailComponent implements OnInit {
  item: ProviderModel;
  EmailDetails: EmailProviderModel = new EmailProviderModel();
  SmsDetails: SmsProviderModel = new SmsProviderModel();
  jsonModelList: jsonModel = new jsonModel;
  jsonModel: jsonModel = new jsonModel();
  formGroup: FormGroup;
  Emailformgroup: FormGroup;
  Smsformgroup: FormGroup;
  submitted = false;

  IsVisiblestyleemail: boolean = true;
  IsVisiblestylesms: boolean = false;
  constructor(private providerService: ProviderService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  Bindformgroup() {
    this.formGroup = new FormGroup({
      Template: new FormControl("", Validators.required),
      email: new FormGroup({
        Host: new FormControl("", Validators.required),
        Port: new FormControl("", Validators.required),
        User: new FormControl("", Validators.required),
        Password: new FormControl("", Validators.required),
        From: new FormControl("", Validators.required),
        Status: new FormControl(null),
      }),
      sms: new FormGroup({
        Provider: new FormControl("", Validators.required),
        UserName: new FormControl("", Validators.required),
        SenderId: new FormControl("", Validators.required),
        ApiKey: new FormControl("", Validators.required),
        Url: new FormControl("", Validators.required),
        Route: new FormControl("", Validators.required),
        Status: new FormControl(null),
      }),
    });
  }
  EmailBindformgroup() {
    this.Emailformgroup = this.formGroup.get("email") as FormGroup;
  }
  SmsBindformgroup() {
    this.Smsformgroup = this.formGroup.get("sms") as FormGroup;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.providerService.getprovider(id).then((response) => {
          this.item = response;

          if(this.item.type === "email") {
            this.item.type = "Email";
            this.EmailDetails = JSON.parse(this.item.setting);
          }
          else {
            this.item.type = "Sms";
            this.IsVisiblestyleemail = false;
            this.IsVisiblestylesms = true;
            this.SmsDetails = JSON.parse(this.item.setting);
          }

          if(this.item === undefined) {
            this.item = new ProviderModel();
          }
          this.Bindformgroup();
          this.EmailBindformgroup();
          this.SmsBindformgroup();
        });
      } else {
        this.item = new ProviderModel();
        this.item.type = "Email";
        this.Bindformgroup();
        this.EmailBindformgroup();
        this.SmsBindformgroup();
      }
    });

  }
  radioChange(val) {
    if(val === "Email") {
      this.IsVisiblestyleemail = true;
      this.IsVisiblestylesms = false;
    } else if(val === "Sms") {
      this.IsVisiblestylesms = true;
      this.IsVisiblestyleemail = false;
    }
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.jsonModel = new jsonModel();
    if(this.item.type === "Email") {
      this.jsonModel.type = "email";
      this.jsonModel.setting = JSON.stringify(this.EmailDetails);
    }
    else {

      this.jsonModel.type = "sms";
      this.jsonModel.setting = JSON.stringify(this.SmsDetails);

    }
    if(this.item.id) {
      this.jsonModel.id = this.item.id;
      this.providerService.update(this.jsonModel).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else
      this.providerService.create(this.jsonModel).then(
        (response) => {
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
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["notification/provider"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
