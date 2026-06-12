import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginauthService } from 'src/app/Service/Loginauth.service';
import { EnvironmentService, } from 'pck-api';
import { ThemeOptions } from 'src/app/theme-options';
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { BusinessAccount, ContactDetail } from 'src/app/Modal/BusinessAccount';
@Component({
  selector: 'app-business-account-registration',
  templateUrl: './business-account-registration.component.html',
  styleUrls: ['./business-account-registration.component.scss']
})
export class BusinessAccountRegistrationComponent implements OnInit {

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
  Bindformgroup() {
    this.formGroup = new FormGroup({
      Name: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      primaryContactPerson: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      displayName: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      address: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      code: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),

      phone: new FormControl("", [Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]),
      Email: new FormControl("", [Validators.required, Validators.email]),
      Password: new FormControl("", [Validators.required, Validators.maxLength(30)]),
      ConfirmPassword: new FormControl("", [Validators.required, Validators.maxLength(30)]),
      city: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      state: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      zip: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
      recaptchaReactive: new FormControl("", Validators.required),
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
    public translationService: ResourceTranslationService) {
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
    else {
      // matchingControl.setErrors({ mustMatch: true });
      matchingControl.setErrors({ CustomError: true });
    }
  }

  ngOnInit() {
    // this.loginForm = this.formBuilder.group({
    //   email: ['', Validators.required],
    //   password: ['', Validators.required]
    // });
    this.Bindformgroup();
  }

  get f() {
    return this.formGroup.controls;
  }
  resolved(captchaResponse: string) {
    this.item.recaptchaReactive = captchaResponse;
    console.log(`Resolved response token: ${captchaResponse}`);

  }

  onTextValueChange(field) {
    if(field.text == "phone" || field.text == "address" || field.text == "city" || field.text == "state" || field.text == "zip") {
      this.contactDetail[field.text] = field.value;
    } else {
      this.item[field.text] = field.value;
    }
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.ContactDetails = JSON.stringify(this.contactDetail);
    console.log(JSON.stringify(this.item));
    // // this.authService.create(this.item).then(
    //   () => {
    //     Swal.fire({
    //       title: 'Account Details save Successfully!',
    //       text: "Saved!",
    //       icon: 'success',
    //       cancelButtonText: "Stay",
    //       showCancelButton: false,
    //       confirmButtonColor: '#3085d6',
    //       cancelButtonColor: '#d33',
    //       confirmButtonText: "Ok",
    //     }).then((result) => {
    //       this.router.navigate(["/login"]);
    //     }, error => {

    //       console.error(error);
    //     });

    //   },
    //   (rejected: RejectedResponse) => {
    //     this.formValidationService.BindServerErrors(this.formGroup, rejected);
    //   }
    // );
    // this.authService.CreateBussinessAccount(this.item).subscribe(response => {

    //   //      this.formGroup.controls.name.clearValidators();
    //   Swal.fire({
    //     title: 'Account Details save Successfully!',
    //     text: "Saved!",
    //     icon: 'success',
    //     cancelButtonText: "Stay",
    //     showCancelButton: false,
    //     confirmButtonColor: '#3085d6',
    //     cancelButtonColor: '#d33',
    //     confirmButtonText: "Ok",
    //   }).then((result) => {
    //     this.router.navigate(["/login"]);
    //   }, error => {

    //     console.error(error);
    //   });


    // }, error => {
    //   (rejected: RejectedResponse) => {
    //     this.formValidationService.BindServerErrors(this.formGroup, rejected);
    //   }
    //   console.error(error);
    // });



  }
  ResetForm() {
    this.router.navigate(["/login"]);

  }

}
