import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ResetPasswordModel, UserMastersService } from 'user-service-app';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import Swal from 'sweetalert2';



@Component({
  selector: 'app-resetpassword',
  templateUrl: './resetpassword.component.html',
  styleUrls: ['./resetpassword.component.scss']
})
export class ResetpasswordComponent implements OnInit {
  item: ResetPasswordModel = new ResetPasswordModel();
  ErrorDescription: string;
  staticData = [
    { "title": "Easy, intuitive, and right for your practice", "content": "It is easy to use, easy to learn and adapts to the way you work without compromising efficiency. It covers both the administrative and financial processes of your practice so you can focus more on delivering quality care to your patients while increasing your bottom line." },
    { "title": "Streamline your workflow, boost productivity, and increase ROI", "content": "Running a successful practice involves managing various aspects—from the nitty-gritty of daily operations to the intricacies of patient care and it can be difficult to handle things simultaneously. With Meditab’s Practice Management solution integrated in our EHR system, we give you tools to support your daily operations and meet the growing demands of your clinic." },
    { "title": "Digital Hospital", "content": "Comprehensive and powerful one platform to run your entire hospital." },
    { "title": "Connecting care, improving health", "content": "Empowering clinicians and people with the healthcare IT of tomorrow, today." },
  ];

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
    Password: new FormControl("", Validators.required),
    confirmPassword: new FormControl("", Validators.required),
  }, {
    validators: this.Matchpassword.bind(this)
  });
  submitted = false;

  constructor(private userMastersService: UserMastersService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  ngOnInit() {
    const token: string = this.route.snapshot.queryParamMap.get('Token');
    if(token == null || token == '') {
      this.router.navigate(['/login']);
    }
    else {
      this.userMastersService.IsValidToken(token).then(
        (respose) => {
          if(!respose) {
            this.router.navigate(['/login']);
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  Matchpassword(formGroup: FormGroup) {
    const { value: Password } = formGroup.get('Password');
    const { value: confirmPassword } = formGroup.get('confirmPassword');
    const matchingControl = formGroup.controls["confirmPassword"];

    if(Password === confirmPassword) {
      matchingControl.setErrors(null);
    }
    else { matchingControl.setErrors({ mustMatch: true }); }
  }
  get loginform() {
    return this.formGroup.controls;
  }


  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;

    if(!this.item.Password) {
      this.formGroup.get('Password').setErrors({ 'required': true })
    }
    if(!this.item.confirmPassword) {
      this.formGroup.get('confirmPassword').setErrors({ 'required': true })
    }

    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    const token: string = this.route.snapshot.queryParamMap.get('Token');
    if(token == null || token == '') {
      this.router.navigate(['/login']);
    }
    this.item.token = token;
    this.userMastersService.ResetPassword(this.item).then(
      () => {
        var changePass = this.translationService.translate("Common.YourPasswordChanged");
        Swal.fire({
          title: 'success',
          text: changePass,
          icon: 'success',
          confirmButtonColor: '#1f7d34',
          confirmButtonText: "Ok",
        }).then((result) => {
          localStorage.clear();
          this.router.navigate(['/login']);
        });
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  reset() {
    this.router.navigate(['/login']);
  }
}
