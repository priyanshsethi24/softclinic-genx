import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginauthService } from '../../Service/Loginauth.service';
import { RejectedResponse } from 'pck-api';

import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { UserMastersService, ForgotPasswordModel } from 'user-service-app';

import Swal from 'sweetalert2';


@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {
  item: ForgotPasswordModel = new ForgotPasswordModel();
  ErrorDescription: string;
  staticData = [
    { "title": "SoftClinic GenX", "content": "A clinic and hospital management system that empowers the doctors and healthcare professionals to automate their day-to-day tasks. The system is geared to increase your productivity and provide you actionable intelligence." }];

  slideConfig2 = {
    className: 'center',
    centerMode: true,
    infinite: true,
    centerPadding: '0',
    slidesToShow: 1,
    speed: 500,
    dots: true,
  };
  model: any = {};
  formGroup = new FormGroup({
    Email: new FormControl("", [Validators.required, Validators.email])
  });
  submitted = false;

  constructor(private userMastersService: UserMastersService,
    private router: Router
    , private formBuilder: FormBuilder,
    private authService: LoginauthService,

    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
  }
  ngOnInit() {
  }

  get f() {
    return this.formGroup.controls;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;

    if(!this.item.email) {
      this.formGroup.get('Email').setErrors({ 'required': true })
    }
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.host = window.location.origin + "/";
    this.userMastersService.ForgotPassword(this.item).then(
      () => {
        var passReset = this.translationService.translate("Common.PasswordResetLink");
        Swal.fire({
          title: 'success',
          text: passReset,
          icon: 'success',
          confirmButtonColor: '#1f7d34',
          confirmButtonText: "Ok",
        }).then((result) => {
          localStorage.clear();

        });
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }
}
