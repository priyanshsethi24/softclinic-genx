import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { LoginauthService } from 'src/app/Service/Loginauth.service';
import Swal from 'sweetalert2';
import { ChangePasswordModel, UserMastersService } from 'user-service-app';

@Component({
  selector: 'user-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {
  item: ChangePasswordModel = new ChangePasswordModel();
  formGroup = new FormGroup({
    CurrentPassword: new FormControl("", Validators.required),
    NewPassword: new FormControl("", Validators.required),
    ConfirmPassword: new FormControl("", Validators.required),
  }, {
    validators: this.Matchpassword.bind(this)
  });
  submitted = false;
  slideConfig2 = {
    className: 'center',
    centerMode: true,
    infinite: true,
    centerPadding: '0',
    slidesToShow: 1,
    speed: 500,
    dots: true,
  };
  staticData = [
    { "title": "Easy, intuitive, and right for your practice", "content": "It is easy to use, easy to learn and adapts to the way you work without compromising efficiency. It covers both the administrative and financial processes of your practice so you can focus more on delivering quality care to your patients while increasing your bottom line." },
    { "title": "Streamline your workflow, boost productivity, and increase ROI", "content": "Running a successful practice involves managing various aspects—from the nitty-gritty of daily operations to the intricacies of patient care and it can be difficult to handle things simultaneously. With Meditab’s Practice Management solution integrated in our EHR system, we give you tools to support your daily operations and meet the growing demands of your clinic." },
    { "title": "Digital Hospital", "content": "Comprehensive and powerful one platform to run your entire hospital." },
    { "title": "Connecting care, improving health", "content": "Empowering clinicians and people with the healthcare IT of tomorrow, today." },
  ];

  constructor(private userMastersService: UserMastersService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public authService: LoginauthService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
  }
  Matchpassword(formGroup: FormGroup) {
    const { value: password } = formGroup.get('NewPassword');
    const { value: confirmPassword } = formGroup.get('ConfirmPassword');
    const matchingControl = formGroup.controls["ConfirmPassword"];

    if(password === confirmPassword) {
      matchingControl.setErrors(null);
    }
    else { matchingControl.setErrors({ CustomError: true }); }
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if(!this.item.confirmPassword) {
      this.formGroup.get('ConfirmPassword').setErrors({ 'required': true })
    }
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.userMastersService.ChangePassowrd(this.item).then(
      () => {
        var changePass = this.translationService.translate("Common.YourPasswordChanged");
        Swal.fire({
          title: 'Success',
          text: changePass,
          icon: 'success',
          confirmButtonColor: '#1f7d34',
          confirmButtonText: "Ok",
        }).then((result) => {
          // localStorage.clear();
          this.authService.eventName = "Change Password Logout";
          this.authService.logoutCall();
          this.router.navigate(['/login']);
        });
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  getPasswordSettingJSON(msg: any) {
    var obj = JSON.parse(msg);
    var translatemessage = this.translationService.translate(obj.message);
    const stringFormat = (str: string, ...args: string[]) =>
      str.replace(/{(\d+)}/g, (match, index) => args[index] || '');
    let MaxLength = obj.messagedata["MaxLength"];
    let NoOfSpecialchar = obj.messagedata["NoOfSpecialchar"];
    let NoOfLowercase = obj.messagedata["NoOfLowercase"];
    let NoOfUparcase = obj.messagedata["NoOfUparcase"];
    let NoOfNumeric = obj.messagedata["NoOfNumeric"];
    return stringFormat(translatemessage, MaxLength, NoOfUparcase, NoOfLowercase, NoOfNumeric, NoOfSpecialchar);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onBackClick() {
    this.router.navigate(["/dashboard/home"]);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    this.onBackClick();
  }

}
