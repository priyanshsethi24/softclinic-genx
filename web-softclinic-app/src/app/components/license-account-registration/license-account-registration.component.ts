import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EnvironmentService, RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { BusinessAccount, ContactDetail, subscriptiondetail } from '../../Modal/BusinessAccount';
import { LoginauthService } from '../../Service/Loginauth.service';
import { SharedService } from '../../Service/shared.service';
import { ThemeOptions } from 'src/app/theme-options';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-license-account-registration',
  templateUrl: './license-account-registration.component.html',
  styleUrls: ['./license-account-registration.component.scss']
})
export class LicenseAccountRegistrationComponent implements OnInit {
  ErrorDescription: string;
  staticData = [
    { "title": "Easy, intuitive, and right for your practice", "content": "It is easy to use, easy to learn and adapts to the way you work without compromising efficiency. It covers both the administrative and financial processes of your practice so you can focus more on delivering quality care to your patients while increasing your bottom line." },
    { "title": "Streamline your workflow, boost productivity, and increase ROI", "content": "Running a successful practice involves managing various aspects—from the nitty-gritty of daily operations to the intricacies of patient care and it can be difficult to handle things simultaneously. With Meditab’s Practice Management solution integrated in our EHR system, we give you tools to support your daily operations and meet the growing demands of your clinic." },
    { "title": "Digital Hospital", "content": "Comprehensive and powerful one platform to run your entire hospital." },
    { "title": "Connecting care, improving health", "content": "Empowering clinicians and people with the healthcare IT of tomorrow, today." },
  ];
  formGroup: FormGroup;
  submitted = false;
  clienttId: string;
  clienttSecret: string;
  grantTypePassWord: string;
  slideConfig2 = {
    className: 'center',
    centerMode: true,
    infinite: true,
    centerPadding: '0',
    slidesToShow: 1,
    speed: 500,
    dots: true,
  };
  registeremail: any;
  subscriptionDetail: string;
  subsriptionId: string;
  subscriptiondetailModal: subscriptiondetail = new subscriptiondetail();

  Bindformgroup() {
    this.formGroup = new FormGroup({
      // Name: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      primaryContactPerson: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      displayName: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      address: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      code: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      phone: new FormControl("", [Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]),
      Email: new FormControl("", [Validators.email, Validators.required]),
      city: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      state: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      zip: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      //Password: new FormControl("", [Validators.required, Validators.maxLength(30)]),
      // ConfirmPassword: new FormControl("", [Validators.required, Validators.maxLength(30)]),

      Name: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
      Password: new FormControl("", [Validators.required, Validators.maxLength(30)]),
      ConfirmPassword: new FormControl("", [Validators.required, Validators.maxLength(30)]),
      //   recaptchaReactive: new FormControl("", Validators.required),
      SubscriptionKey: new FormControl("", Validators.required),
    }, {
      validators: this.Matchpassword.bind(this)
    });
  }
  model: any = {};
  item: BusinessAccount = new BusinessAccount();
  contactDetail: ContactDetail = new ContactDetail();
  constructor(private router: Router, private formBuilder: FormBuilder,
    private authService: LoginauthService,
    environmentData: EnvironmentService,
    public globals: ThemeOptions,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,

    public sharedService: SharedService) {
    this.clienttId = environmentData.ClientId;
    this.clienttSecret = environmentData.ClientSecret;
    this.grantTypePassWord = environmentData.GrantTypePassWord;
    this.ErrorDescription = "";
  }
  Matchpassword(formGroup: FormGroup) {
    const { value: password } = formGroup.get('Password');
    const { value: confirmPassword } = formGroup.get('ConfirmPassword');
    const matchingControl = formGroup.controls["ConfirmPassword"];

    if(password === confirmPassword) {
      matchingControl.setErrors(null);
    }
    else { matchingControl.setErrors({ mustMatch: true }); }

  }
  ngOnInit() {
    this.Bindformgroup();
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if(field.text == "subscriptionKey") {
      if (field.value)
        this.item.subscriptionKey = field.value;
    }

    if(field.text == "email") {
      if (field.value)
        this.item.email = field.value;
    }
  }


  get f() {
    return this.formGroup.controls;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');


    var data = this.item.subscriptionKey + "," + this.item.email;
    this.subscriptiondetailModal.subscriptiondetailkey = this.item.subscriptionKey;
    this.subscriptiondetailModal.subscriptiondetailEmail = this.item.email;
    this.subscriptiondetailModal.subscriptionPassword = this.item.password;

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.ContactDetails = JSON.stringify(this.contactDetail);
    console.log(JSON.stringify(this.item));
    this.authService.create(this.subscriptiondetailModal).then(
      (res) => {
        if(res === "Common.Success") {
          var saveText = this.translationService.translate("Common.Saved");
          Swal.fire({
            title: this.translationService.translate(res),
            text: saveText,
            icon: 'success',
            cancelButtonText: "Stay",
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: "Ok",
          }).then((result) => {
            this.router.navigate(["/login"]);
          }, error => {

            console.error(error);
          });
        } else {

          this.formValidationService.showFailerToast(
            this.translationService.translate(res)
          );
        }
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }
  ResetForm() {
    this.router.navigate(["/login"]);
  }

}
